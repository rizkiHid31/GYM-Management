import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const discounts = await prisma.discount.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: discounts });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, type, value, startDate, endDate } = body;
  const discount = await prisma.discount.create({
    data: {
      name,
      type,
      value: Number(value),
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
    },
  });
  return NextResponse.json({ success: true, data: discount });
}
