import crypto from 'crypto';
import { env } from '../config/env';

/**
 * Hash une clé API avec SHA-256 + salt
 */
export function hashApiKey(apiKey: string): string {
  return crypto
    .createHmac('sha256', env.API_KEY_SALT)
    .update(apiKey)
    .digest('hex');
}

/**
 * Génère une clé API aléatoire sécurisée
 * Format: vapi_XXXXXXXXXXXXXXXXXXXXXXXXXXXX (32 caractères après le préfixe)
 */
export function generateApiKey(): string {
  const randomBytes = crypto.randomBytes(24);
  const key = randomBytes.toString('base64url');
  return `vapi_${key}`;
}

/**
 * Compare une clé API avec son hash
 */
export function verifyApiKey(apiKey: string, hash: string): boolean {
  const computedHash = hashApiKey(apiKey);
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(hash));
}
