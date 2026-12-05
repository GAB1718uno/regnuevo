import path from "path";
import type { UploadedFile } from "express-fileupload";

const allowedTypes: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

export const validarExtensionCorte = (
  file: UploadedFile | UploadedFile[] | undefined
): file is UploadedFile => {
  if (!file || Array.isArray(file)) return false;

  const extension = path.extname(file.name).toLowerCase();
  return allowedTypes[extension] === file.mimetype;
};