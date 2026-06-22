import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);

async function main() {
  // Admin default
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: { username: "admin", password: hashedPassword },
  });

  // Jam operasional default
  const days = [0, 1, 2, 3, 4, 5, 6];
  for (const day of days) {
    const existing = await prisma.operationalHour.findFirst({ where: { dayOfWeek: day } });
    if (!existing) {
      await prisma.operationalHour.create({
        data: { dayOfWeek: day, openTime: "06:00", closeTime: "22:00", isClosed: false },
      });
    }
  }

  // App settings default
  const settings = [
    { key: "gym_name", value: "Gym Management" },
    { key: "gym_address", value: "" },
    { key: "gym_phone", value: "" },
  ];
  for (const setting of settings) {
    await prisma.appSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // Paket membership default
  const packages = [
    { name: "1 Bulan", type: "monthly", durationDays: 30, price: 150000 },
    { name: "3 Bulan", type: "monthly", durationDays: 90, price: 400000 },
    { name: "6 Bulan", type: "monthly", durationDays: 180, price: 750000 },
    { name: "1 Tahun", type: "monthly", durationDays: 365, price: 1400000 },
    { name: "10 Visit", type: "visit", visitCount: 10, price: 100000 },
    { name: "20 Visit", type: "visit", visitCount: 20, price: 180000 },
  ];
  for (const pkg of packages) {
    const existing = await prisma.membershipPackage.findFirst({ where: { name: pkg.name } });
    if (!existing) {
      await prisma.membershipPackage.create({ data: pkg });
    }
  }

  console.log("✓ Seed berhasil.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
