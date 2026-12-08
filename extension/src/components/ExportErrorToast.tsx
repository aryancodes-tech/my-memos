import { createPortal } from "react-dom";
import { len } from "@/lib/text";

/**
 * Inline, auto-dismissing export error rendered at the bottom of the viewport.
 * Portaled to `document.body` so it survives closing the menu that triggered the export.
 * @param message - Error text, or `null` to render nothing.
 */
export default function ExportErrorToast({ message }: { message: string | null }) {
  if (message === null || len(message) === 0) return null;
  return createPortal(
    <div className="ko-export-toast" role="alert">
      {message}
    </div>,
    document.body,
  );
}
