import { DEFAULT_FOLDER_TITLE, DEFAULT_PAGE_TITLE, EXPORT_HTML_LANG } from "@/lib/constants";
import { blockDocToHtml, escapeHtml } from "@/lib/export/blockDocToHtml";
import type { BlockDocSerializeOptions } from "@/lib/export/types";
import { len } from "@/lib/text";
import type { BlockDoc } from "@/storage/types";

/**
 * Theme-neutral stylesheet for exported HTML and print-to-PDF documents.
 * Intentionally uses fixed black-on-white colors (not `--ko-*` tokens) so exports
 * stay readable regardless of the app theme that was active when exporting.
 */
export const EXPORT_DOCUMENT_CSS = `
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; background: #fff; color: #111; font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
.export-document { max-width: 760px; margin: 0 auto; padding: 48px 24px; }
.export-page + .export-page, .export-folder-heading + .export-page { margin-top: 32px; }
.export-page-title { font-size: 2em; line-height: 1.2; margin: 0 0 0.75em; }
.export-folder-heading { font-size: 0.85em; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: #555; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin: 40px 0 16px; }
h1, h2, h3, h4, h5, h6 { line-height: 1.25; margin: 1.4em 0 0.5em; }
p { margin: 0.6em 0; }
a { color: #0b57d0; }
blockquote { margin: 1em 0; padding-left: 1em; border-left: 3px solid #ccc; color: #444; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; background: #f3f3f3; padding: 0.1em 0.3em; border-radius: 3px; }
pre { background: #f6f6f6; border: 1px solid #e3e3e3; border-radius: 6px; padding: 12px 14px; overflow-x: auto; white-space: pre-wrap; word-break: break-word; }
pre code { background: none; padding: 0; }
hr { border: 0; border-top: 1px solid #ddd; margin: 1.5em 0; }
table { border-collapse: collapse; width: 100%; margin: 1em 0; }
th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; vertical-align: top; }
th { background: #f3f3f3; }
th > p, td > p { margin: 0; }
ul.task-list { list-style: none; padding-left: 1.2em; }
li.task-list-item > input { margin: 0 0.4em 0 -1.2em; }
li.task-list-item > p { display: inline; }
figure.export-image { margin: 1em 0; }
figure.export-image img { max-width: 100%; height: auto; }
figure.export-image.align-center { text-align: center; }
figure.export-image.align-right { text-align: right; }
figcaption { font-size: 0.85em; color: #555; margin-top: 4px; }
.export-voice-note, .export-missing { font-style: italic; color: #555; }
@page { margin: 18mm; }
@media print {
  .export-document { max-width: none; padding: 0; }
  .export-page { break-after: page; }
  .export-page:last-child { break-after: auto; }
  .export-folder-heading { break-after: avoid; }
  pre, blockquote, table, figure { break-inside: avoid; }
  a { color: inherit; }
}
`;

/** One rendered section of a multi-page export document. */
export type ExportDocumentSection =
  | {
      /** Folder heading that precedes the pages nested inside it. */
      kind: "directory";
      /** Display path such as `Work / Q3`. */
      title: string;
    }
  | {
      /** A page rendered as an `<article>`. */
      kind: "page";
      /** Page title shown as the article heading. */
      title: string;
      /** Page body as an HTML fragment. */
      bodyHtml: string;
    };

/** Returns a non-empty display title. */
function displayTitle(title: string, fallback: string): string {
  const trimmed = title.trim();
  return len(trimmed) > 0 ? trimmed : fallback;
}

/**
 * Renders a page as an `<article>` with its title heading.
 * @param title - Page title.
 * @param doc - Page document.
 * @param options - Attachment URL resolution.
 */
export function pageToHtmlSection(
  title: string,
  doc: BlockDoc,
  options: BlockDocSerializeOptions = {},
): ExportDocumentSection {
  return {
    kind: "page",
    title: displayTitle(title, DEFAULT_PAGE_TITLE),
    bodyHtml: blockDocToHtml(doc, options),
  };
}

/** Renders a list of sections into the document body. */
function renderSections(sections: ExportDocumentSection[]): string {
  return sections
    .map((section) => {
      if (section.kind === "directory") {
        const title = escapeHtml(displayTitle(section.title, DEFAULT_FOLDER_TITLE));
        return `<h2 class="export-folder-heading">${title}</h2>`;
      }
      const title = escapeHtml(displayTitle(section.title, DEFAULT_PAGE_TITLE));
      return `<article class="export-page"><h1 class="export-page-title">${title}</h1>${section.bodyHtml}</article>`;
    })
    .join("\n");
}

/**
 * Builds a complete standalone HTML document for export or printing.
 * @param documentTitle - `<title>` text (also the default PDF filename in most browsers).
 * @param sections - Folder headings and page articles in tree order.
 */
export function buildExportHtmlDocument(
  documentTitle: string,
  sections: ExportDocumentSection[],
): string {
  return [
    "<!doctype html>",
    `<html lang="${EXPORT_HTML_LANG}">`,
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(displayTitle(documentTitle, DEFAULT_PAGE_TITLE))}</title>`,
    `<style>${EXPORT_DOCUMENT_CSS}</style>`,
    "</head>",
    "<body>",
    `<main class="export-document">\n${renderSections(sections)}\n</main>`,
    "</body>",
    "</html>",
    "",
  ].join("\n");
}
