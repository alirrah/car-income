import { PrismaClient, Permission } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("admin123", 12);

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      name: "مدیر سیستم",
      username: "admin",
      passwordHash,
      driverPercent: 16,
      permissions: [
        Permission.VIEW_OWN_WORK,
        Permission.VIEW_ALL_WORK,
        Permission.MANAGE_LOADS,
        Permission.MANAGE_EXPENSES,
        Permission.VIEW_USERS,
        Permission.MANAGE_USERS,
        Permission.MANAGE_VEHICLES,
      ],
    },
  });

  console.log("Seed completed. Admin user: admin / admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
