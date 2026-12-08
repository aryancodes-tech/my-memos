import { DEFAULT_PAGE_TITLE, IMAGE_UNAVAILABLE_MESSAGE } from "@/lib/constants";
import {
  isExportableVoiceNote,
  isSafeUrl,
  nodeText,
  numberAttr,
  resolveImageSource,
  resolveVoiceNoteUrl,
  stringAttr,
  voiceNotePlaceholder,
} from "@/lib/export/serializeHelpers";
import type { BlockDocSerializeOptions } from "@/lib/export/types";
import { len } from "@/lib/text";
import type { BlockDoc, BlockNode } from "@/storage/types";

/** Serializer state threaded through nested blocks. */
interface MarkdownContext {
  options: BlockDocSerializeOptions;
  /** True inside GFM table cells, where newlines and pipes need special handling. */
  inTable: boolean;
}

type Mark = NonNullable<BlockNode["marks"]>[number];

/** Characters escaped in plain Markdown text. */
const MARKDOWN_ESCAPE_PATTERN = /([\\`*_[\]<>~|])/g;

/** Escapes Markdown control characters in plain text. */
function escapeMarkdownText(text: string): string {
  return text.replace(MARKDOWN_ESCAPE_PATTERN, "\\$1");
}

/** Escapes paragraph-leading syntax that would otherwise become a heading, list, or rule. */
function escapeBlockStart(text: string): string {
  return text
    .replace(/^(#{1,6})(?=\s|$)/, "\\$1")
    .replace(/^([-+])(?=\s)/, "\\$1")
    .replace(/^(\d+)([.)])(?=\s)/, "$1\\$2")
    .replace(/^([-=]{3,}\s*)$/, "\\$1");
}

/** Wraps text in a code span whose backtick fence is longer than any run inside it. */
function codeSpan(text: string, inTable: boolean): string {
  const longestRun = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longestRun + 1);
  const padded = text.startsWith("`") || text.endsWith("`") ? ` ${text} ` : text;
  const body = inTable ? padded.replace(/\|/g, "\\|") : padded;
  return `${fence}${body}${fence}`;
}

/** Encodes characters that would break an inline Markdown link destination. */
function markdownUrl(url: string): string {
  return url.replace(/ /g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29");
}

/** Applies inline marks to already-escaped text, keeping edge whitespace outside delimiters. */
function applyMarks(rawText: string, marks: Mark[], ctx: MarkdownContext): string {
  const hasCode = marks.some((mark) => mark.type === "code");
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(rawText);
  const lead = match?.[1] ?? "";
  const core = match?.[2] ?? rawText;
  const trail = match?.[3] ?? "";
  if (len(core) === 0) return rawText;

  let out = hasCode ? codeSpan(core, ctx.inTable) : escapeMarkdownText(core);
  if (marks.some((mark) => mark.type === "underline")) out = `<u>${out}</u>`;
  if (marks.some((mark) => mark.type === "highlight")) out = `==${out}==`;
  if (marks.some((mark) => mark.type === "strike")) out = `~~${out}~~`;
  if (marks.some((mark) => mark.type === "italic")) out = `*${out}*`;
  if (marks.some((mark) => mark.type === "bold")) out = `**${out}**`;

  const link = marks.find((mark) => mark.type === "link");
  const href = typeof link?.attrs?.href === "string" ? link.attrs.href : "";
  if (len(href) > 0 && isSafeUrl(href)) out = `[${out}](${markdownUrl(href)})`;

  return `${lead}${out}${trail}`;
}

/** Merges adjacent text nodes that share identical marks so delimiters are not split. */
function mergeTextRuns(nodes: BlockNode[]): BlockNode[] {
  const merged: BlockNode[] = [];
  for (const node of nodes) {
    const previous = merged[merged.length - 1];
    if (
      previous?.type === "text" &&
      node.type === "text" &&
      JSON.stringify(previous.marks ?? []) === JSON.stringify(node.marks ?? [])
    ) {
      merged[merged.length - 1] = { ...previous, text: `${previous.text ?? ""}${node.text ?? ""}` };
    } else {
      merged.push(node);
    }
  }
  return merged;
}

/** Serializes inline content (text, marks, hard breaks). */
function serializeInline(nodes: BlockNode[], ctx: MarkdownContext): string {
  return mergeTextRuns(nodes)
    .map((node) => {
      if (node.type === "text") return applyMarks(node.text ?? "", node.marks ?? [], ctx);
      if (node.type === "hardBreak") return ctx.inTable ? "<br>" : "\\\n";
      if (node.type === "image") return serializeImage(node, ctx);
      return serializeInline(node.content ?? [], ctx);
    })
    .join("");
}

/** Prefixes every line of a block (used for list continuation and blockquotes). */
function prefixLines(text: string, firstPrefix: string, restPrefix: string): string {
  return text
    .split("\n")
    .map((line, index) => {
      const prefix = index === 0 ? firstPrefix : restPrefix;
      return len(line) === 0 ? prefix.trimEnd() : `${prefix}${line}`;
    })
    .join("\n");
}

/** Joins list item children: nested lists stay tight, other blocks get a blank line. */
function joinListItemBlocks(children: BlockNode[], ctx: MarkdownContext): string {
  let out = "";
  children.forEach((child, index) => {
    const serialized = serializeBlock(child, ctx);
    if (index === 0) {
      out = serialized;
      return;
    }
    const isList = /^(bulletList|orderedList|taskList)$/.test(child.type);
    out += `${isList ? "\n" : "\n\n"}${serialized}`;
  });
  return out;
}

/** Serializes bullet, ordered, and task lists (nested lists indent under their item). */
function serializeList(node: BlockNode, ctx: MarkdownContext): string {
  const ordered = node.type === "orderedList";
  const start = Math.max(0, Math.floor(numberAttr(node, "start", 1)));
  return (node.content ?? [])
    .map((item, index) => {
      const isTask = node.type === "taskList" || item.type === "taskItem";
      const bullet = ordered ? `${start + index}. ` : "- ";
      const marker = isTask ? `${bullet}[${item.attrs?.checked === true ? "x" : " "}] ` : bullet;
      const body = joinListItemBlocks(item.content ?? [], ctx);
      return prefixLines(body, marker, " ".repeat(bullet.length));
    })
    .join("\n");
}

/** Serializes a table as GFM; the first row becomes the header row. */
function serializeTable(node: BlockNode, ctx: MarkdownContext): string {
  const cellCtx: MarkdownContext = { ...ctx, inTable: true };
  const rows = (node.content ?? []).map((row) =>
    (row.content ?? []).map((cell) =>
      serializeBlocks(cell.content ?? [], cellCtx)
        .join("<br>")
        .replace(/\n/g, "<br>"),
    ),
  );
  if (rows.length === 0) return "";

  const columnCount = Math.max(1, ...rows.map((cells) => cells.length));
  const formatRow = (cells: string[]) => {
    const padded = [...cells, ...Array<string>(columnCount - cells.length).fill("")];
    return `| ${padded.join(" | ")} |`;
  };
  const [header = [], ...body] = rows;
  return [
    formatRow(header),
    `| ${Array<string>(columnCount).fill("---").join(" | ")} |`,
    ...body.map(formatRow),
  ].join("\n");
}

/** Serializes an image with an optional italic caption line. */
function serializeImage(node: BlockNode, ctx: MarkdownContext): string {
  const { url, alt, caption, title } = resolveImageSource(node, ctx.options);
  if (url === null) return `_${escapeMarkdownText(IMAGE_UNAVAILABLE_MESSAGE)}_`;

  const destination = /[\s()]/.test(url) ? `<${url}>` : url;
  const titlePart = len(title) > 0 ? ` "${title.replace(/"/g, '\\"')}"` : "";
  const image = `![${escapeMarkdownText(alt)}](${destination}${titlePart})`;
  if (len(caption) === 0 || ctx.inTable) return image;
  return `${image}\n\n_${escapeMarkdownText(caption)}_`;
}

/** Serializes a voice note as a placeholder line, linked to the audio copy when available. */
function serializeVoiceNote(node: BlockNode, ctx: MarkdownContext): string {
  if (!isExportableVoiceNote(node)) return "";
  const label = escapeMarkdownText(voiceNotePlaceholder(node));
  const url = resolveVoiceNoteUrl(node, ctx.options);
  return url === null ? `_${label}_` : `_[${label}](${markdownUrl(url)})_`;
}

/** Serializes a fenced code block with its language tag. */
function serializeCodeBlock(node: BlockNode): string {
  const code = nodeText(node).replace(/\n$/, "");
  const longestRun = Math.max(0, ...(code.match(/`{3,}/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  const language = stringAttr(node, "language").replace(/\s+/g, "");
  return `${fence}${language}\n${code}\n${fence}`;
}

/** Serializes one block node to Markdown (may span multiple lines). */
function serializeBlock(node: BlockNode, ctx: MarkdownContext): string {
  switch (node.type) {
    case "paragraph":
      return escapeBlockStart(serializeInline(node.content ?? [], ctx));
    case "heading": {
      const text = serializeInline(node.content ?? [], ctx);
      if (len(text.trim()) === 0) return "";
      const level = Math.min(6, Math.max(1, Math.floor(numberAttr(node, "level", 1))));
      return `${"#".repeat(level)} ${text.replace(/\\\n/g, " ")}`;
    }
    case "blockquote": {
      const inner = serializeBlocks(node.content ?? [], ctx).join("\n\n");
      return prefixLines(inner, "> ", "> ");
    }
    case "bulletList":
    case "orderedList":
    case "taskList":
      return serializeList(node, ctx);
    case "codeBlock":
      return serializeCodeBlock(node);
    case "horizontalRule":
      return "---";
    case "table":
      return serializeTable(node, ctx);
    case "image":
      return serializeImage(node, ctx);
    case "voiceNote":
      return serializeVoiceNote(node, ctx);
    case "text":
    case "hardBreak":
      return serializeInline([node], ctx);
    default:
      return serializeBlocks(node.content ?? [], ctx).join("\n\n");
  }
}

/** Serializes sibling blocks, dropping blocks that render to nothing. */
function serializeBlocks(nodes: BlockNode[], ctx: MarkdownContext): string[] {
  return nodes.map((node) => serializeBlock(node, ctx)).filter((block) => len(block.trim()) > 0);
}

/**
 * Converts a page BlockDoc to Markdown (GFM flavour: task lists, tables, `==highlight==`).
 * @param doc - Persisted page document.
 * @param options - Attachment URL resolution for images and voice notes.
 */
export function blockDocToMarkdown(doc: BlockDoc, options: BlockDocSerializeOptions = {}): string {
  const ctx: MarkdownContext = { options, inTable: false };
  const body = serializeBlocks(doc.content ?? [], ctx).join("\n\n");
  return len(body) > 0 ? `${body}\n` : "";
}

/**
 * Converts a page to a Markdown document with the title as the first `#` heading.
 * @param title - Page title (empty → `DEFAULT_PAGE_TITLE`).
 * @param doc - Persisted page document.
 * @param options - Attachment URL resolution for images and voice notes.
 */
export function pageToMarkdown(
  title: string,
  doc: BlockDoc,
  options: BlockDocSerializeOptions = {},
): string {
  const trimmed = title.trim();
  const heading = `# ${escapeMarkdownText(len(trimmed) > 0 ? trimmed : DEFAULT_PAGE_TITLE)}`;
  const body = blockDocToMarkdown(doc, options);
  return len(body) > 0 ? `${heading}\n\n${body}` : `${heading}\n`;
}
