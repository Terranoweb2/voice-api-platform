import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/database";

interface ApiKeyRequest extends Request {
  apiKey?: {
    id: string;
    userId: string;
    label: string;
  };
}

export const checkQuota = async (req: ApiKeyRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.apiKey) {
      res.status(401).json({ error: "API key required" });
      return;
    }

    // Get user plan (assume Free plan = 10k requests/month for now)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const usageCount = await prisma.usageEvent.count({
      where: {
        userId: req.apiKey.userId,
        createdAt: { gte: startOfMonth },
      },
    });

    const quota = 10000; // Free plan limit

    if (usageCount >= quota) {
      res.status(429).json({
        error: "Quota exceeded",
        message: `You have reached your monthly quota of ${quota.toLocaleString()} requests. Please upgrade your plan.`,
        usage: usageCount,
        quota,
        upgradeUrl: "/plans",
      });
      return;
    }

    // Add usage info to response headers
    res.setHeader("X-Quota-Limit", quota.toString());
    res.setHeader("X-Quota-Used", usageCount.toString());
    res.setHeader("X-Quota-Remaining", (quota - usageCount).toString());

    next();
  } catch (error: any) {
    console.error("Quota check error:", error);
    res.status(500).json({ error: "Failed to check quota" });
  }
};
