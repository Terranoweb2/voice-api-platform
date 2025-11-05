import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';

import sttRoutes from './routes/v1/stt';
import ttsRoutes from './routes/v1/tts';
import voicesRoutes from './routes/v1/voices';
import healthRoutes from './routes/v1/health';
import statsRoutes from './routes/v1/stats';
import authRoutes from './routes/auth';
import keysRoutes from './routes/keys';
import billingRoutes from './routes/billing';
import usageRoutes from './routes/usage';
import plansRoutes from './routes/plans';
import adminRoutes from './routes/admin';
import superadminRoutes from "./routes/superadmin";

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: env.CORS_ORIGINS,
  credentials: true,
}));

// Body parsing - RAW pour webhooks
app.use('/api/billing/stripe/webhook', express.raw({ type: 'application/json' }));
app.use('/api/billing/paystack/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/v1/stt', sttRoutes);
app.use('/v1/tts', ttsRoutes);
app.use('/v1/voices', voicesRoutes);
app.use('/v1/health', healthRoutes);
app.use('/v1/stats', statsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/keys', keysRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/superadmin', superadminRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
async function start() {
  try {
    await connectDatabase();
    await connectRedis();

    const port = parseInt(env.PORT, 10);
    app.listen(port, '0.0.0.0', () => {
      console.log(`✅ Server running on port ${port}`);
      console.log(`   Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
