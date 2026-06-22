import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ success: true, data: products });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, category, price, stock } = body;
  const product = await prisma.product.create({
    data: { name, category, price, stock },
  });
  return NextResponse.json({ success: true, data: product });
}
