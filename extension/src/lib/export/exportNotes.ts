import {
  DEFAULT_FOLDER_TITLE,
  DEFAULT_PAGE_TITLE,
  EXPORT_EMPTY_MESSAGE,
  EXPORT_FILE_EXTENSIONS,
  EXPORT_MIME_TYPES,
  EXPORT_WORKSPACE_ARCHIVE_NAME,
} from "@/lib/constants";
import {
  buildAttachmentArchivePaths,
  collectExportAttachments,
  createArchiveAttachmentResolver,
  readExportAttachmentBlobs,
  readImageDataUrls,
} from "@/lib/export/attachmentExport";
import { pageToMarkdown } from "@/lib/export/blockDocToMarkdown";
import { downloadBlob } from "@/lib/export/downloadBlob";
import {
  buildExportHtmlDocument,
  pageToHtmlSection,
  type ExportDocumentSection,
} from "@/lib/export/exportDocument";
import {
  buildExportTree,
  selectExportPageEntries,
  type ExportTreeEntry,
} from "@/lib/export/exportTree";
import { buildExportFileName, sanitizePathSegment } from "@/lib/export/fileName";
import { printHtmlDocument } from "@/lib/export/printPdf";
import type { AttachmentUrlResolver, ExportFormat } from "@/lib/export/types";
import { buildZipBlob, type ZipFileEntry } from "@/lib/export/zipArchive";
import { len } from "@/lib/text";
import type { BlockDoc, Page } from "@/storage/types";

/** Thrown when the requested export scope has no pages or folders. */
export class ExportEmptyError extends Error {
  constructor() {
    super(EXPORT_EMPTY_MESSAGE);
    this.name = "ExportEmptyError";
  }
}

/** A ready-to-download export file. */
export interface ExportFile {
  /** Suggested download filename including extension. */
  fileName: string;
  /** File contents. */
  blob: Blob;
}

/** Text formats that produce downloadable files (PDF goes through the print dialog). */
export type FileExportFormat = Exclude<ExportFormat, "pdf">;

/** Returns a copy of `pages` with one page's doc/title replaced (e.g. unsaved editor state). */
export function withLivePageState(
  pages: Page[],
  pageId: string,
  live: { doc?: BlockDoc; title?: string },
): Page[] {
  return pages.map((page) =>
    page.id === pageId
      ? { ...page, doc: live.doc ?? page.doc, title: live.title ?? page.title }
      : page,
  );
}

/**
 * Display/file name for an export scope: page or folder title, or the workspace archive name.
 * @param pages - All pages.
 * @param rootId - Scope root (`null` = workspace).
 */
export function resolveExportScopeName(pages: Page[], rootId: string | null): string {
  if (rootId === null) return EXPORT_WORKSPACE_ARCHIVE_NAME;
  const root = pages.find((page) => page.id === rootId);
  if (!root) return EXPORT_WORKSPACE_ARCHIVE_NAME;
  const fallback = root.kind === "directory" ? DEFAULT_FOLDER_TITLE : DEFAULT_PAGE_TITLE;
  return sanitizePathSegment(root.title, fallback);
}

/** Serializes one page as a Markdown or standalone HTML file body. */
function serializePageFile(
  page: Page,
  format: FileExportFormat,
  resolveAttachmentUrl: AttachmentUrlResolver,
): string {
  const options = { resolveAttachmentUrl };
  if (format === "markdown") return pageToMarkdown(page.title, page.doc, options);
  return buildExportHtmlDocument(page.title, [pageToHtmlSection(page.title, page.doc, options)]);
}

/** File extension for a downloadable text format. */
function extensionFor(format: FileExportFormat): string {
  return format === "markdown" ? EXPORT_FILE_EXTENSIONS.markdown : EXPORT_FILE_EXTENSIONS.html;
}

/** MIME type for a downloadable text format. */
function mimeFor(format: FileExportFormat): string {
  return format === "markdown" ? EXPORT_MIME_TYPES.markdown : EXPORT_MIME_TYPES.html;
}

/**
 * Builds a ZIP that mirrors the export tree: folders become directories, pages become
 * `.md` / `.html` files, and readable attachments are copied into `attachments/`.
 * @param entries - Export tree entries (directories + pages).
 * @param format - Markdown or HTML.
 * @param scopeName - Archive base name (no extension).
 */
async function buildArchive(
  entries: ExportTreeEntry[],
  format: FileExportFormat,
  scopeName: string,
): Promise<{ file: ExportFile; archivedImageCount: number }> {
  const pageEntries = selectExportPageEntries(entries);
  const refs = collectExportAttachments(pageEntries.map((entry) => entry.page.doc));
  const blobs = await readExportAttachmentBlobs(refs.map((ref) => ref.path));
  const readable = refs.filter((ref) => blobs.has(ref.path));
  const archivePaths = buildAttachmentArchivePaths(readable);
  const available = new Set(archivePaths.keys());
  const extension = extensionFor(format);

  const files: ZipFileEntry[] = pageEntries.map((entry) => {
    const path = `${entry.relativePath}${extension}`;
    const resolver = createArchiveAttachmentResolver(path, archivePaths, available);
    return { path, data: serializePageFile(entry.page, format, resolver) };
  });
  for (const [opfsPath, archivePath] of archivePaths) {
    const blob = blobs.get(opfsPath);
    if (blob) files.push({ path: archivePath, data: blob });
  }

  const directories = entries
    .filter((entry) => entry.kind === "directory")
    .map((entry) => entry.relativePath);
  const blob = await buildZipBlob(files, directories);
  return {
    file: { fileName: `${scopeName}${EXPORT_FILE_EXTENSIONS.zip}`, blob },
    archivedImageCount: readable.filter((ref) => ref.kind === "image").length,
  };
}

/**
 * Builds the download for a single page.
 * - HTML: one self-contained `.html` with images inlined as data URLs.
 * - Markdown: a `.md` file, or a `.zip` (`Title.md` + `attachments/`) when the page
 *   has readable image attachments that a single text file cannot carry.
 * @param page - Page to export (use live editor state when available).
 * @param format - Markdown or HTML.
 */
export async function buildPageExportFile(
  page: Page,
  format: FileExportFormat,
): Promise<ExportFile> {
  const scopeName = sanitizePathSegment(page.title, DEFAULT_PAGE_TITLE);

  if (format === "html") {
    const dataUrls = await readImageDataUrls([page.doc]);
    const html = serializePageFile(page, format, (path) => dataUrls.get(path) ?? null);
    return {
      fileName: buildExportFileName(page.title, extensionFor(format)),
      blob: new Blob([html], { type: mimeFor(format) }),
    };
  }

  const hasImages = collectExportAttachments([page.doc]).some((ref) => ref.kind === "image");
  if (hasImages) {
    const entry: ExportTreeEntry = { kind: "page", relativePath: scopeName, page, depth: 0 };
    const { file, archivedImageCount } = await buildArchive([entry], format, scopeName);
    if (archivedImageCount > 0) return file;
  }

  const markdown = serializePageFile(page, format, () => null);
  return {
    fileName: buildExportFileName(page.title, extensionFor(format)),
    blob: new Blob([markdown], { type: mimeFor(format) }),
  };
}

/**
 * Builds a ZIP for a folder subtree or the whole workspace.
 * @param pages - All pages.
 * @param rootId - Folder id, or `null` for the full workspace.
 * @param format - Markdown or HTML.
 * @throws ExportEmptyError when the scope has nothing to export.
 */
export async function buildSubtreeExportFile(
  pages: Page[],
  rootId: string | null,
  format: FileExportFormat,
): Promise<ExportFile> {
  const entries = buildExportTree(pages, rootId);
  if (entries.length === 0) throw new ExportEmptyError();
  const { file } = await buildArchive(entries, format, resolveExportScopeName(pages, rootId));
  return file;
}

/**
 * Builds the single print document for a page, folder, or workspace: folder headings
 * in tree order, each page on its own printed page, images inlined.
 * @param pages - All pages.
 * @param rootId - Page id, folder id, or `null` for the workspace.
 * @throws ExportEmptyError when there are no pages to print.
 */
export async function buildPrintExportHtml(
  pages: Page[],
  rootId: string | null,
): Promise<{ html: string; title: string }> {
  const entries = buildExportTree(pages, rootId);
  const pageEntries = selectExportPageEntries(entries);
  if (pageEntries.length === 0) throw new ExportEmptyError();

  const dataUrls = await readImageDataUrls(pageEntries.map((entry) => entry.page.doc));
  const resolveAttachmentUrl: AttachmentUrlResolver = (path) => dataUrls.get(path) ?? null;
  const displayPaths = new Map<string, string>();
  const sections: ExportDocumentSection[] = [];

  for (const entry of entries) {
    if (entry.kind === "directory") {
      const title =
        len(entry.page.title.trim()) > 0 ? entry.page.title.trim() : DEFAULT_FOLDER_TITLE;
      const parentPath = displayPaths.get(entry.page.parent_id ?? "") ?? "";
      const displayPath = len(parentPath) > 0 ? `${parentPath} / ${title}` : title;
      displayPaths.set(entry.page.id, displayPath);
      sections.push({ kind: "directory", title: displayPath });
    } else {
      sections.push(pageToHtmlSection(entry.page.title, entry.page.doc, { resolveAttachmentUrl }));
    }
  }

  const title = resolveExportScopeName(pages, rootId);
  return { html: buildExportHtmlDocument(title, sections), title };
}

/**
 * Exports one page: downloads Markdown/HTML, or opens the print dialog for PDF.
 * @param pages - All pages (used for PDF so the same print pipeline handles every scope).
 * @param page - Page to export.
 * @param format - Output format.
 */
export async function exportPage(pages: Page[], page: Page, format: ExportFormat): Promise<void> {
  if (format === "pdf") {
    const { html, title } = await buildPrintExportHtml(
      withLivePageState(pages, page.id, page),
      page.id,
    );
    await printHtmlDocument(html, title);
    return;
  }
  const file = await buildPageExportFile(page, format);
  downloadBlob(file.blob, file.fileName);
}

/**
 * Exports a folder subtree or the whole workspace: ZIP for Markdown/HTML, one print
 * document for PDF.
 * @param pages - All pages.
 * @param rootId - Folder id, or `null` for the full workspace.
 * @param format - Output format.
 */
export async function exportSubtree(
  pages: Page[],
  rootId: string | null,
  format: ExportFormat,
): Promise<void> {
  if (format === "pdf") {
    const { html, title } = await buildPrintExportHtml(pages, rootId);
    await printHtmlDocument(html, title);
    return;
  }
  const file = await buildSubtreeExportFile(pages, rootId, format);
  downloadBlob(file.blob, file.fileName);
}
