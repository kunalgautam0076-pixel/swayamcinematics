import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import compression from 'compression';
import apiRoutes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : 'loopback');

app.use(compression());
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigins = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://swayamcinematic.netlify.app',
        ...(process.env.CLIENT_URL || '')
          .split(',')
          .map((url) => url.trim().replace(/\/+$/, ''))
          .filter(Boolean),
      ];

      const normalizedOrigin = origin?.replace(/\/+$/, '');
      const isVercelOrigin =
        /^https:\/\/([a-z0-9-]+\.)*vercel\.app$/i.test(normalizedOrigin || '');
      const isNetlifyOrigin =
        /^https:\/\/([a-z0-9-]+\.)*netlify\.app$/i.test(normalizedOrigin || '');

      if (!origin || allowedOrigins.includes(normalizedOrigin) || isVercelOrigin || isNetlifyOrigin) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.use('/api', apiLimiter, apiRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;