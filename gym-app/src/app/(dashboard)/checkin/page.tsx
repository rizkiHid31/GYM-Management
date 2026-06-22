"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface CheckInLog {
  id: number;
  scannedAt: string;
  accessGranted: boolean;
  denialReason: string | null;
  member: { name: string; phone: string | null };
  session: { isActive: boolean; expiresAt: string } | null;
}

export default function CheckInPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [logs, setLogs] = useState<CheckInLog[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchLogs() {
    setLoading(true);
    const res = await fetch(`/api/checkin?from=${from}&to=${to}T23:59:59`);
    const data = await res.json();
    setLogs(data.data || []);
    setLoading(false);
  }

  useEffect(() => { fetchLogs(); }, [from, to]);

  const granted = logs.filter((l) => l.accessGranted).length;
  const denied = logs.filter((l) => !l.accessGranted).length;
  const uniqueMembers = new Set(logs.filter((l) => l.accessGranted).map((l) => l.member.name)).size;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Log Check-in</h1>
        <Button variant="outline" size="sm" onClick={fetchLogs}>
          <RefreshCw className="h-4 w-4 mr-1" /> Refresh
        </Button>
      </div>

      {/* Filter */}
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

      {/* Ringkasan */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Scan</p>
            <p className="text-2xl font-bold">{logs.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Member Unik</p>
            <p className="text-2xl font-bold text-green-600">{uniqueMembers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Ditolak</p>
            <p className="text-2xl font-bold text-red-500">{denied}</p>
          </CardContent>
        </Card>
      </div>

      {/* Log List */}
      {loading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : logs.length === 0 ? (
        <p className="text-muted-foreground">Tidak ada log untuk periode ini.</p>
      ) : (
        <div className="divide-y border rounded-lg">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-4 p-3">
              {log.accessGranted ? (
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              )}

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{log.member.name}</span>
                  {log.session && !log.session.isActive ? (
                    <Badge variant="secondary" className="text-xs">Re-entry</Badge>
                  ) : log.accessGranted ? (
                    <Badge variant="default" className="text-xs">Masuk</Badge>
                  ) : null}
                </div>
                {!log.accessGranted && log.denialReason && (
                  <p className="text-xs text-red-500">{log.denialReason}</p>
                )}
                {log.member.phone && (
                  <p className="text-xs text-muted-foreground">{log.member.phone}</p>
                )}
              </div>

              <span className="text-sm text-muted-foreground text-right flex-shrink-0">
                {formatDateTime(log.scannedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
