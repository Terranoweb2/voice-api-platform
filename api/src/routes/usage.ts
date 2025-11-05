import { Router } from "express";
import { authenticate, AuthRequest } from "../middlewares/auth";
import { prisma } from "../config/database";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const period = (req.query.period as string) || "30d";
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get usage events for user
    const usage = await prisma.$queryRaw<Array<{
      date: Date;
      type: string;
      count: bigint;
    }>>`
      SELECT
        DATE("createdAt") as date,
        type,
        COUNT(*) as count
      FROM "UsageEvent"
      WHERE "userId" = ${req.user.id}
        AND "createdAt" >= ${startDate}
      GROUP BY DATE("createdAt"), type
      ORDER BY DATE("createdAt") ASC
    `;

    // Aggregate by date for chart
    const dateMap = new Map();
    usage.forEach(row => {
      const dateStr = row.date.toISOString().split("T")[0];
      if (!dateMap.has(dateStr)) {
        dateMap.set(dateStr, { date: dateStr, tts: 0, stt: 0 });
      }
      const entry = dateMap.get(dateStr);
      if (row.type === "tts") entry.tts = Number(row.count);
      if (row.type === "stt") entry.stt = Number(row.count);
    });

    const dailyUsage = Array.from(dateMap.values()).map(d => ({
      ...d,
      total: d.tts + d.stt,
    }));

    // Total counts
    const ttsCount = await prisma.usageEvent.count({
      where: { userId: req.user.id, type: "tts", createdAt: { gte: startDate } },
    });

    const sttCount = await prisma.usageEvent.count({
      where: { userId: req.user.id, type: "stt", createdAt: { gte: startDate } },
    });

    const totalRequests = ttsCount + sttCount;

    res.json({
      dailyUsage,
      totalRequests,
      totalCost: totalRequests * 0.02,
      serviceStats: [
        { service: "Text-to-Speech", requests: ttsCount, cost: ttsCount * 0.02 },
        { service: "Speech-to-Text", requests: sttCount, cost: sttCount * 0.02 },
      ],
    });
  } catch (error: any) {
    console.error("Usage endpoint error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
