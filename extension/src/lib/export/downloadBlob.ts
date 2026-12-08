import { EXPORT_DOWNLOAD_REVOKE_DELAY_MS } from "@/lib/constants";

/**
 * Triggers a browser download for a blob via a temporary `<a download>` link.
 * The object URL is revoked shortly after the click so the download can start.
 * @param blob - File contents.
 * @param fileName - Suggested download filename.
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), EXPORT_DOWNLOAD_REVOKE_DELAY_MS);
}
