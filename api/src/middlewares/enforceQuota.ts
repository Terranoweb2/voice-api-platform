import { Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from './requireApiKey';

/**
 * Middleware pour vérifier les quotas d'abonnement
 * Vérifie le nombre de secondes audio consommées vs quota du plan
 */
export async function enforceQuota(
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

    // Récupérer l'abonnement actif
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: 'active',
      },
      include: {
        plan: true,
      },
      orderBy: {
        currentPeriodEnd: 'desc',
      },
    });

    if (!subscription) {
      res.status(403).json({ error: 'No active subscription found' });
      return;
    }

    // Vérifier si la période actuelle est toujours valide
    if (new Date() > subscription.currentPeriodEnd) {
      res.status(403).json({ error: 'Subscription period expired' });
      return;
    }

    // Calculer l'usage total sur la période actuelle
    const usage = await prisma.usageEvent.aggregate({
      where: {
        userId,
        createdAt: {
          gte: subscription.currentPeriodStart,
          lte: subscription.currentPeriodEnd,
        },
      },
      _sum: {
        seconds: true,
      },
      _count: true,
    });

    const totalSeconds = usage._sum.seconds || 0;
    const totalRequests = usage._count || 0;

    // Vérifier quota de secondes
    if (totalSeconds >= subscription.plan.secQuota) {
      res.status(429).json({
        error: 'Seconds quota exceeded',
        quota: subscription.plan.secQuota,
        used: totalSeconds,
        resetAt: subscription.currentPeriodEnd.toISOString(),
      });
      return;
    }

    // Vérifier quota de requêtes
    if (totalRequests >= subscription.plan.reqQuota) {
      res.status(429).json({
        error: 'Request quota exceeded',
        quota: subscription.plan.reqQuota,
        used: totalRequests,
        resetAt: subscription.currentPeriodEnd.toISOString(),
      });
      return;
    }

    // Attacher les infos d'usage à la requête pour logging
    (req as any).usage = {
      totalSeconds,
      totalRequests,
      plan: subscription.plan,
      periodEnd: subscription.currentPeriodEnd,
    };

    // Headers informatifs
    res.setHeader('X-Quota-Seconds-Limit', subscription.plan.secQuota);
    res.setHeader('X-Quota-Seconds-Remaining', subscription.plan.secQuota - totalSeconds);
    res.setHeader('X-Quota-Requests-Limit', subscription.plan.reqQuota);
    res.setHeader('X-Quota-Requests-Remaining', subscription.plan.reqQuota - totalRequests);
    res.setHeader('X-Quota-Reset', subscription.currentPeriodEnd.toISOString());

    next();
  } catch (error) {
    console.error('enforceQuota error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
