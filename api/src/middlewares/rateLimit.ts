import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';
import { env } from '../config/env';
import { AuthRequest } from './requireApiKey';

/**
 * Middleware de rate limiting basé sur Redis
 * Fenêtre glissante par userId
 */
export async function rateLimit(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const key = `ratelimit:${userId}`;
    const now = Date.now();
    const windowStart = now - env.RATE_LIMIT_WINDOW_MS;

    // Nettoyer les anciennes entrées
    await redis.zremrangebyscore(key, 0, windowStart);

    // Compter les requêtes dans la fenêtre
    const count = await redis.zcard(key);

    if (count >= env.RATE_LIMIT_PER_HOUR) {
      const ttl = await redis.ttl(key);
      res.status(429).json({
        error: 'Rate limit exceeded',
        retryAfter: ttl > 0 ? ttl : env.RATE_LIMIT_WINDOW_MS / 1000,
      });
      return;
    }

    // Ajouter cette requête
    await redis.zadd(key, now, `${now}-${Math.random()}`);
    await redis.expire(key, Math.ceil(env.RATE_LIMIT_WINDOW_MS / 1000));

    // Headers informatifs
    res.setHeader('X-RateLimit-Limit', env.RATE_LIMIT_PER_HOUR);
    res.setHeader('X-RateLimit-Remaining', env.RATE_LIMIT_PER_HOUR - count - 1);

    next();
  } catch (error) {
    console.error('rateLimit error:', error);
    // En cas d'erreur Redis, on laisse passer pour ne pas bloquer le service
    next();
  }
}
