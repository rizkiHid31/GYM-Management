import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  await prisma.qRToken.updateMany({
    where: { memberId: Number(id), isActive: true },
    data: { isActive: false, revokedAt: new Date() },
  });
  await prisma.memberMembership.updateMany({
    where: { memberId: Number(id), isActive: true },
    data: { isActive: false },
  });

  return NextResponse.json({ success: true });
}
