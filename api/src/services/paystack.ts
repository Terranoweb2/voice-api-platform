import fetch from 'node-fetch';
import crypto from 'crypto';
import { env } from '../config/env';

const PAYSTACK_BASE_URL = 'https://api.paystack.co';

export async function initializeTransaction(params: {
  email: string;
  amount: number;
  planCode?: string;
  metadata?: Record<string, any>;
}) {
  const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error(`Paystack error: ${response.statusText}`);
  }

  return await response.json();
}

export function verifyWebhookSignature(body: string, signature: string): boolean {
  if (!env.PAYSTACK_WEBHOOK_SECRET) return false;

  const hash = crypto
    .createHmac('sha512', env.PAYSTACK_WEBHOOK_SECRET)
    .update(body)
    .digest('hex');

  return hash === signature;
}
