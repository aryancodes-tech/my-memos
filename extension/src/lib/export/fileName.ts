import {
  DEFAULT_PAGE_TITLE,
  EXPORT_FILE_NAME_MAX_LENGTH,
  EXPORT_NAME_COLLISION_SEPARATOR,
  EXPORT_NAME_COLLISION_START,
} from "@/lib/constants";
import { len } from "@/lib/text";

/** Characters that are invalid in file names on at least one major OS, plus ASCII control chars. */
// eslint-disable-next-line no-control-regex
const UNSAFE_PATH_CHARS = /[/\\:*?"<>|\u0000-\u001f\u007f]/g;

/** Windows device names that cannot be used as a file stem, regardless of extension. */
const RESERVED_WINDOWS_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/**
 * Converts a page or folder title into a single safe path segment.
 * Unsafe characters become `-`, whitespace collapses, and leading/trailing dots,
 * dashes, and spaces are trimmed.
 * @param title - Raw user title (may be empty).
 * @param fallback - Segment used when the title sanitizes to nothing.
 */
export function sanitizePathSegment(title: string, fallback: string = DEFAULT_PAGE_TITLE): string {
  let segment = title
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .replace(UNSAFE_PATH_CHARS, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^[\s.-]+|[\s.-]+$/g, "");

  if (len(segment) > EXPORT_FILE_NAME_MAX_LENGTH) {
    segment = segment.slice(0, EXPORT_FILE_NAME_MAX_LENGTH).replace(/[\s.-]+$/g, "");
  }

  if (len(segment) === 0) {
    return fallback === DEFAULT_PAGE_TITLE ? DEFAULT_PAGE_TITLE : sanitizePathSegment(fallback);
  }

  if (RESERVED_WINDOWS_NAMES.test(segment)) {
    return `${segment}${EXPORT_NAME_COLLISION_SEPARATOR}`;
  }

  return segment;
}

/**
 * Builds a download filename from a title and extension (e.g. `Launch plan.md`).
 * @param title - Raw user title.
 * @param extension - Extension including the dot.
 * @param fallback - Segment used when the title is empty after sanitizing.
 */
export function buildExportFileName(
  title: string,
  extension: string,
  fallback: string = DEFAULT_PAGE_TITLE,
): string {
  return `${sanitizePathSegment(title, fallback)}${extension}`;
}

/** Allocates unique names within one directory, case-insensitively. */
export interface UniqueNameAllocator {
  /**
   * Returns `stem + extension`, or `stem-N + extension` when that name is already taken.
   * @param stem - Sanitized name without extension.
   * @param extension - Optional extension including the dot.
   */
  allocate(stem: string, extension?: string): string;
}

/**
 * Creates a per-directory allocator that suffixes collisions as `Note`, `Note-2`, `Note-3`.
 * Comparison is case-insensitive so exports stay valid on macOS/Windows file systems.
 */
export function createUniqueNameAllocator(): UniqueNameAllocator {
  const used = new Set<string>();
  return {
    allocate(stem: string, extension = "") {
      let candidate = `${stem}${extension}`;
      let counter = EXPORT_NAME_COLLISION_START;
      while (used.has(candidate.toLowerCase())) {
        candidate = `${stem}${EXPORT_NAME_COLLISION_SEPARATOR}${counter}${extension}`;
        counter += 1;
      }
      used.add(candidate.toLowerCase());
      return candidate;
    },
  };
}

/** Joins non-empty path segments with `/`. */
export function joinExportPath(...segments: string[]): string {
  return segments.filter((segment) => len(segment) > 0).join("/");
}

/**
 * Returns the `../` prefix that walks from a file's directory back to the export root.
 * @param fileRelativePath - File path relative to the export root, e.g. `Work/Plan.md`.
 */
export function relativePathToRoot(fileRelativePath: string): string {
  const depth = fileRelativePath.split("/").filter((segment) => len(segment) > 0).length - 1;
  return depth > 0 ? "../".repeat(depth) : "";
}
