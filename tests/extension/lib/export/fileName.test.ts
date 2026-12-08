import { describe, expect, it } from "vitest";
import {
  DEFAULT_FOLDER_TITLE,
  DEFAULT_PAGE_TITLE,
  EXPORT_FILE_NAME_MAX_LENGTH,
} from "@/lib/constants";
import {
  buildExportFileName,
  createUniqueNameAllocator,
  joinExportPath,
  relativePathToRoot,
  sanitizePathSegment,
} from "@/lib/export/fileName";

describe("sanitizePathSegment", () => {
  it("keeps ordinary titles intact", () => {
    expect(sanitizePathSegment("Launch plan")).toBe("Launch plan");
  });

  it("replaces path separators and reserved characters", () => {
    expect(sanitizePathSegment('a/b\\c:d*e?f"g<h>i|j')).toBe("a-b-c-d-e-f-g-h-i-j");
  });

  it("collapses whitespace and repeated dashes, trims dots and dashes", () => {
    expect(sanitizePathSegment("  ..My   //  Note..  ")).toBe("My - Note");
    expect(sanitizePathSegment("--draft--")).toBe("draft");
  });

  it("strips control characters", () => {
    expect(sanitizePathSegment("Line\u0000one\ttwo")).toBe("Line-one two");
  });

  it("falls back to the default page title for empty or unsafe-only titles", () => {
    expect(sanitizePathSegment("")).toBe(DEFAULT_PAGE_TITLE);
    expect(sanitizePathSegment("   ")).toBe(DEFAULT_PAGE_TITLE);
    expect(sanitizePathSegment("///")).toBe(DEFAULT_PAGE_TITLE);
    expect(sanitizePathSegment("...")).toBe(DEFAULT_PAGE_TITLE);
  });

  it("uses a custom fallback when provided", () => {
    expect(sanitizePathSegment("", DEFAULT_FOLDER_TITLE)).toBe(DEFAULT_FOLDER_TITLE);
    expect(sanitizePathSegment("", "")).toBe(DEFAULT_PAGE_TITLE);
  });

  it("guards Windows reserved device names", () => {
    expect(sanitizePathSegment("CON")).toBe("CON-");
    expect(sanitizePathSegment("lpt1")).toBe("lpt1-");
    expect(sanitizePathSegment("Console")).toBe("Console");
  });

  it("truncates long titles", () => {
    const result = sanitizePathSegment("a".repeat(EXPORT_FILE_NAME_MAX_LENGTH + 50));
    expect(result.length).toBe(EXPORT_FILE_NAME_MAX_LENGTH);
  });
});

describe("buildExportFileName", () => {
  it("appends the extension to the sanitized title", () => {
    expect(buildExportFileName("Plan: Q3", ".md")).toBe("Plan- Q3.md");
    expect(buildExportFileName("", ".html")).toBe(`${DEFAULT_PAGE_TITLE}.html`);
  });
});

describe("createUniqueNameAllocator", () => {
  it("suffixes collisions starting at -2", () => {
    const names = createUniqueNameAllocator();
    expect(names.allocate("Note")).toBe("Note");
    expect(names.allocate("Note")).toBe("Note-2");
    expect(names.allocate("Note")).toBe("Note-3");
  });

  it("treats names case-insensitively", () => {
    const names = createUniqueNameAllocator();
    expect(names.allocate("Note")).toBe("Note");
    expect(names.allocate("note")).toBe("note-2");
  });

  it("keeps the extension after the suffix", () => {
    const names = createUniqueNameAllocator();
    expect(names.allocate("Plan", ".md")).toBe("Plan.md");
    expect(names.allocate("Plan", ".md")).toBe("Plan-2.md");
  });

  it("does not collide with an existing literal suffix", () => {
    const names = createUniqueNameAllocator();
    expect(names.allocate("Note-2")).toBe("Note-2");
    expect(names.allocate("Note")).toBe("Note");
    expect(names.allocate("Note")).toBe("Note-3");
  });
});

describe("joinExportPath / relativePathToRoot", () => {
  it("joins non-empty segments", () => {
    expect(joinExportPath("", "Work", "Plan.md")).toBe("Work/Plan.md");
    expect(joinExportPath("Plan.md")).toBe("Plan.md");
  });

  it("computes the ../ prefix back to the export root", () => {
    expect(relativePathToRoot("Plan.md")).toBe("");
    expect(relativePathToRoot("Work/Plan.md")).toBe("../");
    expect(relativePathToRoot("Work/Q3/Plan.md")).toBe("../../");
  });
});
