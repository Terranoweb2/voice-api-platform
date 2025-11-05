import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/database";
import { validateBody, schemas } from "../middlewares/validation";
import { env } from "../config/env";
import { authenticate, AuthRequest } from "../middlewares/auth";

const router = Router();

router.post("/signup", validateBody(schemas.signup), async (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash },
    });

    // ✅ AUTO-CREATE STARTER SUBSCRIPTION FOR NEW USERS
    try {
      const starterPlan = await prisma.plan.findFirst({
        where: { name: 'Starter' }
      });

      if (starterPlan) {
        await prisma.subscription.create({
          data: {
            userId: user.id,
            planId: starterPlan.id,
            status: 'active',
            provider: 'stripe',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            updatedAt: new Date()
          }
        });
      }
    } catch (subError: any) {
      console.error('Failed to create subscription for new user:', subError.message);
      // Continue anyway - user is created, subscription can be added later
    }

    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ token, user: { id: user.id, email: user.email, createdAt: user.createdAt } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/login", validateBody(schemas.login), async (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ token, user: { id: user.id, email: user.email, createdAt: user.createdAt } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/me", authenticate, async (req: AuthRequest, res: any) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, createdAt: true },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
