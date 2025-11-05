import { Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from './requireApiKey';
import { UsageType } from '@prisma/client';

/**
 * Middleware pour enregistrer l'usage après une requête réussie
 * À utiliser APRÈS le traitement de la requête via response.on('finish')
 */
export function createMeteringMiddleware(type: UsageType) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    const userId = req.userId;

    // Intercepter la réponse pour enregistrer l'usage
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);

    // Pour les réponses JSON
    res.json = function (body: any) {
      recordUsage(userId, type, body, req);
      return originalJson(body);
    };

    // Pour les réponses audio (stream)
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        recordUsageFromHeaders(userId, type, res, req);
      }
    });

    next();
  };
}

/**
 * Enregistre l'usage à partir du body de réponse JSON
 */
async function recordUsage(
  userId: string | undefined,
  type: UsageType,
  body: any,
  req: AuthRequest
): Promise<void> {
  if (!userId) return;

  try {
    let seconds = 0;
    let metadata: any = {};

    if (type === 'stt' && body.text) {
      // Pour STT, estimer la durée depuis le fichier uploadé
      const file = (req as any).file;
      if (file?.size) {
        seconds = estimateDurationFromSize(file.size);
        metadata.textLength = body.text.length;
      }
    } else if (type === 'tts' && body.duration) {
      // Pour TTS, utiliser la durée retournée
      seconds = body.duration || 0;
      metadata.voice = (req.body as any)?.voice;
      metadata.textLength = (req.body as any)?.text?.length;
    }

    if (seconds > 0) {
      await prisma.usageEvent.create({
        data: {
          userId,
          type,
          seconds,
          metadata,
        },
      });
    }
  } catch (error) {
    console.error('recordUsage error:', error);
  }
}

/**
 * Enregistre l'usage à partir des headers de réponse (pour streaming)
 */
async function recordUsageFromHeaders(
  userId: string | undefined,
  type: UsageType,
  res: Response,
  req: AuthRequest
): Promise<void> {
  if (!userId) return;

  try {
    const durationHeader = res.getHeader('X-Audio-Duration') as string;
    const seconds = durationHeader ? parseFloat(durationHeader) : 0;

    if (seconds > 0) {
      const metadata: any = {};
      if (type === 'tts') {
        metadata.voice = (req.body as any)?.voice;
        metadata.textLength = (req.body as any)?.text?.length;
      }

      await prisma.usageEvent.create({
        data: {
          userId,
          type,
          seconds,
          metadata,
        },
      });
    }
  } catch (error) {
    console.error('recordUsageFromHeaders error:', error);
  }
}

/**
 * Estime la durée audio depuis la taille du fichier
 * Assume 16kHz mono 16-bit = 32000 bytes/s
 */
function estimateDurationFromSize(sizeBytes: number): number {
  const BYTES_PER_SECOND = 32000; // 16kHz * 1 channel * 2 bytes (16-bit)
  return sizeBytes / BYTES_PER_SECOND;
}
