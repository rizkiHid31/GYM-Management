import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const packages = await prisma.membershipPackage.findMany({
    where: { isActive: true },
    orderBy: [{ type: "asc" }, { price: "asc" }],
  });
  return NextResponse.json({ success: true, data: packages });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, type, durationDays, visitCount, price, description } = body;
  const pkg = await prisma.membershipPackage.create({
    data: { name, type, durationDays, visitCount, price, description },
  });
  return NextResponse.json({ success: true, data: pkg });
}
