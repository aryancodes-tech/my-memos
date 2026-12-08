import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAGE_TITLE,
  EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL,
  IMAGE_UNAVAILABLE_MESSAGE,
} from "@/lib/constants";
import { blockDocToMarkdown, pageToMarkdown } from "@/lib/export/blockDocToMarkdown";
import type { BlockDoc } from "@/storage/types";
import { KITCHEN_SINK_DOC, paragraph, text } from "./fixtures";

const resolver = (path: string) => `attachments/${path.split("/").pop()}`;

describe("blockDocToMarkdown", () => {
  const markdown = blockDocToMarkdown(KITCHEN_SINK_DOC, { resolveAttachmentUrl: resolver });

  it("serializes headings and inline marks", () => {
    expect(markdown).toContain("## Overview");
    expect(markdown).toContain(
      "Plain **bold** and *italic* with `code` and a [link](https://example.com)",
    );
  });

  it("serializes nested bullet lists tightly", () => {
    expect(markdown).toContain("- One\n  - Nested\n- Two");
  });

  it("keeps ordered list start numbers", () => {
    expect(markdown).toContain("3. Third\n4. Fourth");
  });

  it("serializes task lists with checkbox state", () => {
    expect(markdown).toContain("- [x] Done\n- [ ] Todo");
  });

  it("serializes blockquotes, code fences, and rules", () => {
    expect(markdown).toContain("> Quoted");
    expect(markdown).toContain("```ts\nconst a = 1;\n```");
    expect(markdown).toContain("\n---\n");
  });

  it("serializes tables as GFM with escaped pipes", () => {
    expect(markdown).toContain("| Name | Value |\n| --- | --- |\n| a\\|b | 1 |");
  });

  it("links images and voice notes through the resolver", () => {
    expect(markdown).toContain("![Diagram](attachments/img_1.png)\n\n_Architecture_");
    expect(markdown).toContain(
      `_[${EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL}: Standup (01:05)](attachments/voice_1.webm)_`,
    );
  });

  it("drops in-progress voice recordings", () => {
    expect(markdown).not.toContain("Live");
  });

  it("falls back to placeholders when attachments are unavailable", () => {
    const fallback = blockDocToMarkdown(KITCHEN_SINK_DOC);
    expect(fallback).toContain(`_${IMAGE_UNAVAILABLE_MESSAGE}_`);
    expect(fallback).toContain(`_${EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL}: Standup (01:05)_`);
  });

  it("uses legacy inline image src when there is no attachment path", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [{ type: "image", attrs: { src: "data:image/png;base64,AAA", alt: "" } }],
    };
    expect(blockDocToMarkdown(doc)).toBe("![Image](data:image/png;base64,AAA)\n");
  });

  it("escapes markdown syntax in plain text", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [paragraph(text("# not a heading *or* [link]")), paragraph(text("1. not a list"))],
    };
    expect(blockDocToMarkdown(doc)).toBe(
      "\\# not a heading \\*or\\* \\[link\\]\n\n1\\. not a list\n",
    );
  });

  it("keeps whitespace outside mark delimiters and merges equal-mark runs", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [
        paragraph(
          text("a"),
          text(" bold ", [{ type: "bold" }]),
          text("one", [{ type: "bold" }]),
          text("b"),
        ),
      ],
    };
    expect(blockDocToMarkdown(doc)).toBe("a **bold one**b\n");
  });

  it("drops javascript: links but keeps their text", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [paragraph(text("bad", [{ type: "link", attrs: { href: "javascript:alert(1)" } }]))],
    };
    expect(blockDocToMarkdown(doc)).toBe("bad\n");
  });

  it("returns an empty string for an empty doc", () => {
    expect(blockDocToMarkdown({ type: "doc", content: [] })).toBe("");
  });
});

describe("pageToMarkdown", () => {
  it("adds the title as a top-level heading", () => {
    const doc: BlockDoc = { type: "doc", content: [paragraph(text("Body"))] };
    expect(pageToMarkdown("Launch plan", doc)).toBe("# Launch plan\n\nBody\n");
  });

  it("uses the default title when empty", () => {
    expect(pageToMarkdown("  ", { type: "doc", content: [] })).toBe(`# ${DEFAULT_PAGE_TITLE}\n`);
  });
});
