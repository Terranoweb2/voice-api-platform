import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  PORT: z.string().default('4000'),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),

  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('7d'),
  API_KEY_SALT: z.string().min(16),

  WHISPER_URL: z.string().url(),
  COQUI_URL: z.string().url(),

  STRIPE_SECRET_KEY: z.string(),
  STRIPE_WEBHOOK_SECRET: z.string(),
  PAYSTACK_SECRET_KEY: z.string().optional(),
  PAYSTACK_WEBHOOK_SECRET: z.string().optional(),

  FRONTEND_ORIGIN: z.string().url(),
  CORS_ORIGINS: z.string().transform(s => s.split(',')),

  RATE_LIMIT_PER_HOUR: z.string().default('600').transform(Number),
  RATE_LIMIT_WINDOW_MS: z.string().default('3600000').transform(Number),
  MAX_UPLOAD_MB: z.string().default('20').transform(Number),

  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
