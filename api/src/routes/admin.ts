import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();

// Middleware d'authentification admin
const authenticateAdmin = async (req: Request, res: Response, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_ADMIN_SECRET || 'admin-secret-key') as any;

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
    });

    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: 'Admin invalide ou inactif' });
    }

    (req as any).admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

// ==================== AUTHENTICATION ====================

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, username, password } = req.body;

    if ((!email && !username) || !password) {
      return res.status(400).json({ error: 'Email/username et password requis' });
    }

    const admin = await prisma.admin.findFirst({
      where: email ? { email } : { username },
    });

    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const validPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // Update last login
    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLogin: new Date() },
    });

    const token = jwt.sign(
      { adminId: admin.id, role: admin.role },
      process.env.JWT_ADMIN_SECRET || 'admin-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Connexion réussie',
      admin: {
        id: admin.id,
        email: admin.email,
        username: admin.username,
        role: admin.role,
        permissions: admin.permissions,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get current admin
router.get('/me', authenticateAdmin, async (req: Request, res: Response) => {
  const admin = (req as any).admin;
  res.json({
    id: admin.id,
    email: admin.email,
    username: admin.username,
    role: admin.role,
    permissions: admin.permissions,
  });
});

// ==================== STATISTICS ====================

router.get('/stats', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      activeKeys,
      totalRequests,
      subscriptions,
      usageEvents,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.apiKey.count({ where: { isActive: true } }),
      prisma.usageEvent.count(),
      prisma.subscription.findMany({
        include: { plan: true },
      }),
      prisma.usageEvent.findMany({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        },
      }),
      prisma.user.findMany({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24h
          },
        },
      }),
    ]);

    // Calculate revenue (monthlyPrice is in cents)
    const monthlyRevenue = subscriptions.reduce((sum, sub) => {
      return sum + (sub.plan?.monthlyPrice || 0) / 100; // Convert cents to dollars
    }, 0);

    // Count TTS vs STT
    const ttsRequests = usageEvents.filter((e) => e.type === 'tts').length;
    const sttRequests = usageEvents.filter((e) => e.type === 'stt').length;

    // Calculate average response time (mock for now)
    const avgResponseTime = 145; // ms

    res.json({
      totalUsers,
      activeKeys,
      totalRequests,
      monthlyRevenue,
      ttsRequests,
      sttRequests,
      activeUsers24h: recentUsers.length,
      avgResponseTime,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des statistiques' });
  }
});

// ==================== USERS MANAGEMENT ====================

// Get all users
router.get('/users', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { search, status, plan, limit = '50', offset = '0' } = req.query;

    const where: any = {};
    if (search) {
      where.email = { contains: search as string, mode: 'insensitive' };
    }

    const users = await prisma.user.findMany({
      where,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        apiKeys: true,
        subscriptions: {
          include: { plan: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const enrichedUsers = users.map((user) => ({
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
      apiKeysCount: user.apiKeys.length,
      totalRequests: 0, // Will need to count from usage events
      lastActivity: user.apiKeys[0]?.createdAt || user.createdAt,
      isActive: user.apiKeys.some((k) => k.isActive),
      plan: user.subscriptions[0]?.plan?.name || 'Free',
      revenue: user.subscriptions.reduce((sum, sub) => sum + ((sub.plan?.monthlyPrice || 0) / 100), 0),
    }));

    res.json(enrichedUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des utilisateurs' });
  }
});

// Get user by ID
router.get('/users/:id', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        apiKeys: true,
        subscriptions: {
          include: { plan: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement de l\'utilisateur' });
  }
});

// Delete user
router.delete('/users/:id', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Delete related data first (cascade should handle this, but being explicit)
    await prisma.$transaction([
      prisma.usageEvent.deleteMany({ where: { userId: id } }),
      prisma.subscription.deleteMany({ where: { userId: id } }),
      prisma.apiKey.deleteMany({ where: { userId: id } }),
      prisma.user.delete({ where: { id } }),
    ]);

    res.json({ message: 'Utilisateur supprimé avec succès' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

// Update user status (suspend/activate)
router.put('/users/:id/status', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Update all API keys to suspend/activate user
    await prisma.apiKey.updateMany({
      where: { userId: id },
      data: { isActive },
    });

    res.json({ message: `Utilisateur ${isActive ? 'activé' : 'suspendu'}` });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

// ==================== API KEYS MANAGEMENT ====================

// Get all API keys
router.get('/api-keys', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { search, status, limit = '100', offset = '0' } = req.query;

    const where: any = {};
    if (status === 'active') {
      where.isActive = true;
    } else if (status === 'revoked') {
      where.isActive = false;
    }

    const keys = await prisma.apiKey.findMany({
      where,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        user: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const enrichedKeys = keys.map((key) => ({
      id: key.id,
      key: key.keyHash.substring(0, 30) + '...', // Show partial hash
      userId: key.userId,
      userName: key.user.email,
      createdAt: key.createdAt,
      lastUsed: key.createdAt, // No lastUsed field, use createdAt
      usageCount: 0, // Will need separate query
      isRevoked: !key.isActive,
      rateLimit: 1000,
    }));

    res.json(enrichedKeys);
  } catch (error) {
    console.error('Get API keys error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des clés API' });
  }
});

// Revoke API key
router.put('/api-keys/:id/revoke', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.apiKey.update({
      where: { id },
      data: { isActive: false },
    });

    res.json({ message: 'Clé API révoquée' });
  } catch (error) {
    console.error('Revoke API key error:', error);
    res.status(500).json({ error: 'Erreur lors de la révocation' });
  }
});

// ==================== PLANS MANAGEMENT ====================

// Get all plans
router.get('/plans', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const plans = await prisma.plan.findMany({
      include: {
        subscriptions: {
          include: { user: true },
        },
      },
    });

    const enrichedPlans = plans.map((plan) => ({
      ...plan,
      price: plan.monthlyPrice / 100, // Convert cents to dollars for display
      subscribersCount: plan.subscriptions.length,
      monthlyRevenue: plan.subscriptions.length * (plan.monthlyPrice / 100),
    }));

    res.json(enrichedPlans);
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des plans' });
  }
});

// Create plan
router.post('/plans', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { name, description, price, reqQuota, secQuota } = req.body;

    const plan = await prisma.plan.create({
      data: {
        name,
        description: description || '',
        monthlyPrice: Math.round(price * 100), // Convert dollars to cents
        reqQuota,
        secQuota,
      },
    });

    res.json(plan);
  } catch (error) {
    console.error('Create plan error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du plan' });
  }
});

// Update plan
router.put('/plans/:id', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, price, reqQuota, secQuota } = req.body;

    const plan = await prisma.plan.update({
      where: { id },
      data: {
        name,
        description,
        monthlyPrice: Math.round(price * 100), // Convert dollars to cents
        reqQuota,
        secQuota,
      },
    });

    res.json(plan);
  } catch (error) {
    console.error('Update plan error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du plan' });
  }
});

// ==================== ANALYTICS ====================

// Get analytics data
router.get('/analytics', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { period = '7d' } = req.query;

    let startDate = new Date();
    if (period === '24h') {
      startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    } else if (period === '7d') {
      startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === '30d') {
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const usageEvents = await prisma.usageEvent.findMany({
      where: {
        createdAt: { gte: startDate },
      },
      include: {
        user: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group by day
    const dailyStats: any = {};
    usageEvents.forEach((event) => {
      const day = event.createdAt.toISOString().split('T')[0];
      if (!dailyStats[day]) {
        dailyStats[day] = { tts: 0, stt: 0, total: 0 };
      }
      dailyStats[day][event.type]++;
      dailyStats[day].total++;
    });

    res.json({
      period,
      totalEvents: usageEvents.length,
      dailyStats,
      topUsers: await getTopUsers(startDate),
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des analytics' });
  }
});

async function getTopUsers(startDate: Date) {
  const usageByUser = await prisma.usageEvent.groupBy({
    by: ['userId'],
    where: {
      createdAt: { gte: startDate },
    },
    _count: true,
  });

  const topUsers = await Promise.all(
    usageByUser
      .sort((a, b) => b._count - a._count)
      .slice(0, 10)
      .map(async (item) => {
        const user = await prisma.user.findUnique({
          where: { id: item.userId },
        });
        return {
          userId: item.userId,
          email: user?.email,
          requests: item._count,
        };
      })
  );

  return topUsers;
}

// ==================== LOGS ====================

// Get admin activity logs
router.get('/logs', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { limit = '100', offset = '0', level } = req.query;

    // This would require a separate AdminLog table
    // For now, return mock data
    const logs = [
      {
        id: '1',
        timestamp: new Date().toISOString(),
        level: 'info',
        action: 'User deleted',
        admin: 'admin@voice.com',
        details: 'Deleted user test@example.com',
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        level: 'warning',
        action: 'API key revoked',
        admin: 'admin@voice.com',
        details: 'Revoked key vapi_xxx due to abuse',
      },
    ];

    res.json(logs);
  } catch (error) {
    console.error('Logs error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des logs' });
  }
});

// ==================== ADMIN MANAGEMENT ====================

// Get all admins (superadmin only)
router.get('/admins', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const currentAdmin = (req as any).admin;
    if (currentAdmin.role !== 'superadmin') {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
      },
    });

    res.json(admins);
  } catch (error) {
    console.error('Get admins error:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des administrateurs' });
  }
});

// Create admin (superadmin only)
router.post('/admins', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const currentAdmin = (req as any).admin;
    if (currentAdmin.role !== 'superadmin') {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const { username, email, password, role } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const admin = await prisma.admin.create({
      data: {
        username,
        email,
        passwordHash,
        role: role || 'admin',
        permissions: {}, // Set default permissions
        isActive: true,
      },
    });

    res.json({
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'administrateur' });
  }
});

// Update admin password
router.put('/password', authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const admin = (req as any).admin;
    const { oldPassword, newPassword } = req.body;

    const validPassword = await bcrypt.compare(oldPassword, admin.passwordHash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Ancien mot de passe incorrect' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash },
    });

    res.json({ message: 'Mot de passe modifié avec succès' });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification du mot de passe' });
  }
});

export default router;
