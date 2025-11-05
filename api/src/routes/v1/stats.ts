import { Router } from 'express';
import { prisma } from '../../config/database';

const router = Router();

/**
 * GET /v1/stats
 * Retourne les statistiques globales pour le dashboard
 * Public endpoint (pas d'auth requise)
 */
router.get('/', async (req, res) => {
  try {
    // Compter les requêtes TTS et STT dans les 30 derniers jours
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [ttsCount, sttCount, totalUsers, activeKeys] = await Promise.all([
      // TTS requests
      prisma.usageEvent.count({
        where: {
          type: 'tts',
          createdAt: { gte: thirtyDaysAgo },
        },
      }),
      
      // STT requests
      prisma.usageEvent.count({
        where: {
          type: 'stt',
          createdAt: { gte: thirtyDaysAgo },
        },
      }),
      
      // Total users
      prisma.user.count(),
      
      // Active API keys
      prisma.apiKey.count({
        where: { isActive: true },
      }),
    ]);

    const totalRequests = ttsCount + sttCount;

    // Calculer le coût estimé (exemple: $0.02 par requête)
    const costPerRequest = 0.02;
    const totalCost = totalRequests * costPerRequest;

    // Données pour les graphiques (7 derniers jours)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const usageByDay = await prisma.$queryRaw<Array<{
      date: Date;
      type: string;
      count: bigint;
    }>>`
      SELECT 
        DATE("createdAt") as date,
        type,
        COUNT(*) as count
      FROM "UsageEvent"
      WHERE "createdAt" >= ${sevenDaysAgo}
      GROUP BY DATE("createdAt"), type
      ORDER BY DATE("createdAt") ASC
    `;

    // Formater les données pour les graphiques
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayData = usageByDay.filter((u: any) => {
        const uDateStr = new Date(u.date).toISOString().split('T')[0];
        return uDateStr === dateStr;
      });
      
      const tts = dayData.find((d: any) => d.type === 'tts');
      const stt = dayData.find((d: any) => d.type === 'stt');
      
      const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      
      last7Days.push({
        date: dayNames[date.getDay()],
        tts: tts ? Number(tts.count) : 0,
        stt: stt ? Number(stt.count) : 0,
      });
    }

    res.json({
      totalRequests,
      ttsRequests: ttsCount,
      sttRequests: sttCount,
      totalCost: parseFloat(totalCost.toFixed(2)),
      apiKeys: activeKeys,
      totalUsers,
      period: '30 days',
      chartData: last7Days,
    });
  } catch (error: any) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
