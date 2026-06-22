import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateQRBuffer } from "@/lib/qr";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const qrToken = await prisma.qRToken.findFirst({
    where: { memberId: Number(id), isActive: true },
    include: { member: true, membership: { include: { package: true } } },
  });

  if (!qrToken) {
    return NextResponse.json({ success: false, error: "QR tidak ditemukan" }, { status: 404 });
  }

  const buffer = await generateQRBuffer(qrToken.token);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="qr-${qrToken.member.name}.png"`,
    },
  });
}
