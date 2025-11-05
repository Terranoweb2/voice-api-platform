import { prisma } from '../config/database';
import { generateApiKey, hashApiKey } from '../utils/hash';

export async function createApiKey(userId: string, label: string) {
  const rawKey = generateApiKey();
  const keyHash = hashApiKey(rawKey);

  const apiKey = await prisma.apiKey.create({
    data: {
      userId,
      keyHash,
      label,
    },
  });

  return { apiKey, rawKey };
}

export async function rotateApiKey(keyId: string, userId: string) {
  const existingKey = await prisma.apiKey.findFirst({
    where: { id: keyId, userId },
  });

  if (!existingKey) {
    throw new Error('API key not found');
  }

  const rawKey = generateApiKey();
  const keyHash = hashApiKey(rawKey);

  const updatedKey = await prisma.apiKey.update({
    where: { id: keyId },
    data: { keyHash },
  });

  return { apiKey: updatedKey, rawKey };
}

export async function disableApiKey(keyId: string, userId: string) {
  return await prisma.apiKey.update({
    where: { id: keyId, userId },
    data: { isActive: false },
  });
}
