import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcrypt";

export async function seedUsers(prisma: PrismaClient) {
  const passwordHash = async (pwd: string) => await bcrypt.hash(pwd, 10);

  await prisma.user.upsert({
    where: { email: "superadmin@example.com" },
    update: { isActive: true },
    create: {
      email: "superadmin@example.com",
      username: "superadmin",
      name: "Super Admin",
      password: await passwordHash("superadmin123"),
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { isActive: true },
    create: {
      email: "admin@example.com",
      username: "admin",
      name: "Admin",
      password: await passwordHash("admin123"),
      role: "ADMIN",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "contentadmin@example.com" },
    update: { isActive: true },
    create: {
      email: "contentadmin@example.com",
      username: "contentadmin",
      name: "Content Admin",
      password: await passwordHash("contentadmin123"),
      role: "CONTENT_ADMIN",
      isActive: true,
    },
  });
}
