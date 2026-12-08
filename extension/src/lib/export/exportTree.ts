import { DEFAULT_FOLDER_TITLE, DEFAULT_PAGE_TITLE, WORKSPACE_SECTION } from "@/lib/constants";
import {
  createUniqueNameAllocator,
  joinExportPath,
  sanitizePathSegment,
} from "@/lib/export/fileName";
import { len } from "@/lib/text";
import { compareWorkspaceItems, normalizeWorkspaceSection } from "@/lib/workspaceTree";
import type { Page, PageKind } from "@/storage/types";

/** One page or folder in an export, in sidebar (pre-order) tree order. */
export interface ExportTreeEntry {
  /** `"directory"` entries become folders; `"page"` entries become files. */
  kind: PageKind;
  /**
   * Path relative to the export root, using `/`. Pages omit the file extension
   * (callers append `.md` / `.html`); directories are the folder path itself.
   */
  relativePath: string;
  /** Source page or folder. */
  page: Page;
  /** Nesting depth below the export root (0 = direct child). */
  depth: number;
}

/** Returns true when a page belongs to the visible workspace tree. */
function isExportableWorkspaceItem(page: Page): boolean {
  return !page.archived && normalizeWorkspaceSection(page.section) === WORKSPACE_SECTION;
}

/** Normalized parent id: `null` for the workspace root (stored as `null` or `""`). */
function parentIdOf(page: Page): string | null {
  return len(page.parent_id ?? "") > 0 ? page.parent_id : null;
}

/** Fallback path segment for an untitled page or folder. */
function fallbackTitleFor(kind: PageKind): string {
  return kind === "directory" ? DEFAULT_FOLDER_TITLE : DEFAULT_PAGE_TITLE;
}

/**
 * Builds the ordered list of folders and pages to export.
 *
 * - `rootId === null` exports the whole workspace; paths start at the workspace root.
 * - A folder id exports that folder's descendants; paths are relative to the folder.
 * - A page id exports just that page.
 *
 * Archived items (and everything under an archived folder) are skipped, as are
 * items outside the Pages workspace. Folder and page names are de-duplicated per
 * directory (`Note`, `Note-2`); folders and files use separate namespaces because
 * files always carry an extension.
 * @param pages - All pages from the store.
 * @param rootId - Export scope root (`null` = full workspace).
 */
export function buildExportTree(pages: Page[], rootId: string | null): ExportTreeEntry[] {
  const childrenByParent = new Map<string | null, Page[]>();
  for (const page of pages) {
    if (!isExportableWorkspaceItem(page)) continue;
    const parentId = parentIdOf(page);
    const siblings = childrenByParent.get(parentId) ?? [];
    siblings.push(page);
    childrenByParent.set(parentId, siblings);
  }

  if (rootId !== null) {
    const root = pages.find((page) => page.id === rootId);
    if (!root || !isExportableWorkspaceItem(root)) {
      return [];
    }
    if (root.kind === "page") {
      return [
        {
          kind: "page",
          relativePath: sanitizePathSegment(root.title, DEFAULT_PAGE_TITLE),
          page: root,
          depth: 0,
        },
      ];
    }
  }

  const entries: ExportTreeEntry[] = [];
  const visited = new Set<string>();
  if (rootId !== null) visited.add(rootId);

  const walk = (parentId: string | null, parentPath: string, depth: number) => {
    const children = [...(childrenByParent.get(parentId) ?? [])].sort(compareWorkspaceItems);
    const directoryNames = createUniqueNameAllocator();
    const fileNames = createUniqueNameAllocator();

    for (const child of children) {
      if (visited.has(child.id)) continue;
      visited.add(child.id);

      const segment = sanitizePathSegment(child.title, fallbackTitleFor(child.kind));
      const names = child.kind === "directory" ? directoryNames : fileNames;
      const relativePath = joinExportPath(parentPath, names.allocate(segment));
      entries.push({ kind: child.kind, relativePath, page: child, depth });

      if (child.kind === "directory") {
        walk(child.id, relativePath, depth + 1);
      }
    }
  };

  walk(rootId, "", 0);
  return entries;
}

/** Returns only the page (document) entries from an export tree. */
export function selectExportPageEntries(entries: ExportTreeEntry[]): ExportTreeEntry[] {
  return entries.filter((entry) => entry.kind === "page");
}
