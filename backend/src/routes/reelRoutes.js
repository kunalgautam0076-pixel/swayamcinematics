import { Router } from 'express';
import { getReels, createReels, deleteReel } from '../controllers/reelController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';
import { uploadVideos } from '../middleware/uploadMiddleware.js';

const router = Router();
router.get('/', getReels);
router.post('/', verifyJWT, requireAdmin, uploadVideos.array('videos', 10), createReels);
router.delete('/:id', verifyJWT, requireAdmin, deleteReel);

export default router;
