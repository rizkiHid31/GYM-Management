import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import ExcelJS from "exceljs";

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

  const workbook = new ExcelJS.Workbook();

  // Sheet 1: Membership
  const msSheet = workbook.addWorksheet("Membership");
  msSheet.addRow(["Tanggal", "Member", "Paket", "Harga Normal", "Diskon", "Dibayar", "Metode"]);
  msSheet.getRow(1).font = { bold: true };
  for (const m of membershipPayments) {
    msSheet.addRow([
      new Date(m.createdAt).toLocaleDateString("id-ID"),
      m.member.name, m.package.name,
      m.package.price, m.discountAmount, m.pricePaid, m.paymentMethod,
    ]);
  }

  // Sheet 2: POS
  const posSheet = workbook.addWorksheet("POS");
  posSheet.addRow(["Tanggal", "Kode Transaksi", "Item", "Total", "Metode"]);
  posSheet.getRow(1).font = { bold: true };
  for (const t of posTransactions) {
    const itemNames = t.items.map((i) => `${i.product.name} (${i.quantity}x)`).join(", ");
    posSheet.addRow([
      new Date(t.createdAt).toLocaleDateString("id-ID"),
      t.transactionCode, itemNames, t.totalAmount, t.paymentMethod,
    ]);
  }

  // Sheet 3: Walk-in
  const walkInSheet = workbook.addWorksheet("Walk-in");
  walkInSheet.addRow(["Tanggal", "Jam", "Nama", "HP", "Email", "Nominal", "Metode", "Catatan"]);
  walkInSheet.getRow(1).font = { bold: true };
  for (const w of walkIns) {
    const d = new Date(w.createdAt);
    walkInSheet.addRow([
      d.toLocaleDateString("id-ID"),
      d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      w.name, w.phone ?? "", w.email ?? "", w.amount, w.paymentMethod, w.notes ?? "",
    ]);
  }

  // Sheet 4: Ringkasan
  const summarySheet = workbook.addWorksheet("Ringkasan");
  const totalMembership = membershipPayments.reduce((s, m) => s + m.pricePaid, 0);
  const totalPOS = posTransactions.reduce((s, t) => s + t.totalAmount, 0);
  const totalWalkIn = walkIns.reduce((s, w) => s + w.amount, 0);
  summarySheet.addRow(["Kategori", "Total"]);
  summarySheet.getRow(1).font = { bold: true };
  summarySheet.addRow(["Membership", totalMembership]);
  summarySheet.addRow(["POS", totalPOS]);
  summarySheet.addRow(["Walk-in", totalWalkIn]);
  summarySheet.addRow(["Total", totalMembership + totalPOS + totalWalkIn]);

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="laporan-${from.slice(0, 10)}-${to.slice(0, 10)}.xlsx"`,
    },
  });
}
