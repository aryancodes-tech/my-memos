import { Editor } from "@tiptap/core";
import { afterEach, describe, expect, it } from "vitest";
import { createEditorExtensions } from "@/editor/editorExtensions";
import { CONTRAST_INK_DARK, CONTRAST_INK_LIGHT } from "@/lib/themes";

let editor: Editor | null = null;

function renderText(marks: Record<string, unknown>[]): string {
  editor = new Editor({
    extensions: createEditorExtensions(),
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "hi", marks }] }],
    },
  });
  return editor.getHTML();
}

afterEach(() => {
  editor?.destroy();
  editor = null;
});

describe("BackgroundColor", () => {
  it("adds contrasting ink to pastel background fills", () => {
    const html = renderText([{ type: "textStyle", attrs: { backgroundColor: "#f2f2f2" } }]);
    expect(html).toContain("background-color: #f2f2f2");
    expect(html).toContain(`color: ${CONTRAST_INK_DARK}`);
  });

  it("adds light ink to dark background fills", () => {
    const html = renderText([{ type: "textStyle", attrs: { backgroundColor: "#202020" } }]);
    expect(html).toContain(`color: ${CONTRAST_INK_LIGHT}`);
  });

  it("keeps a user-chosen text color instead of the contrast ink", () => {
    const html = renderText([
      { type: "textStyle", attrs: { backgroundColor: "#f2f2f2", color: "#c0392b" } },
    ]);
    expect(html).toContain("color: #c0392b");
    expect(html).not.toContain(CONTRAST_INK_DARK);
  });
});

describe("HighlightWithMarkdown", () => {
  it("renders contrasting ink alongside the highlight fill", () => {
    const html = renderText([{ type: "highlight", attrs: { color: "#fff3b0" } }]);
    expect(html).toContain("background-color: #fff3b0");
    expect(html).toContain(`color: ${CONTRAST_INK_DARK}`);
  });
});
