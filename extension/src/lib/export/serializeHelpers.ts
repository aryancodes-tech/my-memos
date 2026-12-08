import {
  EXPORT_IMAGE_DEFAULT_ALT,
  EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL,
  VOICE_NOTE_DEFAULT_TITLE,
} from "@/lib/constants";
import { formatDurationSeconds } from "@/lib/attachments/format";
import type { BlockDocSerializeOptions } from "@/lib/export/types";
import { len } from "@/lib/text";
import type { BlockNode } from "@/storage/types";

/** URL schemes allowed in exported links and image sources. */
const SAFE_URL_PATTERN = /^(https?:|mailto:|tel:|#|\/|\.{0,2}\/|[^:]*$)/i;

/** Inline CSS colors accepted from text/highlight marks (hex, rgb/hsl, or a named color). */
const SAFE_COLOR_PATTERN =
  /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\)|[a-z]{3,20})$/i;

/** Text alignments emitted as inline styles (left is the default and omitted). */
const EXPORT_TEXT_ALIGNMENTS = new Set(["center", "right", "justify"]);

/** Reads a string attribute, returning `""` when missing or not a string. */
export function stringAttr(node: BlockNode, key: string): string {
  const value = node.attrs?.[key];
  return typeof value === "string" ? value : "";
}

/** Reads a finite numeric attribute, returning `fallback` otherwise. */
export function numberAttr(node: BlockNode, key: string, fallback: number): number {
  const value = Number(node.attrs?.[key]);
  return Number.isFinite(value) ? value : fallback;
}

/** Returns true for link targets that are safe to emit (no `javascript:` etc.). */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (len(trimmed) === 0) return false;
  if (/^data:image\//i.test(trimmed)) return true;
  return SAFE_URL_PATTERN.test(trimmed);
}

/** Returns the color when it is a plain CSS color value, otherwise `null`. */
export function safeCssColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return len(trimmed) > 0 && SAFE_COLOR_PATTERN.test(trimmed) ? trimmed : null;
}

/** Returns a non-default text alignment for paragraphs/headings, or `null`. */
export function exportTextAlign(node: BlockNode): string | null {
  const align = stringAttr(node, "textAlign");
  return EXPORT_TEXT_ALIGNMENTS.has(align) ? align : null;
}

/** Concatenates all descendant text (used for code blocks). */
export function nodeText(node: BlockNode): string {
  if (typeof node.text === "string") return node.text;
  return (node.content ?? []).map(nodeText).join("");
}

/** Resolved image data for export. */
export interface ExportImageSource {
  /** URL to emit, or `null` when the image cannot be resolved. */
  url: string | null;
  /** Alt text (falls back to caption, then a generic label). */
  alt: string;
  /** Optional caption shown under the image. */
  caption: string;
  /** Optional title attribute. */
  title: string;
}

/**
 * Resolves the URL and text metadata for an image node.
 * Attachment-backed images go through `resolveAttachmentUrl`; legacy inline `src`
 * values (data URLs / remote URLs) are used as-is when safe.
 */
export function resolveImageSource(
  node: BlockNode,
  options: BlockDocSerializeOptions,
): ExportImageSource {
  const attachmentPath = stringAttr(node, "attachmentPath");
  const src = stringAttr(node, "src");
  let url: string | null = null;
  if (len(attachmentPath) > 0) {
    url = options.resolveAttachmentUrl?.(attachmentPath) ?? null;
  }
  if (url === null && len(src) > 0 && !src.startsWith("blob:") && isSafeUrl(src)) {
    url = src;
  }

  const caption = stringAttr(node, "caption").trim();
  const altAttr = stringAttr(node, "alt").trim();
  const alt = len(altAttr) > 0 ? altAttr : len(caption) > 0 ? caption : EXPORT_IMAGE_DEFAULT_ALT;
  return { url, alt, caption, title: stringAttr(node, "title").trim() };
}

/** Returns true for voice notes that should be exported (saved, not mid-recording). */
export function isExportableVoiceNote(node: BlockNode): boolean {
  return stringAttr(node, "status") !== "recording";
}

/** Placeholder text for a voice note, e.g. `Voice note: Standup (01:05)`. */
export function voiceNotePlaceholder(node: BlockNode): string {
  const rawTitle = stringAttr(node, "title").trim();
  const title = len(rawTitle) > 0 ? rawTitle : VOICE_NOTE_DEFAULT_TITLE;
  const duration = numberAttr(node, "duration", 0);
  const durationLabel = duration > 0 ? ` (${formatDurationSeconds(duration)})` : "";
  return `${EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL}: ${title}${durationLabel}`;
}

/** Resolves a voice note's exported audio URL, or `null` when not available. */
export function resolveVoiceNoteUrl(
  node: BlockNode,
  options: BlockDocSerializeOptions,
): string | null {
  const attachmentPath = stringAttr(node, "attachmentPath");
  if (len(attachmentPath) === 0) return null;
  return options.resolveAttachmentUrl?.(attachmentPath) ?? null;
}
