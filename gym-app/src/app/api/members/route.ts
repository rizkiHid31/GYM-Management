import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";

  const members = await prisma.member.findMany({
    where: {
      isActive: true,
      OR: [
        { name: { contains: search } },
        { phone: { contains: search } },
      ],
    },
    include: {
      memberships: {
        where: { isActive: true },
        include: { package: true, qrToken: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: members });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, phone, email, address, notes, photoUrl } = body;

  const member = await prisma.member.create({
    data: { name, phone, email, address, notes, photoUrl },
  });

  return NextResponse.json({ success: true, data: member });
}
