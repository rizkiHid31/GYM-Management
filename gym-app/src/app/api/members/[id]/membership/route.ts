import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateToken } from "@/lib/qr";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const memberId = Number(id);
  const body = await req.json();
  const { packageId, pricePaid, discountAmount, paymentMethod, notes } = body;

  const pkg = await prisma.membershipPackage.findUnique({ where: { id: packageId } });
  if (!pkg) return NextResponse.json({ success: false, error: "Paket tidak ditemukan" }, { status: 404 });

  // Nonaktifkan membership & token lama
  await prisma.memberMembership.updateMany({
    where: { memberId, isActive: true },
    data: { isActive: false },
  });
  await prisma.qRToken.updateMany({
    where: { memberId, isActive: true },
    data: { isActive: false, revokedAt: new Date() },
  });

  const startDate = new Date();
  const endDate = pkg.type === "monthly" && pkg.durationDays
    ? new Date(startDate.getTime() + pkg.durationDays * 86400000)
    : null;

  const membership = await prisma.memberMembership.create({
    data: {
      memberId,
      packageId,
      startDate,
      endDate,
      remainingVisits: pkg.type === "visit" ? pkg.visitCount : null,
      pricePaid: pricePaid ?? pkg.price,
      discountAmount: discountAmount ?? 0,
      paymentMethod: paymentMethod ?? "cash",
      notes,
    },
  });

  const token = generateToken();
  const qrToken = await prisma.qRToken.create({
    data: { token, memberId, membershipId: membership.id },
  });

  return NextResponse.json({ success: true, data: { membership, qrToken } });
}
