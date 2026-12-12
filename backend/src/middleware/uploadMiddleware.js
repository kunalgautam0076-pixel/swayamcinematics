import multer from 'multer';
import { AppError } from './errorMiddleware.js';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPEG, PNG, WebP, and AVIF images are allowed.', 400), false);
  }
};

export const uploadImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB per image
    files: 20,
  },
});

export const uploadVideos = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new AppError('Only video files are allowed.', 400), false);
  },
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 10,
  },
});