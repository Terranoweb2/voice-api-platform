import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Créer les plans d'abonnement
  const plans = [
    {
      name: 'Starter',
      description: 'Plan idéal pour débuter avec l\'API vocale',
      monthlyPrice: 999, // 9.99 EUR
      reqQuota: 1000,
      secQuota: 3600, // 1 heure
    },
    {
      name: 'Pro',
      description: 'Plan professionnel pour applications en production',
      monthlyPrice: 4999, // 49.99 EUR
      reqQuota: 10000,
      secQuota: 36000, // 10 heures
    },
    {
      name: 'Enterprise',
      description: 'Plan entreprise avec quotas élevés',
      monthlyPrice: 19999, // 199.99 EUR
      reqQuota: 100000,
      secQuota: 360000, // 100 heures
    },
  ];

  for (const planData of plans) {
    const plan = await prisma.plan.upsert({
      where: { name: planData.name },
      update: planData,
      create: planData,
    });
    console.log(`✅ Plan créé/mis à jour: ${plan.name} (${plan.id})`);
  }

  // Créer un utilisateur de test (optionnel)
  const testUserEmail = 'demo@voiceapi.com';
  const testUserPassword = 'demo123456';
  const passwordHash = await bcrypt.hash(testUserPassword, 10);

  const testUser = await prisma.user.upsert({
    where: { email: testUserEmail },
    update: {},
    create: {
      email: testUserEmail,
      passwordHash,
    },
  });
  console.log(`✅ Utilisateur de test créé: ${testUser.email} (${testUser.id})`);
  console.log(`   Mot de passe: ${testUserPassword}`);

  console.log('🎉 Seeding terminé !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
