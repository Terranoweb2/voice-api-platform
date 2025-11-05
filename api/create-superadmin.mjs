import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const password = "lycoshoster@TOH2026";
  const hash = await bcrypt.hash(password, 10);
  
  const admin = await prisma.admin.create({
    data: {
      username: "Admin",
      email: "evangelistetoh@gmail.com",
      passwordHash: hash,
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
  console.log("✅ SUPER ADMINISTRATEUR CRÉÉ!");
  console.log("═══════════════════════════════════════════");
  console.log("📧 Email:    ", admin.email);
  console.log("👤 Username: ", admin.username);
  console.log("🔑 Password:  lycoshoster@TOH2026");
  console.log("🛡️  Role:     ", admin.role);
  console.log("═══════════════════════════════════════════");
  console.log("");
  console.log("Accédez à: http://72.61.166.218/admin/login");
  
  await prisma.$disconnect();
}

main().catch(console.error);
