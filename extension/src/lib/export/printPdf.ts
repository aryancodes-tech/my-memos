import {
  EXPORT_PRINT_CLEANUP_FALLBACK_MS,
  EXPORT_PRINT_IMAGE_LOAD_TIMEOUT_MS,
  EXPORT_PRINT_UNAVAILABLE_MESSAGE,
} from "@/lib/constants";

/** Thrown when the browser cannot create or print the hidden print frame. */
export class PrintUnavailableError extends Error {
  constructor() {
    super(EXPORT_PRINT_UNAVAILABLE_MESSAGE);
    this.name = "PrintUnavailableError";
  }
}

/** Resolves once every image in the document has loaded or failed, or the timeout elapses. */
function waitForImages(doc: Document): Promise<void> {
  const pending = [...doc.images].filter((image) => !image.complete);
  if (pending.length === 0) return Promise.resolve();
  const loaded = Promise.all(
    pending.map(
      (image) =>
        new Promise<void>((resolve) => {
          image.addEventListener("load", () => resolve(), { once: true });
          image.addEventListener("error", () => resolve(), { once: true });
        }),
    ),
  ).then(() => undefined);
  const timeout = new Promise<void>((resolve) =>
    window.setTimeout(resolve, EXPORT_PRINT_IMAGE_LOAD_TIMEOUT_MS),
  );
  return Promise.race([loaded, timeout]);
}

/**
 * Prints a standalone HTML document from a hidden iframe so the user can choose
 * "Save as PDF" in the browser print dialog. The top-level document title is swapped
 * to `suggestedName` while the dialog is open, since browsers use it as the default
 * PDF filename.
 * @param html - Complete HTML document (see `buildExportHtmlDocument`).
 * @param suggestedName - Default PDF filename without extension.
 */
export async function printHtmlDocument(html: string, suggestedName: string): Promise<void> {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  Object.assign(frame.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
    visibility: "hidden",
  });

  const loaded = new Promise<void>((resolve) => {
    frame.addEventListener("load", () => resolve(), { once: true });
  });
  frame.srcdoc = html;
  document.body.appendChild(frame);
  await loaded;

  const frameWindow = frame.contentWindow;
  const frameDocument = frame.contentDocument;
  if (!frameWindow || !frameDocument) {
    frame.remove();
    throw new PrintUnavailableError();
  }

  await waitForImages(frameDocument);

  const previousTitle = document.title;
  let cleaned = false;
  let fallbackTimer = 0;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.clearTimeout(fallbackTimer);
    document.title = previousTitle;
    frame.remove();
  };
  fallbackTimer = window.setTimeout(cleanup, EXPORT_PRINT_CLEANUP_FALLBACK_MS);
  frameWindow.addEventListener("afterprint", cleanup, { once: true });

  document.title = suggestedName;
  try {
    frameWindow.focus();
    frameWindow.print();
  } catch {
    cleanup();
    throw new PrintUnavailableError();
  }
}
