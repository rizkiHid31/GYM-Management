import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalMembers, activeMembers, checkInsToday, membershipRevenue, posRevenue] =
      await Promise.all([
        prisma.member.count({ where: { isActive: true } }),
        prisma.memberMembership.count({
          where: {
            isActive: true,
            OR: [{ endDate: { gte: new Date() } }, { remainingVisits: { gt: 0 } }],
          },
        }),
        prisma.checkInSession.count({ where: { startedAt: { gte: today, lt: tomorrow } } }),
        prisma.memberMembership.aggregate({
          _sum: { pricePaid: true },
          where: { createdAt: { gte: today, lt: tomorrow } },
        }),
        prisma.transaction.aggregate({
          _sum: { totalAmount: true },
          where: { createdAt: { gte: today, lt: tomorrow } },
        }),
      ]);

    const walkIns = await prisma.walkIn.findMany({
      where: { createdAt: { gte: today, lt: tomorrow } },
    });
    const walkInsToday = walkIns.length;
    const walkInRevenueToday = walkIns.reduce((sum, w) => sum + w.amount, 0);

    return NextResponse.json({
      success: true,
      data: {
        totalMembers,
        activeMembers,
        checkInsToday,
        walkInsToday,
        membershipRevenueToday: membershipRevenue._sum.pricePaid ?? 0,
        posRevenueToday: posRevenue._sum.totalAmount ?? 0,
        walkInRevenueToday,
      },
    });
  } catch (err) {
    console.error("[dashboard]", err);
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
