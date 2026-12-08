import JSZip from "jszip";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_FOLDER_TITLE, EXPORT_WORKSPACE_ARCHIVE_NAME } from "@/lib/constants";
import {
  ExportEmptyError,
  buildPageExportFile,
  buildPrintExportHtml,
  buildSubtreeExportFile,
  resolveExportScopeName,
  withLivePageState,
} from "@/lib/export/exportNotes";
import type { BlockDoc } from "@/storage/types";
import { page, paragraph, text } from "./fixtures";

const { readAttachmentBlob } = vi.hoisted(() => ({
  readAttachmentBlob: vi.fn<(path: string) => Promise<Blob>>(),
}));

vi.mock("@/lib/attachments/attachmentManager", () => ({ readAttachmentBlob }));

const imageDoc: BlockDoc = {
  type: "doc",
  content: [
    paragraph(text("See diagram")),
    { type: "image", attrs: { attachmentPath: "images/img_1.png", alt: "Diagram" } },
    {
      type: "voiceNote",
      attrs: { attachmentPath: "audio/voice_1.webm", title: "Memo", duration: 5 },
    },
  ],
};

const workspace = [
  page({ id: "work", title: "Work", kind: "directory", created_at: 1 }),
  page({ id: "q3", title: "Q3", kind: "directory", parent_id: "work", created_at: 2 }),
  page({ id: "plan", title: "Plan", parent_id: "q3", created_at: 3, doc: imageDoc }),
  page({ id: "empty", title: "Empty", kind: "directory", created_at: 4 }),
  page({
    id: "inbox",
    title: "Inbox",
    created_at: 5,
    doc: { type: "doc", content: [paragraph(text("Hello"))] },
  }),
];

async function unzip(blob: Blob): Promise<JSZip> {
  return JSZip.loadAsync(await blob.arrayBuffer());
}

async function blobText(blob: Blob): Promise<string> {
  return new TextDecoder().decode(await blob.arrayBuffer());
}

beforeEach(() => {
  readAttachmentBlob.mockReset();
  readAttachmentBlob.mockImplementation(async (path) => new Blob([`bytes:${path}`]));
});

describe("buildSubtreeExportFile", () => {
  it("zips the full workspace preserving folders, empty dirs, and attachments", async () => {
    const file = await buildSubtreeExportFile(workspace, null, "markdown");
    expect(file.fileName).toBe(`${EXPORT_WORKSPACE_ARCHIVE_NAME}.zip`);

    const zip = await unzip(file.blob);
    const names = Object.keys(zip.files).sort();
    expect(names).toEqual(
      [
        "Empty/",
        "Inbox.md",
        "Work/",
        "Work/Q3/",
        "Work/Q3/Plan.md",
        "attachments/",
        "attachments/img_1.png",
        "attachments/voice_1.webm",
      ].sort(),
    );

    const plan = await zip.file("Work/Q3/Plan.md")!.async("string");
    expect(plan).toContain("# Plan");
    expect(plan).toContain("![Diagram](../../attachments/img_1.png)");
    expect(plan).toContain("(../../attachments/voice_1.webm)");
  });

  it("scopes a folder export to its subtree and names the archive after it", async () => {
    const file = await buildSubtreeExportFile(workspace, "work", "html");
    expect(file.fileName).toBe("Work.zip");
    const zip = await unzip(file.blob);
    const html = await zip.file("Q3/Plan.html")!.async("string");
    expect(html).toContain('<img src="../attachments/img_1.png" alt="Diagram">');
    expect(zip.file("Inbox.html")).toBeNull();
  });

  it("skips unreadable attachments and renders placeholders instead", async () => {
    readAttachmentBlob.mockRejectedValue(new Error("missing"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const zip = await unzip((await buildSubtreeExportFile(workspace, "q3", "markdown")).blob);
    const plan = await zip.file("Plan.md")!.async("string");
    expect(plan).toContain("Image unavailable");
    expect(zip.file("attachments/img_1.png")).toBeNull();
    warn.mockRestore();
  });

  it("throws ExportEmptyError for empty scopes", async () => {
    await expect(buildSubtreeExportFile(workspace, "empty", "markdown")).rejects.toBeInstanceOf(
      ExportEmptyError,
    );
    await expect(buildSubtreeExportFile([], null, "html")).rejects.toBeInstanceOf(ExportEmptyError);
  });
});

describe("buildPageExportFile", () => {
  it("downloads a plain .md when the page has no images", async () => {
    const file = await buildPageExportFile(workspace[4]!, "markdown");
    expect(file.fileName).toBe("Inbox.md");
    expect(await blobText(file.blob)).toBe("# Inbox\n\nHello\n");
  });

  it("bundles Markdown with its images as a ZIP", async () => {
    const file = await buildPageExportFile(workspace[2]!, "markdown");
    expect(file.fileName).toBe("Plan.zip");
    const zip = await unzip(file.blob);
    expect(zip.file("Plan.md")).not.toBeNull();
    expect(zip.file("attachments/img_1.png")).not.toBeNull();
  });

  it("falls back to a plain .md when images cannot be read", async () => {
    readAttachmentBlob.mockRejectedValue(new Error("missing"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const file = await buildPageExportFile(workspace[2]!, "markdown");
    expect(file.fileName).toBe("Plan.md");
    warn.mockRestore();
  });

  it("inlines images as data URLs in single-page HTML", async () => {
    const file = await buildPageExportFile(workspace[2]!, "html");
    expect(file.fileName).toBe("Plan.html");
    const html = await blobText(file.blob);
    expect(html).toContain("<title>Plan</title>");
    expect(html).toMatch(/<img src="data:[^"]+" alt="Diagram">/);
  });
});

describe("buildPrintExportHtml", () => {
  it("renders folder headings with full paths and one article per page", async () => {
    const { html, title } = await buildPrintExportHtml(workspace, null);
    expect(title).toBe(EXPORT_WORKSPACE_ARCHIVE_NAME);
    expect(html).toContain('<h2 class="export-folder-heading">Work</h2>');
    expect(html).toContain('<h2 class="export-folder-heading">Work / Q3</h2>');
    expect(html.match(/<article class="export-page">/g)).toHaveLength(2);
    expect(html.indexOf("Work / Q3")).toBeLessThan(html.indexOf(">Plan</h1>"));
  });

  it("prints a single page scope", async () => {
    const { html, title } = await buildPrintExportHtml(workspace, "inbox");
    expect(title).toBe("Inbox");
    expect(html).not.toContain('export-folder-heading">');
    expect(html).toContain(">Inbox</h1><p>Hello</p>");
  });

  it("throws when there are no pages to print", async () => {
    await expect(buildPrintExportHtml(workspace, "empty")).rejects.toBeInstanceOf(ExportEmptyError);
  });
});

describe("helpers", () => {
  it("resolves scope names", () => {
    expect(resolveExportScopeName(workspace, null)).toBe(EXPORT_WORKSPACE_ARCHIVE_NAME);
    expect(resolveExportScopeName(workspace, "q3")).toBe("Q3");
    expect(resolveExportScopeName([page({ id: "d", title: "", kind: "directory" })], "d")).toBe(
      DEFAULT_FOLDER_TITLE,
    );
  });

  it("overlays live editor state onto one page", () => {
    const liveDoc: BlockDoc = { type: "doc", content: [paragraph(text("unsaved"))] };
    const next = withLivePageState(workspace, "inbox", { doc: liveDoc, title: "Inbox 2" });
    expect(next.find((p) => p.id === "inbox")).toMatchObject({ doc: liveDoc, title: "Inbox 2" });
    expect(next.find((p) => p.id === "plan")).toBe(workspace[2]);
  });
});
