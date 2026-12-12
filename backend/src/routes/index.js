import { Router } from 'express';
import authRoutes from './authRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';
import packageRoutes from './packageRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import galleryRoutes from './galleryRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import contentRoutes from './contentRoutes.js';
import adminRoutes from './adminRoutes.js';
import reelRoutes from './reelRoutes.js';

const router = Router();

router.get('/health', (_req, res) =>
  res.json({ status: 'ok', studio: 'Swayam Cinematic', timestamp: new Date().toISOString() })
);

router.use('/auth', authRoutes);
router.use('/portfolio', portfolioRoutes);
router.use('/packages', packageRoutes);
router.use('/bookings', bookingRoutes);
router.use('/client-galleries', galleryRoutes);
router.use('/payments', paymentRoutes);
router.use('/content', contentRoutes);
router.use('/inquiries', (req, res, next) => {
  req.url = '/inquiries' + (req.url === '/' ? '' : req.url);
  contentRoutes(req, res, next);
});
router.use('/admin', adminRoutes);
router.use('/reels', reelRoutes);

export default router;