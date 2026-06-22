import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const walkIns = await prisma.walkIn.findMany({
      where: {
        ...(from && to ? { createdAt: { gte: new Date(from), lte: new Date(to) } } : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: walkIns });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, amount, paymentMethod, notes } = body;

    if (!name || !amount) {
      return NextResponse.json({ success: false, error: "Nama dan nominal wajib diisi." }, { status: 400 });
    }

    const walkIn = await prisma.walkIn.create({
      data: {
        name,
        phone: phone || null,
        email: email || null,
        amount: Number(amount),
        paymentMethod: paymentMethod || "cash",
        notes: notes || null,
      },
    });

    return NextResponse.json({ success: true, data: walkIn });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
