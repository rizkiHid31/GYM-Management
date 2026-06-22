"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download } from "lucide-react";
import { formatRupiah, formatDate, formatDateTime } from "@/lib/format";
import { toast } from "sonner";

interface WalkIn {
  id: number;
  createdAt: string;
  name: string;
  phone: string | null;
  email: string | null;
  amount: number;
  paymentMethod: string;
  notes: string | null;
}

interface FinanceData {
  summary: {
    totalMembership: number;
    totalPOS: number;
    totalWalkIn: number;
    total: number;
  };
  membershipPayments: Array<{
    id: number;
    createdAt: string;
    pricePaid: number;
    discountAmount: number;
    paymentMethod: string;
    member: { name: string };
    package: { name: string };
  }>;
  posTransactions: Array<{
    id: number;
    createdAt: string;
    transactionCode: string;
    totalAmount: number;
    paymentMethod: string;
    items: Array<{ product: { name: string }; quantity: number }>;
  }>;
  walkIns: WalkIn[];
}

export default function FinancePage() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const today = now.toISOString().slice(0, 10);

  const [from, setFrom] = useState(firstDay);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<FinanceData | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    setLoading(true);
    const res = await fetch(`/api/finance?from=${from}&to=${to}T23:59:59`);
    const json = await res.json();
    setData(json.data);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, [from, to]);

  async function exportExcel() {
    const res = await fetch(`/api/finance/export?from=${from}&to=${to}T23:59:59`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-${from}-${to}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Laporan diunduh.");
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Data Keuangan</h1>
        <Button onClick={exportExcel} variant="outline">
          <Download className="h-4 w-4 mr-1" /> Export Excel
        </Button>
      </div>

      <div className="flex gap-3 mb-6">
        <div>
          <label className="text-sm text-muted-foreground">Dari</label>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="text-sm text-muted-foreground">Sampai</label>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {loading ? <p className="text-muted-foreground">Memuat...</p> : data ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">Membership</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold text-green-600">{formatRupiah(data.summary.totalMembership)}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">POS</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold text-blue-600">{formatRupiah(data.summary.totalPOS)}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">Walk-in</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold text-yellow-600">{formatRupiah(data.summary.totalWalkIn)}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">Total</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold">{formatRupiah(data.summary.total)}</p></CardContent>
            </Card>
          </div>

          <Tabs defaultValue="membership">
            <TabsList>
              <TabsTrigger value="membership">Membership ({data.membershipPayments.length})</TabsTrigger>
              <TabsTrigger value="pos">POS ({data.posTransactions.length})</TabsTrigger>
              <TabsTrigger value="walkin">Walk-in ({data.walkIns.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="membership">
              <div className="divide-y border rounded-lg mt-2">
                {data.membershipPayments.length === 0 ? (
                  <p className="p-4 text-muted-foreground text-sm">Tidak ada data.</p>
                ) : data.membershipPayments.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-3">
                    <div>
                      <p className="font-medium">{m.member.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {m.package.name} · {formatDate(m.createdAt)} · {m.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatRupiah(m.pricePaid)}</p>
                      {m.discountAmount > 0 && <p className="text-xs text-muted-foreground">Diskon: {formatRupiah(m.discountAmount)}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="pos">
              <div className="divide-y border rounded-lg mt-2">
                {data.posTransactions.length === 0 ? (
                  <p className="p-4 text-muted-foreground text-sm">Tidak ada data.</p>
                ) : data.posTransactions.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3">
                    <div>
                      <p className="font-medium">{t.transactionCode}</p>
                      <p className="text-sm text-muted-foreground">
                        {t.items.map((i) => `${i.product.name} (${i.quantity}x)`).join(", ")} · {formatDate(t.createdAt)}
                      </p>
                    </div>
                    <p className="font-semibold">{formatRupiah(t.totalAmount)}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="walkin">
              <div className="divide-y border rounded-lg mt-2">
                {data.walkIns.length === 0 ? (
                  <p className="p-4 text-muted-foreground text-sm">Tidak ada data.</p>
                ) : data.walkIns.map((w) => (
                  <div key={w.id} className="flex items-center justify-between p-3">
                    <div>
                      <p className="font-medium">{w.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {w.phone ?? "—"} · {formatDateTime(w.createdAt)} · {w.paymentMethod}
                        {w.notes && ` · ${w.notes}`}
                      </p>
                    </div>
                    <p className="font-semibold">{formatRupiah(w.amount)}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </>
      ) : null}
    </div>
  );
}
