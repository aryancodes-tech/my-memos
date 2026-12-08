import { EXPORT_ATTACHMENTS_DIR } from "@/lib/constants";
import { readAttachmentBlob } from "@/lib/attachments/attachmentManager";
import { splitAttachmentPath } from "@/lib/attachments/fileName";
import {
  createUniqueNameAllocator,
  joinExportPath,
  relativePathToRoot,
  sanitizePathSegment,
} from "@/lib/export/fileName";
import { isExportableVoiceNote, stringAttr } from "@/lib/export/serializeHelpers";
import type { AttachmentUrlResolver } from "@/lib/export/types";
import { len } from "@/lib/text";
import type { AttachmentKind, BlockDoc, BlockNode } from "@/storage/types";

/** An OPFS attachment referenced by exported content. */
export interface ExportAttachmentRef {
  /** Relative OPFS path stored in block attrs, e.g. `images/img_x.png`. */
  path: string;
  /** Attachment category. */
  kind: AttachmentKind;
}

/** Walks nodes collecting attachment-backed images and saved voice notes. */
function walk(nodes: BlockNode[], seen: Map<string, ExportAttachmentRef>): void {
  for (const node of nodes) {
    const path = stringAttr(node, "attachmentPath");
    if (len(path) > 0 && !seen.has(path)) {
      if (node.type === "image") {
        seen.set(path, { path, kind: "image" });
      } else if (node.type === "voiceNote" && isExportableVoiceNote(node)) {
        seen.set(path, { path, kind: "audio" });
      }
    }
    if (node.content) walk(node.content, seen);
  }
}

/**
 * Collects unique attachment references from one or more page documents, in document order.
 * In-progress voice recordings are skipped.
 * @param docs - Page documents to scan.
 */
export function collectExportAttachments(docs: BlockDoc[]): ExportAttachmentRef[] {
  const seen = new Map<string, ExportAttachmentRef>();
  for (const doc of docs) walk(doc.content ?? [], seen);
  return [...seen.values()];
}

/**
 * Assigns each attachment a collision-free path inside the archive's `attachments/` folder.
 * @param refs - Attachments to place.
 * @returns Map of OPFS path → archive path (e.g. `attachments/img_x.png`).
 */
export function buildAttachmentArchivePaths(refs: ExportAttachmentRef[]): Map<string, string> {
  const names = createUniqueNameAllocator();
  const archivePaths = new Map<string, string>();
  for (const ref of refs) {
    const { fileName } = splitAttachmentPath(ref.path);
    const dot = fileName.lastIndexOf(".");
    const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
    const extension = dot > 0 ? fileName.slice(dot) : "";
    const safeName = names.allocate(sanitizePathSegment(stem, ref.kind), extension);
    archivePaths.set(ref.path, joinExportPath(EXPORT_ATTACHMENTS_DIR, safeName));
  }
  return archivePaths;
}

/**
 * Builds a resolver that links attachments relative to an exported file inside the archive.
 * Only attachments present in `available` resolve; others are treated as unavailable.
 * @param fileRelativePath - Exported file path, e.g. `Work/Plan.md`.
 * @param archivePaths - OPFS path → archive path map.
 * @param available - OPFS paths whose bytes were read successfully.
 */
export function createArchiveAttachmentResolver(
  fileRelativePath: string,
  archivePaths: Map<string, string>,
  available: ReadonlySet<string>,
): AttachmentUrlResolver {
  const prefix = relativePathToRoot(fileRelativePath);
  return (attachmentPath) => {
    const archivePath = archivePaths.get(attachmentPath);
    if (archivePath === undefined || !available.has(attachmentPath)) return null;
    return `${prefix}${archivePath}`;
  };
}

/**
 * Reads attachment bytes from OPFS. Missing or unreadable files are skipped with a warning
 * so one broken attachment does not fail the whole export.
 * @param paths - Relative OPFS paths.
 */
export async function readExportAttachmentBlobs(paths: string[]): Promise<Map<string, Blob>> {
  const blobs = new Map<string, Blob>();
  await Promise.all(
    paths.map(async (path) => {
      try {
        blobs.set(path, await readAttachmentBlob(path));
      } catch (err) {
        console.warn("[MyMemos] Export could not read attachment:", path, err);
      }
    }),
  );
  return blobs;
}

/** Encodes a blob as a `data:` URL. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Reads image attachments as data URLs for self-contained HTML / print documents.
 * Unreadable images are omitted (serializers then render an "unavailable" note).
 * @param docs - Page documents to scan for images.
 */
export async function readImageDataUrls(docs: BlockDoc[]): Promise<Map<string, string>> {
  const imagePaths = collectExportAttachments(docs)
    .filter((ref) => ref.kind === "image")
    .map((ref) => ref.path);
  const blobs = await readExportAttachmentBlobs(imagePaths);
  const dataUrls = new Map<string, string>();
  await Promise.all(
    [...blobs].map(async ([path, blob]) => {
      try {
        dataUrls.set(path, await blobToDataUrl(blob));
      } catch (err) {
        console.warn("[MyMemos] Export could not encode image:", path, err);
      }
    }),
  );
  return dataUrls;
}
