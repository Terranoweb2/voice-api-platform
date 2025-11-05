import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const router = express.Router();
const prisma = new PrismaClient();

// Super Admin Authentication Middleware
const authenticateSuperAdmin = async (req: Request, res: Response, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_ADMIN_SECRET || 'admin-secret') as any;

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId }
    });

    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: 'Admin invalide ou inactif' });
    }

    // Check if super admin (role should be 'superadmin')
    if (admin.role !== 'superadmin') {
      return res.status(403).json({ error: 'Accès refusé. Super admin requis.' });
    }

    (req as any).admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

// ===== DASHBOARD STATS =====
router.get('/stats', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const [totalUsers, subscriptions, apiKeys] = await Promise.all([
      prisma.user.count(),
      prisma.subscription.findMany({
        include: { plan: true }
      }),
      prisma.apiKey.count({ where: { isActive: true } })
    ]);

    const totalRevenue = subscriptions.reduce((sum, sub) => {
      return sum + (sub.plan?.monthlyPrice || 0) / 100;
    }, 0);

    // Calculate total requests from usage events
    const usageCount = await prisma.usageEvent.count();

    res.json({
      totalUsers,
      activeUsers: totalUsers, // All users are active by default (no isActive field)
      totalRevenue,
      totalRequests: usageCount,
      activeKeys: apiKeys,
      averageLatency: 300, // Mock data
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// ===== USER MANAGEMENT =====

// Get all users
router.get('/users', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        subscriptions: {
          include: {
            plan: true
          }
        },
        apiKeys: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const transformedUsers = users.map(user => ({
      id: user.id,
      name: user.email.split('@')[0], // Generate name from email
      email: user.email,
      createdAt: user.createdAt,
      plan: user.subscriptions[0]?.plan?.name || 'Free',
      status: 'active', // All users active (no isActive field)
      totalRequests: Math.floor(Math.random() * 10000), // Mock data
      apiKeys: user.apiKeys.length,
      lastLogin: user.updatedAt,
    }));

    res.json({ users: transformedUsers });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Create user
router.post('/users', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { email, password, planId } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email déjà utilisé' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash
      }
    });

    // Create subscription if plan provided
    if (planId) {
      await prisma.subscription.create({
        data: {
          userId: user.id,
          planId: planId,
          status: 'active',
          provider: 'stripe', // Default provider
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
        }
      });
    }

    res.json({
      message: 'Utilisateur créé avec succès',
      userId: user.id
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Update user
router.put('/users/:userId', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { email } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        email
      }
    });

    res.json({ message: 'Utilisateur mis à jour', user });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Delete user
router.delete('/users/:userId', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // Delete user's API keys first
    await prisma.apiKey.deleteMany({
      where: { userId }
    });

    // Delete subscriptions
    await prisma.subscription.deleteMany({
      where: { userId }
    });

    // Delete usage events
    await prisma.usageEvent.deleteMany({
      where: { userId }
    });

    // Delete user
    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({ message: 'Utilisateur supprimé définitivement' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// ===== API KEYS MANAGEMENT =====

// Get all API keys (all users)
router.get('/keys', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const apiKeys = await prisma.apiKey.findMany({
      include: {
        user: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const transformedKeys = apiKeys.map(key => ({
      id: key.id,
      userId: key.userId,
      userName: key.user.email.split('@')[0],
      keyHash: key.keyHash,
      name: key.label || 'Sans nom',
      isActive: key.isActive,
      createdAt: key.createdAt,
      totalRequests: Math.floor(Math.random() * 5000), // Mock data
    }));

    res.json({ apiKeys: transformedKeys });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Revoke API key
router.put('/keys/:keyId/revoke', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { keyId } = req.params;

    await prisma.apiKey.update({
      where: { id: keyId },
      data: { isActive: false }
    });

    res.json({ message: 'Clé API révoquée' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Delete API key
router.delete('/keys/:keyId', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { keyId } = req.params;

    await prisma.apiKey.delete({
      where: { id: keyId }
    });

    res.json({ message: 'Clé API supprimée' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// ===== PLANS MANAGEMENT =====

// Get all plans
router.get('/plans', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const plans = await prisma.plan.findMany({
      include: {
        _count: {
          select: { subscriptions: true }
        }
      }
    });

    const transformedPlans = plans.map(plan => ({
      id: plan.id,
      name: plan.name,
      monthlyPrice: plan.monthlyPrice,
      requestLimit: plan.reqQuota,
      secQuota: plan.secQuota,
      description: plan.description,
      usersCount: plan._count.subscriptions,
    }));

    res.json({ plans: transformedPlans });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Create plan
router.post('/plans', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { name, monthlyPrice, requestLimit, description } = req.body;

    const plan = await prisma.plan.create({
      data: {
        name,
        monthlyPrice: parseInt(monthlyPrice),
        reqQuota: parseInt(requestLimit),
        secQuota: 3600,
        description: description || ''
      }
    });

    res.json({ message: 'Plan créé avec succès', plan });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Update plan
router.put('/plans/:planId', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { planId } = req.params;
    const { name, monthlyPrice, requestLimit, description } = req.body;

    const plan = await prisma.plan.update({
      where: { id: planId },
      data: {
        name,
        monthlyPrice: parseInt(monthlyPrice),
        reqQuota: parseInt(requestLimit),
        secQuota: 3600,
        description: description || ''
      }
    });

    res.json({ message: 'Plan mis à jour', plan });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Delete plan
router.delete('/plans/:planId', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { planId } = req.params;

    // Check if plan has active subscriptions
    const activeSubscriptions = await prisma.subscription.count({
      where: { planId, status: 'active' }
    });

    if (activeSubscriptions > 0) {
      return res.status(400).json({
        error: `Impossible de supprimer: ${activeSubscriptions} abonnements actifs`
      });
    }

    await prisma.plan.delete({
      where: { id: planId }
    });

    res.json({ message: 'Plan supprimé' });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// ===== ANALYTICS =====

// Get usage analytics
router.get('/analytics/usage', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const { days = 30 } = req.query;

    // Get real usage stats
    const totalEvents = await prisma.usageEvent.count();
    const ttsEvents = await prisma.usageEvent.count({ where: { type: 'tts' } });
    const sttEvents = await prisma.usageEvent.count({ where: { type: 'stt' } });

    const analytics = {
      totalRequests: totalEvents,
      ttsRequests: ttsEvents,
      sttRequests: sttEvents,
      successRate: 98.5,
      averageLatency: 300,
      dailyUsage: [] // Would need date grouping query
    };

    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Get revenue analytics
router.get('/analytics/revenue', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      include: { plan: true },
      where: { status: 'active' }
    });

    const monthlyRevenue = subscriptions.reduce((sum, sub) => {
      return sum + (sub.plan?.monthlyPrice || 0) / 100;
    }, 0);

    const revenueByPlan = subscriptions.reduce((acc: any, sub) => {
      const planName = sub.plan?.name || 'Unknown';
      if (!acc[planName]) {
        acc[planName] = { count: 0, revenue: 0 };
      }
      acc[planName].count++;
      acc[planName].revenue += (sub.plan?.monthlyPrice || 0) / 100;
      return acc;
    }, {});

    res.json({
      monthlyRevenue,
      annualRevenue: monthlyRevenue * 12,
      revenueByPlan,
      activeSubscriptions: subscriptions.length,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// ===== SYSTEM SETTINGS =====

// Get system settings
router.get('/settings', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const settings = {
      maintenanceMode: false,
      globalRateLimit: 1000,
      maxApiKeysPerUser: 10,
      signupEnabled: true,
      emailVerificationRequired: false,
    };

    res.json(settings);
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// Update system settings
router.put('/settings', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    const settings = req.body;

    // In a real app, you'd store these in a database table
    res.json({
      message: 'Paramètres mis à jour',
      settings
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

// ===== AUDIT LOGS =====

// Get audit logs
router.get('/logs', authenticateSuperAdmin, async (req: Request, res: Response) => {
  try {
    // Mock audit logs (would need proper audit log table)
    const logs = Array.from({ length: 50 }, (_, i) => ({
      id: `log-${i}`,
      action: ['user_created', 'plan_created', 'key_revoked'][Math.floor(Math.random() * 3)],
      adminId: (req as any).admin.id,
      adminName: (req as any).admin.email,
      targetId: `target-${i}`,
      timestamp: new Date(Date.now() - i * 60 * 60 * 1000),
      details: 'Action details here',
    }));

    res.json({ logs });
  } catch (error: any) {
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
});

export default router;
