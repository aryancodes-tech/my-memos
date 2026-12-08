import { describe, expect, it } from "vitest";
import { DEFAULT_FOLDER_TITLE, DEFAULT_PAGE_TITLE } from "@/lib/constants";
import { buildExportTree, selectExportPageEntries } from "@/lib/export/exportTree";
import type { Page } from "@/storage/types";

function page(overrides: Partial<Page> & Pick<Page, "id">): Page {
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

function paths(pages: Page[], rootId: string | null): string[] {
  return buildExportTree(pages, rootId).map((entry) => `${entry.kind}:${entry.relativePath}`);
}

describe("buildExportTree", () => {
  const workspace = [
    page({ id: "loose", title: "Inbox", created_at: 5 }),
    page({ id: "work", title: "Work", kind: "directory", created_at: 1 }),
    page({ id: "plan", title: "Launch plan", parent_id: "work", created_at: 2 }),
    page({ id: "q3", title: "Q3", kind: "directory", parent_id: "work", created_at: 3 }),
    page({ id: "okrs", title: "OKRs", parent_id: "q3", created_at: 4 }),
    page({ id: "personal", title: "Personal", kind: "directory", created_at: 2 }),
  ];

  it("exports the full workspace in sidebar order (folders first, then created_at)", () => {
    expect(paths(workspace, null)).toEqual([
      "directory:Work",
      "directory:Work/Q3",
      "page:Work/Q3/OKRs",
      "page:Work/Launch plan",
      "directory:Personal",
      "page:Inbox",
    ]);
  });

  it("tracks depth relative to the export root", () => {
    const depths = buildExportTree(workspace, null).map((entry) => entry.depth);
    expect(depths).toEqual([0, 1, 2, 1, 0, 0]);
  });

  it("scopes paths to a folder when a folder id is given", () => {
    expect(paths(workspace, "work")).toEqual(["directory:Q3", "page:Q3/OKRs", "page:Launch plan"]);
  });

  it("keeps empty folders so the ZIP can create them", () => {
    expect(paths(workspace, null)).toContain("directory:Personal");
    expect(paths(workspace, "personal")).toEqual([]);
  });

  it("returns a single entry when the root is a page", () => {
    expect(paths(workspace, "plan")).toEqual(["page:Launch plan"]);
  });

  it("returns nothing for unknown or archived roots", () => {
    expect(paths(workspace, "missing")).toEqual([]);
    expect(paths([page({ id: "gone", archived: true })], "gone")).toEqual([]);
  });

  it("skips archived pages and the whole subtree of archived folders", () => {
    const pages = [
      page({ id: "a", title: "Archived page", archived: true }),
      page({ id: "f", title: "Old", kind: "directory", archived: true }),
      page({ id: "child", title: "Child", parent_id: "f" }),
      page({ id: "keep", title: "Keep" }),
    ];
    expect(paths(pages, null)).toEqual(["page:Keep"]);
  });

  it("skips items outside the Pages workspace and orphans", () => {
    const pages = [
      page({ id: "other", title: "Other", section: "Custom Bucket" }),
      page({ id: "orphan", title: "Orphan", parent_id: "missing" }),
      page({ id: "legacy", title: "Legacy", section: "Projects" }),
    ];
    expect(paths(pages, null)).toEqual(["page:Legacy"]);
  });

  it("treats empty-string parent ids as the workspace root", () => {
    const pages = [page({ id: "root", title: "Root", parent_id: "" })];
    expect(paths(pages, null)).toEqual(["page:Root"]);
  });

  it("deduplicates sibling names per directory without mixing folders and files", () => {
    const pages = [
      page({ id: "d1", title: "Notes", kind: "directory", created_at: 1 }),
      page({ id: "d2", title: "notes", kind: "directory", created_at: 2 }),
      page({ id: "p1", title: "Notes", created_at: 3 }),
      page({ id: "p2", title: "Notes", created_at: 4 }),
      page({ id: "n1", title: "Notes", parent_id: "d1", created_at: 5 }),
    ];
    expect(paths(pages, null)).toEqual([
      "directory:Notes",
      "page:Notes/Notes",
      "directory:notes-2",
      "page:Notes",
      "page:Notes-2",
    ]);
  });

  it("uses default titles for untitled pages and folders", () => {
    const pages = [
      page({ id: "d", title: "", kind: "directory", created_at: 1 }),
      page({ id: "p", title: "  ", created_at: 2 }),
    ];
    expect(paths(pages, null)).toEqual([
      `directory:${DEFAULT_FOLDER_TITLE}`,
      `page:${DEFAULT_PAGE_TITLE}`,
    ]);
  });

  it("sanitizes titles into safe path segments", () => {
    const pages = [page({ id: "p", title: "Q3/Q4: plan?" })];
    expect(paths(pages, null)).toEqual(["page:Q3-Q4- plan"]);
  });

  it("survives parent cycles without looping", () => {
    const pages = [
      page({ id: "x", title: "X", kind: "directory", parent_id: "y" }),
      page({ id: "y", title: "Y", kind: "directory", parent_id: "x" }),
    ];
    expect(paths(pages, null)).toEqual([]);
    expect(paths(pages, "x")).toEqual(["directory:Y"]);
  });
});

describe("selectExportPageEntries", () => {
  it("filters out directory entries", () => {
    const pages = [
      page({ id: "d", title: "Dir", kind: "directory" }),
      page({ id: "p", title: "Doc", parent_id: "d" }),
    ];
    const entries = selectExportPageEntries(buildExportTree(pages, null));
    expect(entries.map((entry) => entry.page.id)).toEqual(["p"]);
  });
});
