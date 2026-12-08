import { FileCode, FileText, Printer } from "lucide-react";
import type { ReactNode } from "react";
import {
  EXPORT_FORMAT_HTML_LABEL,
  EXPORT_FORMAT_MARKDOWN_LABEL,
  EXPORT_FORMAT_PDF_LABEL,
  EXPORT_IN_PROGRESS_LABEL,
} from "@/lib/constants";
import { EXPORT_FORMATS, type ExportFormat } from "@/lib/export/types";

/** Label and icon for each export format menu item. */
const FORMAT_ITEMS: Record<ExportFormat, { label: string; icon: ReactNode }> = {
  markdown: {
    label: EXPORT_FORMAT_MARKDOWN_LABEL,
    icon: <FileText size={14} strokeWidth={1.75} />,
  },
  html: { label: EXPORT_FORMAT_HTML_LABEL, icon: <FileCode size={14} strokeWidth={1.75} /> },
  pdf: { label: EXPORT_FORMAT_PDF_LABEL, icon: <Printer size={14} strokeWidth={1.75} /> },
};

/**
 * Format picker rendered inside an existing `ko-sidebar-menu` popover.
 * @param heading - Scope label shown above the formats (e.g. "Export folder").
 * @param busy - Disables the items while an export is running.
 * @param onSelect - Called with the chosen format.
 */
export default function ExportFormatMenu({
  heading,
  busy = false,
  onSelect,
}: {
  heading: string;
  busy?: boolean;
  onSelect: (format: ExportFormat) => void;
}) {
  return (
    <div role="menu" aria-label={heading}>
      <div className="ko-export-menu-heading">{busy ? EXPORT_IN_PROGRESS_LABEL : heading}</div>
      {EXPORT_FORMATS.map((format) => (
        <button
          key={format}
          type="button"
          role="menuitem"
          className="ko-sidebar-menu-item"
          disabled={busy}
          onClick={() => onSelect(format)}
        >
          {FORMAT_ITEMS[format].icon}
          <span className="ko-sidebar-menu-item-label">{FORMAT_ITEMS[format].label}</span>
        </button>
      ))}
    </div>
  );
}
