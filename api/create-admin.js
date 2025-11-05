const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    const password = "lycoshoster@TOH2026";
    const passwordHash = await bcrypt.hash(password, 10);
    
    const admin = await prisma.admin.create({
      data: {
        id: "admin-" + Date.now(),
        username: "Admin",
        email: "evangelistetoh@gmail.com",
        passwordHash: passwordHash,
        role: "superadmin",
        permissions: {
          users: ["read", "create", "update", "delete", "manage"],
          plans: ["read", "create", "update", "delete"],
          apiKeys: ["read", "revoke", "manage"],
          subscriptions: ["read", "create", "update", "cancel"],
          usage: ["read", "export", "analytics"],
          admins: ["read", "create", "update", "delete"],
          system: ["manage", "config", "logs", "backup"],
          billing: ["read", "refund", "manage"]
        },
        isActive: true
      }
    });
    
    console.log("═══════════════════════════════════════════");
    console.log("✅ SUPER ADMINISTRATEUR CRÉÉ AVEC SUCCÈS!");
    console.log("═══════════════════════════════════════════");
    console.log("📧 Email:    ", admin.email);
    console.log("👤 Username: ", admin.username);
    console.log("🔑 Password: lycoshoster@TOH2026");
    console.log("🛡️  Role:     ", admin.role);
    console.log("🆔 ID:       ", admin.id);
    console.log("═══════════════════════════════════════════");
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

createSuperAdmin();
