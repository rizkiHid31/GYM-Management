import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const member = await prisma.member.findUnique({
    where: { id: Number(id) },
    include: {
      memberships: {
        include: { package: true, qrToken: true },
        orderBy: { createdAt: "desc" },
      },
      checkInLogs: { orderBy: { scannedAt: "desc" }, take: 20 },
    },
  });
  if (!member) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: member });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { name, phone, email, address, notes, photoUrl } = body;

  const member = await prisma.member.update({
    where: { id: Number(id) },
    data: { name, phone, email, address, notes, photoUrl },
  });
  return NextResponse.json({ success: true, data: member });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.member.update({ where: { id: Number(id) }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
