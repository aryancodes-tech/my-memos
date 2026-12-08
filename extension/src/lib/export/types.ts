/** User-selectable export output format. */
export type ExportFormat = "markdown" | "html" | "pdf";

/** Ordered list of formats shown in export menus. */
export const EXPORT_FORMATS: readonly ExportFormat[] = ["markdown", "html", "pdf"];

/**
 * Maps a stored OPFS attachment path (e.g. `images/img_x.png`) to a URL usable in
 * exported output (relative ZIP path or data URL). Returns `null` when unavailable.
 */
export type AttachmentUrlResolver = (attachmentPath: string) => string | null;

/** Options shared by the BlockDoc → Markdown / HTML serializers. */
export interface BlockDocSerializeOptions {
  /** Resolves attachment-backed images and voice notes; omit to treat them as unavailable. */
  resolveAttachmentUrl?: AttachmentUrlResolver;
}
