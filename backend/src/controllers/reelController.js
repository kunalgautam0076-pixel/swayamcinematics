import Reel from '../models/Reel.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  uploadVideoToCloudinary,
  buildVideoThumbnailUrl,
  deleteFromCloudinary,
} from '../config/cloudinary.js';

export const getReels = asyncHandler(async (_req, res) => {
  const reels = await Reel.find().sort({ displayOrder: 1, createdAt: -1 });
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({ success: true, reels });
});

export const createReels = asyncHandler(async (req, res) => {
  const files = req.files?.length ? req.files : req.file ? [req.file] : [];
  if (!files.length) throw new AppError('Please upload at least one reel.', 400);

  const reels = [];
  for (const [index, file] of files.entries()) {
    try {
      const uploaded = await uploadVideoToCloudinary(file.buffer);
      reels.push(await Reel.create({
        title: files.length > 1 ? `Swayam Cinematic Reel #${index + 1}` : req.body.title || 'Swayam Cinematic Reel',
        videoUrl: uploaded.secure_url,
        thumbnailUrl: buildVideoThumbnailUrl(uploaded.public_id),
        publicId: uploaded.public_id,
      }));
    } catch (error) {
      console.error('Reel upload failed:', {
        filename: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        message: error.message,
      });
      throw error;
    }
  }
  res.status(201).json({ success: true, reels });
});

export const deleteReel = asyncHandler(async (req, res) => {
  const reel = await Reel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found.', 404);
  if (reel.publicId) {
    await deleteFromCloudinary(reel.publicId, 'video');
  }
  await reel.deleteOne();
  res.json({ success: true, message: 'Reel deleted.' });
});
