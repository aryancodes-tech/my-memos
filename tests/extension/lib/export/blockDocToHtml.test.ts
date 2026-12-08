import { describe, expect, it } from "vitest";
import { EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL, IMAGE_UNAVAILABLE_MESSAGE } from "@/lib/constants";
import { blockDocToHtml, escapeHtml } from "@/lib/export/blockDocToHtml";
import { buildExportHtmlDocument, pageToHtmlSection } from "@/lib/export/exportDocument";
import type { BlockDoc } from "@/storage/types";
import { KITCHEN_SINK_DOC, paragraph, text } from "./fixtures";

const resolver = (path: string) => `data:test/${path}`;

describe("blockDocToHtml", () => {
  const html = blockDocToHtml(KITCHEN_SINK_DOC, { resolveAttachmentUrl: resolver });

  it("emits semantic heading and inline tags", () => {
    expect(html).toContain("<h2>Overview</h2>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<code>code</code>");
    expect(html).toContain('<a href="https://example.com" rel="noopener noreferrer">link</a>');
  });

  it("emits nested lists, ordered start, and task checkboxes", () => {
    expect(html).toContain("<ul><li><p>One</p><ul><li><p>Nested</p></li></ul></li>");
    expect(html).toContain('<ol start="3">');
    expect(html).toContain('<ul class="task-list">');
    expect(html).toContain('<input type="checkbox" disabled checked> <p>Done</p>');
    expect(html).toContain('<input type="checkbox" disabled> <p>Todo</p>');
  });

  it("emits blockquote, code, rule, and table markup", () => {
    expect(html).toContain("<blockquote><p>Quoted</p></blockquote>");
    expect(html).toContain('<pre><code class="language-ts">const a = 1;</code></pre>');
    expect(html).toContain("<hr>");
    expect(html).toContain("<tr><th><p>Name</p></th><th><p>Value</p></th></tr>");
    expect(html).toContain("<td><p>a|b</p></td>");
  });

  it("renders images as figures and voice notes as placeholders", () => {
    expect(html).toContain(
      '<figure class="export-image align-center"><img src="data:test/images/img_1.png" alt="Diagram"><figcaption>Architecture</figcaption></figure>',
    );
    expect(html).toContain(
      `<p class="export-voice-note"><a href="data:test/audio/voice_1.webm">${EXPORT_VOICE_NOTE_PLACEHOLDER_LABEL}: Standup (01:05)</a></p>`,
    );
    expect(html).not.toContain("Live");
  });

  it("notes unavailable images", () => {
    expect(blockDocToHtml(KITCHEN_SINK_DOC)).toContain(IMAGE_UNAVAILABLE_MESSAGE);
  });

  it("escapes text and drops unsafe links", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [
        paragraph(text("<script>x</script>")),
        paragraph(text("bad", [{ type: "link", attrs: { href: "javascript:alert(1)" } }])),
      ],
    };
    expect(blockDocToHtml(doc)).toBe("<p>&lt;script&gt;x&lt;/script&gt;</p><p>bad</p>");
  });

  it("keeps safe colors and alignment, ignores unsafe CSS", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          attrs: { textAlign: "center" },
          content: [
            text("red", [{ type: "textStyle", attrs: { color: "#c0392b" } }]),
            text("hl", [{ type: "highlight", attrs: { color: "#fff3b0" } }]),
            text("evil", [{ type: "textStyle", attrs: { color: "red; background:url(x)" } }]),
          ],
        },
      ],
    };
    expect(blockDocToHtml(doc)).toBe(
      '<p style="text-align: center"><span style="color: #c0392b">red</span><mark style="background-color: #fff3b0">hl</mark>evil</p>',
    );
  });
});

describe("escapeHtml", () => {
  it("escapes the five HTML-sensitive characters", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;",
    );
  });
});

describe("buildExportHtmlDocument", () => {
  it("wraps sections in a standalone document with title and styles", () => {
    const doc: BlockDoc = { type: "doc", content: [paragraph(text("Body"))] };
    const html = buildExportHtmlDocument("Plan <1>", [
      { kind: "directory", title: "Work / Q3" },
      pageToHtmlSection("Plan <1>", doc),
    ]);
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("<title>Plan &lt;1&gt;</title>");
    expect(html).toContain("<style>");
    expect(html).toContain('<h2 class="export-folder-heading">Work / Q3</h2>');
    expect(html).toContain(
      '<article class="export-page"><h1 class="export-page-title">Plan &lt;1&gt;</h1><p>Body</p></article>',
    );
  });
});
