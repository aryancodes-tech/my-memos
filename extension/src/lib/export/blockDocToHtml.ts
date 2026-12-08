import { IMAGE_ALIGN_DEFAULT, IMAGE_ALIGNMENTS, IMAGE_UNAVAILABLE_MESSAGE } from "@/lib/constants";
import {
  exportTextAlign,
  isExportableVoiceNote,
  isSafeUrl,
  nodeText,
  numberAttr,
  resolveImageSource,
  resolveVoiceNoteUrl,
  safeCssColor,
  stringAttr,
  voiceNotePlaceholder,
} from "@/lib/export/serializeHelpers";
import type { BlockDocSerializeOptions } from "@/lib/export/types";
import { len } from "@/lib/text";
import type { BlockDoc, BlockNode } from "@/storage/types";

type Mark = NonNullable<BlockNode["marks"]>[number];

/** Escapes text for HTML element content and quoted attribute values. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Builds a ` style="text-align: …"` attribute for aligned paragraphs/headings. */
function alignAttr(node: BlockNode): string {
  const align = exportTextAlign(node);
  return align === null ? "" : ` style="text-align: ${align}"`;
}

/** Wraps escaped text in the HTML elements for each inline mark. */
function applyMarks(html: string, marks: Mark[]): string {
  let out = html;
  for (const mark of marks) {
    switch (mark.type) {
      case "bold":
        out = `<strong>${out}</strong>`;
        break;
      case "italic":
        out = `<em>${out}</em>`;
        break;
      case "underline":
        out = `<u>${out}</u>`;
        break;
      case "strike":
        out = `<s>${out}</s>`;
        break;
      case "code":
        out = `<code>${out}</code>`;
        break;
      case "highlight": {
        const color = safeCssColor(mark.attrs?.color);
        out =
          color === null
            ? `<mark>${out}</mark>`
            : `<mark style="background-color: ${color}">${out}</mark>`;
        break;
      }
      case "textStyle": {
        const styles: string[] = [];
        const color = safeCssColor(mark.attrs?.color);
        const background = safeCssColor(mark.attrs?.backgroundColor);
        if (color !== null) styles.push(`color: ${color}`);
        if (background !== null) styles.push(`background-color: ${background}`);
        if (styles.length > 0) out = `<span style="${styles.join("; ")}">${out}</span>`;
        break;
      }
      case "link": {
        const href = typeof mark.attrs?.href === "string" ? mark.attrs.href : "";
        if (isSafeUrl(href)) {
          out = `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${out}</a>`;
        }
        break;
      }
      default:
        break;
    }
  }
  return out;
}

/** Serializes inline content (text with marks, hard breaks). */
function serializeInline(nodes: BlockNode[], options: BlockDocSerializeOptions): string {
  return nodes
    .map((node) => {
      if (node.type === "text") return applyMarks(escapeHtml(node.text ?? ""), node.marks ?? []);
      if (node.type === "hardBreak") return "<br>";
      if (node.type === "image") return serializeImage(node, options);
      return serializeInline(node.content ?? [], options);
    })
    .join("");
}

/** Serializes an image as a `<figure>` with optional caption. */
function serializeImage(node: BlockNode, options: BlockDocSerializeOptions): string {
  const { url, alt, caption, title } = resolveImageSource(node, options);
  if (url === null) {
    return `<p class="export-missing">${escapeHtml(IMAGE_UNAVAILABLE_MESSAGE)}</p>`;
  }
  const rawAlign = stringAttr(node, "align");
  const align = (IMAGE_ALIGNMENTS as readonly string[]).includes(rawAlign)
    ? rawAlign
    : IMAGE_ALIGN_DEFAULT;
  const titleAttr = len(title) > 0 ? ` title="${escapeHtml(title)}"` : "";
  const figcaption = len(caption) > 0 ? `<figcaption>${escapeHtml(caption)}</figcaption>` : "";
  return `<figure class="export-image align-${align}"><img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}"${titleAttr}>${figcaption}</figure>`;
}

/** Serializes a voice note as a placeholder paragraph (linked when the audio is bundled). */
function serializeVoiceNote(node: BlockNode, options: BlockDocSerializeOptions): string {
  if (!isExportableVoiceNote(node)) return "";
  const label = escapeHtml(voiceNotePlaceholder(node));
  const url = resolveVoiceNoteUrl(node, options);
  const body = url === null ? label : `<a href="${escapeHtml(url)}">${label}</a>`;
  return `<p class="export-voice-note">${body}</p>`;
}

/** Serializes a list item, adding a disabled checkbox for task items. */
function serializeListItem(item: BlockNode, isTask: boolean, options: BlockDocSerializeOptions) {
  const inner = serializeBlocks(item.content ?? [], options);
  if (!isTask) return `<li>${inner}</li>`;
  const checked = item.attrs?.checked === true ? " checked" : "";
  return `<li class="task-list-item"><input type="checkbox" disabled${checked}> ${inner}</li>`;
}

/** Serializes table rows; `tableHeader` cells become `<th>`. */
function serializeTable(node: BlockNode, options: BlockDocSerializeOptions): string {
  const rows = (node.content ?? []).map((row) => {
    const cells = (row.content ?? []).map((cell) => {
      const tag = cell.type === "tableHeader" ? "th" : "td";
      const colspan = numberAttr(cell, "colspan", 1);
      const rowspan = numberAttr(cell, "rowspan", 1);
      const spanAttrs =
        (colspan > 1 ? ` colspan="${Math.floor(colspan)}"` : "") +
        (rowspan > 1 ? ` rowspan="${Math.floor(rowspan)}"` : "");
      return `<${tag}${spanAttrs}>${serializeBlocks(cell.content ?? [], options)}</${tag}>`;
    });
    return `<tr>${cells.join("")}</tr>`;
  });
  return `<table><tbody>${rows.join("")}</tbody></table>`;
}

/** Serializes one block node to HTML. */
function serializeBlock(node: BlockNode, options: BlockDocSerializeOptions): string {
  switch (node.type) {
    case "paragraph": {
      const inner = serializeInline(node.content ?? [], options);
      return len(inner) === 0 ? "" : `<p${alignAttr(node)}>${inner}</p>`;
    }
    case "heading": {
      const level = Math.min(6, Math.max(1, Math.floor(numberAttr(node, "level", 1))));
      const inner = serializeInline(node.content ?? [], options);
      return len(inner) === 0 ? "" : `<h${level}${alignAttr(node)}>${inner}</h${level}>`;
    }
    case "blockquote":
      return `<blockquote>${serializeBlocks(node.content ?? [], options)}</blockquote>`;
    case "bulletList":
      return `<ul>${(node.content ?? []).map((item) => serializeListItem(item, item.type === "taskItem", options)).join("")}</ul>`;
    case "orderedList": {
      const start = Math.floor(numberAttr(node, "start", 1));
      const startAttr = start !== 1 ? ` start="${start}"` : "";
      return `<ol${startAttr}>${(node.content ?? []).map((item) => serializeListItem(item, false, options)).join("")}</ol>`;
    }
    case "taskList":
      return `<ul class="task-list">${(node.content ?? []).map((item) => serializeListItem(item, true, options)).join("")}</ul>`;
    case "codeBlock": {
      const language = stringAttr(node, "language").replace(/[^\w-]/g, "");
      const classAttr = len(language) > 0 ? ` class="language-${language}"` : "";
      return `<pre><code${classAttr}>${escapeHtml(nodeText(node))}</code></pre>`;
    }
    case "horizontalRule":
      return "<hr>";
    case "table":
      return serializeTable(node, options);
    case "image":
      return serializeImage(node, options);
    case "voiceNote":
      return serializeVoiceNote(node, options);
    case "text":
    case "hardBreak":
      return serializeInline([node], options);
    default:
      return serializeBlocks(node.content ?? [], options);
  }
}

/** Serializes sibling blocks into one HTML string. */
function serializeBlocks(nodes: BlockNode[], options: BlockDocSerializeOptions): string {
  return nodes.map((node) => serializeBlock(node, options)).join("");
}

/**
 * Converts a page BlockDoc into a semantic HTML fragment (no `<html>` wrapper).
 * @param doc - Persisted page document.
 * @param options - Attachment URL resolution for images and voice notes.
 */
export function blockDocToHtml(doc: BlockDoc, options: BlockDocSerializeOptions = {}): string {
  return serializeBlocks(doc.content ?? [], options);
}
