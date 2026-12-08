import { useCallback, useEffect, useRef, useState } from "react";
import { EXPORT_ERROR_DISMISS_MS, EXPORT_FAILED_MESSAGE } from "@/lib/constants";
import { sanitizeBlockDocForPersistence } from "@/lib/attachments/sanitizeBlockDoc";
import {
  ExportEmptyError,
  exportPage,
  exportSubtree,
  withLivePageState,
} from "@/lib/export/exportNotes";
import { PrintUnavailableError } from "@/lib/export/printPdf";
import type { ExportFormat } from "@/lib/export/types";
import type { BlockDoc, Page } from "@/storage/types";
import { useStore } from "@/store/useStore";

/** What to export: one page, a folder subtree, or the whole Pages workspace. */
export type ExportTarget =
  | {
      kind: "page";
      /** Page to export. */
      pageId: string;
      /** Unsaved title from the page header input, if it differs from the store. */
      liveTitle?: string;
    }
  | {
      kind: "folder";
      /** Folder whose descendants are exported. */
      folderId: string;
    }
  | { kind: "workspace" };

/** Returns store pages with the open page's live editor doc applied (unsaved debounce window). */
function readPagesWithLiveEditor(): Page[] {
  const { pages, view, pageEditor } = useStore.getState();
  if (view.kind !== "page" || !pageEditor || pageEditor.isDestroyed) return pages;
  const liveDoc = sanitizeBlockDocForPersistence(pageEditor.getJSON() as BlockDoc);
  return withLivePageState(pages, view.id, { doc: liveDoc });
}

/** Maps an export failure to the inline message shown to the user. */
function exportErrorMessage(err: unknown): string {
  if (err instanceof ExportEmptyError || err instanceof PrintUnavailableError) {
    return err.message;
  }
  return EXPORT_FAILED_MESSAGE;
}

/**
 * Runs page / folder / workspace exports with busy + inline error state.
 * Errors auto-dismiss after `EXPORT_ERROR_DISMISS_MS`.
 */
export function useNoteExport() {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    if (error === null) return;
    const timer = window.setTimeout(() => setError(null), EXPORT_ERROR_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [error]);

  const runExport = useCallback(async (target: ExportTarget, format: ExportFormat) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setExporting(true);
    setError(null);
    try {
      let pages = readPagesWithLiveEditor();
      if (target.kind === "page") {
        if (target.liveTitle !== undefined) {
          pages = withLivePageState(pages, target.pageId, { title: target.liveTitle });
        }
        const page = pages.find((candidate) => candidate.id === target.pageId);
        if (!page) throw new ExportEmptyError();
        await exportPage(pages, page, format);
      } else {
        await exportSubtree(pages, target.kind === "folder" ? target.folderId : null, format);
      }
    } catch (err) {
      console.warn("[MyMemos] Export failed:", err);
      setError(exportErrorMessage(err));
    } finally {
      busyRef.current = false;
      setExporting(false);
    }
  }, []);

  return { exporting, error, runExport, clearError: () => setError(null) };
}
