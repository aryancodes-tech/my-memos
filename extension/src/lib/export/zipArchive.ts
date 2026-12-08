import JSZip from "jszip";
import { EXPORT_MIME_TYPES } from "@/lib/constants";
import { len } from "@/lib/text";

/** A file to place in an export ZIP. */
export interface ZipFileEntry {
  /** Path inside the archive using `/` separators, e.g. `Work/Plan.md`. */
  path: string;
  /** File contents. */
  data: string | Blob;
}

/**
 * Builds a ZIP archive from files and (possibly empty) directories.
 * @param files - Files to add.
 * @param directories - Directory paths to create even when they contain no files.
 */
export async function buildZipBlob(
  files: ZipFileEntry[],
  directories: string[] = [],
): Promise<Blob> {
  const zip = new JSZip();
  for (const directory of directories) {
    if (len(directory) > 0) zip.folder(directory);
  }
  for (const file of files) {
    zip.file(file.path, file.data);
  }
  return zip.generateAsync({
    type: "blob",
    mimeType: EXPORT_MIME_TYPES.zip,
    compression: "DEFLATE",
  });
}
