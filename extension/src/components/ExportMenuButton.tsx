import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ExportErrorToast from "@/components/ExportErrorToast";
import ExportFormatMenu from "@/components/ExportFormatMenu";
import { useNoteExport, type ExportTarget } from "@/lib/useNoteExport";

/**
 * Download icon button that opens an export format menu for a page, folder, or workspace.
 * @param target - What to export (resolved lazily so live editor state is included).
 * @param label - Tooltip / aria label and menu heading.
 * @param iconSize - Lucide icon size in pixels.
 * @param buttonClassName - Extra classes for the trigger button.
 * @param onOpenChange - Notified when the menu opens or closes.
 * @param tourTarget - `data-tour-target` value when this button is a coachmark anchor.
 * @param highlighted - Pulses the button for the one-time export notice.
 */
export default function ExportMenuButton({
  target,
  label,
  iconSize = 16,
  buttonClassName = "",
  onOpenChange,
  tourTarget,
  highlighted = false,
}: {
  target: () => ExportTarget;
  label: string;
  iconSize?: number;
  buttonClassName?: string;
  onOpenChange?: (open: boolean) => void;
  tourTarget?: string;
  highlighted?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { exporting, error, runExport } = useNoteExport();

  useEffect(() => {
    onOpenChange?.(open);
  }, [onOpenChange, open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className={`ko-icon-btn ${buttonClassName}${highlighted ? " is-export-notice" : ""}`}
        data-tour-target={tourTarget}
        title={label}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={exporting}
        onClick={() => setOpen((value) => !value)}
      >
        <Download size={iconSize} strokeWidth={1.75} />
      </button>
      {open && (
        <div className="ko-sidebar-menu">
          <ExportFormatMenu
            heading={label}
            busy={exporting}
            onSelect={(format) => {
              setOpen(false);
              void runExport(target(), format);
            }}
          />
        </div>
      )}
      <ExportErrorToast message={error} />
    </div>
  );
}
