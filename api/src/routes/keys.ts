import { Router } from "express";
import { createApiKey, rotateApiKey, disableApiKey } from "../services/apiKey";
import { prisma } from "../config/database";
import { validateBody, schemas } from "../middlewares/validation";
import { authenticate, AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const keys = await prisma.apiKey.findMany({
      where: { userId: req.user.id },
      select: {
        id: true,
        keyHash: true,
        label: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      keys.map((k) => ({
        id: k.id,
        key: k.keyHash,
        name: k.label,
        isActive: k.isActive,
        createdAt: k.createdAt.toISOString(),
        lastUsed: null,
      }))
    );
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", authenticate, validateBody(schemas.createApiKey), async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { label, name } = req.body;
    const { apiKey, rawKey } = await createApiKey(req.user.id, name || label || "Default Key");

    res.json({
      message: "API key created. Save it now, it will not be shown again.",
      key: rawKey,
      id: apiKey.id,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/disable", authenticate, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    await disableApiKey(req.params.id, req.user.id);
    res.json({ message: "API key disabled" });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
});

router.post("/:id/rotate", authenticate, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { apiKey, rawKey } = await rotateApiKey(req.params.id, req.user.id);
    res.json({
      message: "API key rotated",
      key: rawKey,
      id: apiKey.id,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
});

export default router;
