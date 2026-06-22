"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, ShoppingCart, TrendingUp, PersonStanding } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { WalkInDialog } from "@/components/members/walkin-dialog";

interface Stats {
  totalMembers: number;
  activeMembers: number;
  checkInsToday: number;
  walkInsToday: number;
  membershipRevenueToday: number;
  posRevenueToday: number;
  walkInRevenueToday: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [showWalkIn, setShowWalkIn] = useState(false);

  async function fetchStats() {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) return;
      const text = await res.text();
      if (!text) return;
      const data = JSON.parse(text);
      if (data.success) setStats(data.data);
    } catch (e) {
      console.error("fetchStats error:", e);
    }
  }

  useEffect(() => { fetchStats(); }, []);

  const cards = stats ? [
    { title: "Total Member", value: stats.totalMembers, icon: Users, color: "text-blue-600" },
    { title: "Member Aktif", value: stats.activeMembers, icon: UserCheck, color: "text-green-600" },
    { title: "Check-in Hari Ini", value: stats.checkInsToday, icon: TrendingUp, color: "text-purple-600" },
    { title: "Walk-in Hari Ini", value: `${stats.walkInsToday} orang`, icon: PersonStanding, color: "text-yellow-600" },

    { title: "Pemasukan Membership", value: formatRupiah(stats.membershipRevenueToday), icon: ShoppingCart, color: "text-orange-600" },
    { title: "Pemasukan POS", value: formatRupiah(stats.posRevenueToday), icon: ShoppingCart, color: "text-teal-600" },
    { title: "Pemasukan Walk-in", value: formatRupiah(stats.walkInRevenueToday), icon: ShoppingCart, color: "text-yellow-600" },
  ] : [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Button onClick={() => setShowWalkIn(true)} variant="outline">
          <PersonStanding className="h-4 w-4 mr-1" /> Catat Walk-in
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {!stats ? (
          <p className="text-muted-foreground col-span-3">Memuat...</p>
        ) : cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <WalkInDialog
        open={showWalkIn}
        onClose={() => setShowWalkIn(false)}
        onSaved={fetchStats}
      />
    </div>
  );
}
