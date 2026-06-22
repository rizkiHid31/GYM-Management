import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const [opHours, settings] = await Promise.all([
    prisma.operationalHour.findMany({ orderBy: { dayOfWeek: "asc" } }),
    prisma.appSetting.findMany(),
  ]);

  const gymName = settings.find((s) => s.key === "gym_name")?.value ?? "";
  return NextResponse.json({ success: true, data: { opHours, gymName } });
}

export async function POST(req: NextRequest) {
  const { gymName, opHours } = await req.json();

  await prisma.appSetting.upsert({
    where: { key: "gym_name" },
    update: { value: gymName },
    create: { key: "gym_name", value: gymName },
  });

  for (const hour of opHours) {
    await prisma.operationalHour.update({
      where: { id: hour.id },
      data: { openTime: hour.openTime, closeTime: hour.closeTime, isClosed: hour.isClosed },
    });
  }

  return NextResponse.json({ success: true });
}
