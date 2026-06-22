import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateTransactionCode } from "@/lib/format";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const transactions = await prisma.transaction.findMany({
    where: {
      ...(from && to ? { createdAt: { gte: new Date(from), lte: new Date(to) } } : {}),
    },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: transactions });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { items, paymentMethod, notes } = body;

  // Validasi stok
  for (const item of items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product || product.stock < item.quantity) {
      return NextResponse.json(
        { success: false, error: `Stok ${product?.name ?? "produk"} tidak cukup` },
        { status: 400 }
      );
    }
  }

  const totalAmount = items.reduce(
    (sum: number, item: { unitPrice: number; quantity: number }) => sum + item.unitPrice * item.quantity,
    0
  );

  const transaction = await prisma.transaction.create({
    data: {
      transactionCode: generateTransactionCode(),
      totalAmount,
      paymentMethod: paymentMethod ?? "cash",
      notes,
      items: {
        create: items.map((item: { productId: number; quantity: number; unitPrice: number }) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.unitPrice * item.quantity,
        })),
      },
    },
    include: { items: { include: { product: true } } },
  });

  // Kurangi stok
  for (const item of items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    });
  }

  return NextResponse.json({ success: true, data: transaction });
}
