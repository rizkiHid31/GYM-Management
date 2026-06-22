"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

interface OpHour {
  id: number;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export default function SettingsPage() {
  const [opHours, setOpHours] = useState<OpHour[]>([]);
  const [gymName, setGymName] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchSettings() {
    const res = await fetch("/api/settings");
    const data = await res.json();
    setOpHours(data.data?.opHours || []);
    setGymName(data.data?.gymName || "");
  }

  useEffect(() => { fetchSettings(); }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gymName, opHours }),
    });
    toast.success("Pengaturan disimpan.");
    setLoading(false);
  }

  function updateHour(dayOfWeek: number, field: keyof OpHour, value: string | boolean) {
    setOpHours((prev) =>
      prev.map((h) => (h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h))
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Pengaturan</h1>

      <form onSubmit={saveSettings} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Informasi Gym</CardTitle></CardHeader>
          <CardContent>
            <Label>Nama Gym</Label>
            <Input value={gymName} onChange={(e) => setGymName(e.target.value)} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Jam Operasional</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {opHours.map((hour) => (
              <div key={hour.dayOfWeek} className="flex items-center gap-3">
                <span className="w-20 text-sm font-medium">{DAYS[hour.dayOfWeek]}</span>
                <input
                  type="checkbox"
                  checked={!hour.isClosed}
                  onChange={(e) => updateHour(hour.dayOfWeek, "isClosed", !e.target.checked)}
                  className="h-4 w-4"
                />
                {!hour.isClosed ? (
                  <>
                    <Input
                      type="time"
                      value={hour.openTime}
                      onChange={(e) => updateHour(hour.dayOfWeek, "openTime", e.target.value)}
                      className="w-32"
                    />
                    <span className="text-muted-foreground text-sm">s/d</span>
                    <Input
                      type="time"
                      value={hour.closeTime}
                      onChange={(e) => updateHour(hour.dayOfWeek, "closeTime", e.target.value)}
                      className="w-32"
                    />
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">Tutup</span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Button type="submit" disabled={loading}>
          {loading ? "Menyimpan..." : "Simpan Pengaturan"}
        </Button>
      </form>
    </div>
  );
}
