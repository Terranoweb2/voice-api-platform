import { Router } from 'express';
import { prisma } from '../config/database';

const router = Router();

router.get('/', async (req, res) => {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { monthlyPrice: 'asc' },
  });

  res.json({ plans });
});

export default router;
