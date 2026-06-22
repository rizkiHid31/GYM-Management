import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { token } = await req.json();

  const qrToken = await prisma.qRToken.findUnique({
    where: { token },
    include: { membership: true, member: true },
  });

  if (!qrToken) {
    return NextResponse.json({ access: "denied", reason: "Token tidak ditemukan" });
  }
  if (!qrToken.isActive) {
    return NextResponse.json({ access: "denied", reason: "Token tidak aktif / dicabut" });
  }

  const membership = qrToken.membership;
  if (!membership.isActive) {
    return NextResponse.json({ access: "denied", reason: "Membership tidak aktif" });
  }

  // Cek expired (untuk monthly)
  if (membership.endDate && new Date() > membership.endDate) {
    return NextResponse.json({ access: "denied", reason: "Membership sudah expired" });
  }

  // Cek sisa visit (untuk per-visit)
  if (membership.remainingVisits !== null && membership.remainingVisits <= 0) {
    return NextResponse.json({ access: "denied", reason: "Sisa kunjungan habis" });
  }

  // Cek jam operasional
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const opHour = await prisma.operationalHour.findFirst({ where: { dayOfWeek } });
  if (opHour) {
    if (opHour.isClosed) {
      return NextResponse.json({ access: "denied", reason: "Gym sedang tutup" });
    }
    if (currentTime < opHour.openTime || currentTime > opHour.closeTime) {
      return NextResponse.json({ access: "denied", reason: "Di luar jam operasional" });
    }
  }

  // Cek apakah sudah ada sesi aktif hari ini
  const existingSession = await prisma.checkInSession.findFirst({
    where: {
      memberId: qrToken.memberId,
      isActive: true,
      expiresAt: { gte: now },
    },
  });

  let session = existingSession;

  if (!existingSession) {
    // Buat sesi baru
    const closeTime = opHour?.closeTime ?? "22:00";
    const [closeHour, closeMin] = closeTime.split(":").map(Number);
    const expiresAt = new Date(now);
    expiresAt.setHours(closeHour, closeMin, 0, 0);

    session = await prisma.checkInSession.create({
      data: {
        memberId: qrToken.memberId,
        tokenId: qrToken.id,
        expiresAt,
      },
    });

    // Kurangi sisa visit jika per-visit
    if (membership.remainingVisits !== null) {
      await prisma.memberMembership.update({
        where: { id: membership.id },
        data: { remainingVisits: { decrement: 1 } },
      });
    }
  }

  // Catat log check-in
  await prisma.checkInLog.create({
    data: {
      memberId: qrToken.memberId,
      tokenId: qrToken.id,
      sessionId: session?.id,
      accessGranted: true,
    },
  });

  return NextResponse.json({
    access: "granted",
    member: qrToken.member.name,
    isNewSession: !existingSession,
  });
}
