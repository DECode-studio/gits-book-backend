import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env';
import { AppError } from '../utils/appError';

export const COVER_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/covers');

if (!fs.existsSync(COVER_UPLOAD_DIR)) {
  fs.mkdirSync(COVER_UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(COVER_UPLOAD_DIR)) {
      fs.mkdirSync(COVER_UPLOAD_DIR, { recursive: true });
    }
    cb(null, COVER_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const safeExt = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

export const uploadCover = multer({
  storage,
  limits: {
    fileSize: env.UPLOAD_MAX_SIZE_MB * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(
        new AppError(
          'Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.',
          400,
          'INVALID_FILE_TYPE',
          [{ field: 'file', message: 'Only JPEG, PNG, WebP, and GIF images are allowed' }]
        )
      );
      return;
    }
    cb(null, true);
  },
});
