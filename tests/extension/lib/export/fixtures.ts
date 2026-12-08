import type { BlockDoc, BlockNode, Page } from "@/storage/types";

/** Text node helper. */
export function text(value: string, marks?: BlockNode["marks"]): BlockNode {
  return marks ? { type: "text", text: value, marks } : { type: "text", text: value };
}

/** Paragraph helper. */
export function paragraph(...content: BlockNode[]): BlockNode {
  return { type: "paragraph", content };
}

/** Builds a page fixture with sensible defaults. */
export function page(overrides: Partial<Page> & Pick<Page, "id">): Page {
  return {
    title: "Test",
    parent_id: null,
    section: "Pages",
    kind: "page",
    favorite: false,
    archived: false,
    tags: [],
    created_at: 0,
    updated_at: 0,
    doc: { type: "doc", content: [] },
    ...overrides,
  };
}

/** A document exercising every block type the editor can produce. */
export const KITCHEN_SINK_DOC: BlockDoc = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 2 }, content: [text("Overview")] },
    paragraph(
      text("Plain "),
      text("bold", [{ type: "bold" }]),
      text(" and "),
      text("italic", [{ type: "italic" }]),
      text(" with "),
      text("code", [{ type: "code" }]),
      text(" and a "),
      text("link", [{ type: "link", attrs: { href: "https://example.com" } }]),
    ),
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            paragraph(text("One")),
            {
              type: "bulletList",
              content: [{ type: "listItem", content: [paragraph(text("Nested"))] }],
            },
          ],
        },
        { type: "listItem", content: [paragraph(text("Two"))] },
      ],
    },
    {
      type: "orderedList",
      attrs: { start: 3 },
      content: [
        { type: "listItem", content: [paragraph(text("Third"))] },
        { type: "listItem", content: [paragraph(text("Fourth"))] },
      ],
    },
    {
      type: "taskList",
      content: [
        { type: "taskItem", attrs: { checked: true }, content: [paragraph(text("Done"))] },
        { type: "taskItem", attrs: { checked: false }, content: [paragraph(text("Todo"))] },
      ],
    },
    { type: "blockquote", content: [paragraph(text("Quoted"))] },
    { type: "codeBlock", attrs: { language: "ts" }, content: [text("const a = 1;")] },
    { type: "horizontalRule" },
    {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [
            { type: "tableHeader", content: [paragraph(text("Name"))] },
            { type: "tableHeader", content: [paragraph(text("Value"))] },
          ],
        },
        {
          type: "tableRow",
          content: [
            { type: "tableCell", content: [paragraph(text("a|b"))] },
            { type: "tableCell", content: [paragraph(text("1"))] },
          ],
        },
      ],
    },
    {
      type: "image",
      attrs: { attachmentPath: "images/img_1.png", alt: "Diagram", caption: "Architecture" },
    },
    {
      type: "voiceNote",
      attrs: {
        attachmentPath: "audio/voice_1.webm",
        title: "Standup",
        duration: 65,
        status: "saved",
      },
    },
    { type: "voiceNote", attrs: { status: "recording", title: "Live" } },
  ],
};
