import { describe, expect, it } from "vitest";
import { EXPORT_ATTACHMENTS_DIR } from "@/lib/constants";
import {
  buildAttachmentArchivePaths,
  collectExportAttachments,
  createArchiveAttachmentResolver,
} from "@/lib/export/attachmentExport";
import type { BlockDoc } from "@/storage/types";
import { KITCHEN_SINK_DOC } from "./fixtures";

describe("collectExportAttachments", () => {
  it("collects images and saved voice notes once each, in document order", () => {
    const duplicate: BlockDoc = {
      type: "doc",
      content: [{ type: "image", attrs: { attachmentPath: "images/img_1.png" } }],
    };
    expect(collectExportAttachments([KITCHEN_SINK_DOC, duplicate])).toEqual([
      { path: "images/img_1.png", kind: "image" },
      { path: "audio/voice_1.webm", kind: "audio" },
    ]);
  });

  it("ignores recordings and nodes without attachment paths", () => {
    const doc: BlockDoc = {
      type: "doc",
      content: [
        { type: "voiceNote", attrs: { status: "recording", attachmentPath: "audio/live.webm" } },
        { type: "image", attrs: { src: "data:image/png;base64,AAA" } },
      ],
    };
    expect(collectExportAttachments([doc])).toEqual([]);
  });
});

describe("buildAttachmentArchivePaths", () => {
  it("places files under attachments/ and de-duplicates file names", () => {
    const paths = buildAttachmentArchivePaths([
      { path: "images/shot.png", kind: "image" },
      { path: "legacy/shot.png", kind: "image" },
      { path: "audio/voice_1.webm", kind: "audio" },
    ]);
    expect(paths.get("images/shot.png")).toBe(`${EXPORT_ATTACHMENTS_DIR}/shot.png`);
    expect(paths.get("legacy/shot.png")).toBe(`${EXPORT_ATTACHMENTS_DIR}/shot-2.png`);
    expect(paths.get("audio/voice_1.webm")).toBe(`${EXPORT_ATTACHMENTS_DIR}/voice_1.webm`);
  });
});

describe("createArchiveAttachmentResolver", () => {
  const archivePaths = new Map([["images/a.png", "attachments/a.png"]]);

  it("links relative to the exported file's folder", () => {
    const available = new Set(["images/a.png"]);
    expect(
      createArchiveAttachmentResolver("Plan.md", archivePaths, available)("images/a.png"),
    ).toBe("attachments/a.png");
    expect(
      createArchiveAttachmentResolver("Work/Q3/Plan.md", archivePaths, available)("images/a.png"),
    ).toBe("../../attachments/a.png");
  });

  it("returns null for unknown or unreadable attachments", () => {
    const resolve = createArchiveAttachmentResolver("Plan.md", archivePaths, new Set());
    expect(resolve("images/a.png")).toBeNull();
    expect(resolve("images/missing.png")).toBeNull();
  });
});
