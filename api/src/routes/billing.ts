import { Router, Request } from 'express';
import { stripe, constructWebhookEvent } from '../services/stripe';
import { verifyWebhookSignature } from '../services/paystack';
import { prisma } from '../config/database';

const router = Router();

router.post('/stripe/webhook', async (req: Request, res) => {
  const sig = req.headers['stripe-signature'] as string;

  try {
    const event = await constructWebhookEvent(req.body, sig);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        const userId = session.metadata?.userId;
        const planId = session.metadata?.planId;

        if (userId && planId) {
          await prisma.subscription.create({
            data: {
              userId,
              planId,
              status: 'active',
              provider: 'stripe',
              providerSubId: session.subscription,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as any;
        await prisma.subscription.updateMany({
          where: { providerSubId: invoice.subscription },
          data: {
            status: 'active',
            currentPeriodStart: new Date(invoice.period_start * 1000),
            currentPeriodEnd: new Date(invoice.period_end * 1000),
          },
        });
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as any;
        await prisma.subscription.updateMany({
          where: { providerSubId: invoice.subscription },
          data: { status: 'past_due' },
        });
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        await prisma.subscription.updateMany({
          where: { providerSubId: subscription.id },
          data: { status: 'canceled' },
        });
        break;
      }
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook error:', error);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});

router.post('/paystack/webhook', async (req, res) => {
  const hash = req.headers['x-paystack-signature'] as string;

  if (!verifyWebhookSignature(JSON.stringify(req.body), hash)) {
    res.status(400).json({ error: 'Invalid signature' });
    return;
  }

  const event = req.body;

  try {
    switch (event.event) {
      case 'subscription.create': {
        const data = event.data;
        const userId = data.metadata?.userId;
        const planId = data.metadata?.planId;

        if (userId && planId) {
          await prisma.subscription.create({
            data: {
              userId,
              planId,
              status: 'active',
              provider: 'paystack',
              providerSubId: data.subscription_code,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(data.next_payment_date),
            },
          });
        }
        break;
      }

      case 'subscription.disable': {
        await prisma.subscription.updateMany({
          where: { providerSubId: event.data.subscription_code },
          data: { status: 'canceled' },
        });
        break;
      }
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error('Paystack webhook error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
