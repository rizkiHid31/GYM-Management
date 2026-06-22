import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from") || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const to = searchParams.get("to") || new Date().toISOString();

  const [membershipPayments, posTransactions, walkIns] = await Promise.all([
    prisma.memberMembership.findMany({
      where: { createdAt: { gte: new Date(from), lte: new Date(to) } },
      include: { member: true, package: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { createdAt: { gte: new Date(from), lte: new Date(to) } },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.walkIn.findMany({
      where: { createdAt: { gte: new Date(from), lte: new Date(to) } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalMembership = membershipPayments.reduce((sum, m) => sum + m.pricePaid, 0);
  const totalPOS = posTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
  const totalWalkIn = walkIns.reduce((sum, w) => sum + w.amount, 0);

  return NextResponse.json({
    success: true,
    data: {
      summary: {
        totalMembership,
        totalPOS,
        totalWalkIn,
        total: totalMembership + totalPOS + totalWalkIn,
      },
      membershipPayments,
      posTransactions,
      walkIns,
    },
  });
}
