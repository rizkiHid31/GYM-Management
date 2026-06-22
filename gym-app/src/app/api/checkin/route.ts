import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const memberId = searchParams.get("memberId");

  const logs = await prisma.checkInLog.findMany({
    where: {
      ...(from && to ? { scannedAt: { gte: new Date(from), lte: new Date(to) } } : {}),
      ...(memberId ? { memberId: Number(memberId) } : {}),
    },
    include: {
      member: true,
      session: true,
    },
    orderBy: { scannedAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ success: true, data: logs });
}
