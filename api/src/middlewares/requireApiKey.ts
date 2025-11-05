import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { hashApiKey } from '../utils/hash';

export interface AuthRequest extends Request {
  userId?: string;
  apiKeyId?: string;
}

/**
 * Middleware pour vérifier la présence et validité d'une clé API
 * Lit depuis le header x-api-key ou Authorization: Bearer
 */
export async function requireApiKey(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Extraire la clé API
    const apiKey =
      req.headers['x-api-key'] as string ||
      req.headers.authorization?.replace('Bearer ', '');

    if (!apiKey) {
      res.status(401).json({ error: 'API key required' });
      return;
    }

    // Hash et recherche dans la BDD
    const keyHash = hashApiKey(apiKey);
    const apiKeyRecord = await prisma.apiKey.findUnique({
      where: { keyHash },
      include: { user: true },
    });

    if (!apiKeyRecord) {
      res.status(401).json({ error: 'Invalid API key' });
      return;
    }

    if (!apiKeyRecord.isActive) {
      res.status(403).json({ error: 'API key is disabled' });
      return;
    }

    // Attacher l'ID utilisateur et clé à la requête
    req.userId = apiKeyRecord.userId;
    req.apiKeyId = apiKeyRecord.id;

    next();
  } catch (error) {
    console.error('requireApiKey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
