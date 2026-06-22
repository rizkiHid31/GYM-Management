"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QrCode, CheckCircle, XCircle } from "lucide-react";

interface ScanResult {
  access: "granted" | "denied";
  member?: string;
  reason?: string;
  isNewSession?: boolean;
}

export default function ScanSimulatorPage() {
  const [token, setToken] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/door/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6">Simulasi Scan QR Pintu</h1>
      <p className="text-sm text-muted-foreground mb-4">
        Fitur ini mensimulasikan scanner di pintu. Masukkan token QR untuk test validasi.
        Saat hardware sudah terpasang, scanner Raspberry Pi akan memanggil API yang sama.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" /> Input Token QR
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="space-y-3">
            <Input
              placeholder="GYM-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Memvalidasi..." : "Scan"}
            </Button>
          </form>

          {result && (
            <div className={`mt-4 p-4 rounded-lg flex items-start gap-3 ${result.access === "granted" ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
              {result.access === "granted" ? (
                <CheckCircle className="h-6 w-6 text-green-600 mt-0.5" />
              ) : (
                <XCircle className="h-6 w-6 text-red-600 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">
                  {result.access === "granted" ? "AKSES DIBERIKAN" : "AKSES DITOLAK"}
                </p>
                {result.member && <p className="text-sm">Member: {result.member}</p>}
                {result.isNewSession !== undefined && (
                  <Badge variant={result.isNewSession ? "default" : "secondary"} className="mt-1">
                    {result.isNewSession ? "Sesi baru" : "Re-entry (sesi aktif)"}
                  </Badge>
                )}
                {result.reason && <p className="text-sm text-red-600 mt-1">{result.reason}</p>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
