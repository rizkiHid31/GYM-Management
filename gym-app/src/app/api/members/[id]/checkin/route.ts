import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const logs = await prisma.checkInLog.findMany({
    where: { memberId: Number(id) },
    orderBy: { scannedAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ success: true, data: logs });
}
