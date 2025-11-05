import { prisma } from '../config/database';

export async function getUserUsage(userId: string, periodStart: Date, periodEnd: Date) {
  const [totalUsage, byType] = await Promise.all([
    prisma.usageEvent.aggregate({
      where: {
        userId,
        createdAt: { gte: periodStart, lte: periodEnd },
      },
      _sum: { seconds: true },
      _count: true,
    }),
    prisma.usageEvent.groupBy({
      by: ['type'],
      where: {
        userId,
        createdAt: { gte: periodStart, lte: periodEnd },
      },
      _sum: { seconds: true },
      _count: true,
    }),
  ]);

  return {
    total: {
      requests: totalUsage._count,
      seconds: totalUsage._sum.seconds || 0,
    },
    byType: byType.map(item => ({
      type: item.type,
      requests: item._count,
      seconds: item._sum.seconds || 0,
    })),
  };
}
