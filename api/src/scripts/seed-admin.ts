import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    // Données du super admin
    const adminData = {
      username: 'Admin',
      email: 'evangelistetoh@gmail.com',
      password: 'lycoshoster@TOH2026',
      role: 'superadmin' as const,
    };

    console.log('🔐 Création du super administrateur...\n');

    // Vérifier si l'admin existe déjà
    const existingAdmin = await prisma.admin.findUnique({
      where: { email: adminData.email },
    });

    if (existingAdmin) {
      console.log('⚠️  Super admin déjà existant!');
      console.log(`📧 Email: ${existingAdmin.email}`);
      console.log(`👤 Username: ${existingAdmin.username}`);
      console.log(`🔑 Role: ${existingAdmin.role}`);
      console.log(`✅ Active: ${existingAdmin.isActive}`);
      console.log(`📅 Créé le: ${existingAdmin.createdAt.toLocaleString()}\n`);
      return existingAdmin;
    }

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(adminData.password, 10);

    // Créer le super admin
    const admin = await prisma.admin.create({
      data: {
        username: adminData.username,
        email: adminData.email,
        passwordHash,
        role: adminData.role,
        permissions: {
          users: ['read', 'create', 'update', 'delete', 'manage'],
          plans: ['read', 'create', 'update', 'delete'],
          apiKeys: ['read', 'revoke', 'manage'],
          subscriptions: ['read', 'create', 'update', 'cancel'],
          usage: ['read', 'export', 'analytics'],
          admins: ['read', 'create', 'update', 'delete'],
          system: ['manage', 'config', 'logs', 'backup'],
          billing: ['read', 'refund', 'manage'],
        },
        isActive: true,
      },
    });

    console.log('✅ Super administrateur créé avec succès!\n');
    console.log('═══════════════════════════════════════════');
    console.log('🔐 IDENTIFIANTS SUPER ADMIN');
    console.log('═══════════════════════════════════════════');
    console.log(`📧 Email:      ${admin.email}`);
    console.log(`👤 Username:   ${admin.username}`);
    console.log(`🔑 Password:   ${adminData.password}`);
    console.log(`🛡️  Role:       ${admin.role}`);
    console.log(`🆔 ID:         ${admin.id}`);
    console.log(`📅 Créé le:    ${admin.createdAt.toLocaleString()}`);
    console.log('═══════════════════════════════════════════\n');

    console.log('🎯 PERMISSIONS ACCORDÉES:');
    console.log('  ✅ Gestion complète des utilisateurs');
    console.log('  ✅ Gestion des plans et tarifs');
    console.log('  ✅ Gestion des clés API');
    console.log('  ✅ Gestion des abonnements');
    console.log('  ✅ Analytics et usage');
    console.log('  ✅ Gestion des autres admins');
    console.log('  ✅ Configuration système');
    console.log('  ✅ Gestion de la facturation\n');

    return admin;
  } catch (error) {
    console.error('❌ Erreur lors de la création du super admin:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Exécuter le script
createSuperAdmin()
  .then(() => {
    console.log('✅ Script terminé avec succès');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
