"use client";

import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle } from "lucide-react";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";

interface CheckInLog {
  id: number;
  scannedAt: string;
  accessGranted: boolean;
  denialReason: string | null;
}

interface Membership {
  id: number;
  endDate: string | null;
  remainingVisits: number | null;
  pricePaid: number;
  discountAmount: number;
  paymentMethod: string;
  isActive: boolean;
  createdAt: string;
  package: { name: string; type: string };
}

interface Props {
  open: boolean;
  onClose: () => void;
  member: { id: number; name: string; phone: string | null; email: string | null } | null;
}

export function MemberDetailSheet({ open, onClose, member }: Props) {
  const [logs, setLogs] = useState<CheckInLog[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !member) return;
    setLoading(true);
    Promise.all([
      fetch(`/api/members/${member.id}/checkin`).then((r) => r.json()),
      fetch(`/api/members/${member.id}`).then((r) => r.json()),
    ]).then(([logsData, memberData]) => {
      setLogs(logsData.data || []);
      setMemberships(memberData.data?.memberships || []);
      setLoading(false);
    });
  }, [open, member]);

  if (!member) return null;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{member.name}</SheetTitle>
        </SheetHeader>

        {/* Info member */}
        <div className="mt-4 space-y-1 text-sm text-muted-foreground border-b pb-4">
          {member.phone && <p>HP: {member.phone}</p>}
          {member.email && <p>Email: {member.email}</p>}
        </div>

        {/* Riwayat Membership */}
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Riwayat Membership</h3>
          {memberships.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada membership.</p>
          ) : (
            <div className="space-y-2">
              {memberships.map((ms) => (
                <div key={ms.id} className="border rounded p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{ms.package.name}</span>
                    <Badge variant={ms.isActive ? "default" : "secondary"}>
                      {ms.isActive ? "Aktif" : "Tidak Aktif"}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mt-1">
                    Bayar: {formatRupiah(ms.pricePaid)}
                    {ms.discountAmount > 0 && ` (diskon ${formatRupiah(ms.discountAmount)})`}
                    {" · "}{ms.paymentMethod}
                  </p>
                  <p className="text-muted-foreground">
                    Daftar: {formatDate(ms.createdAt)}
                    {ms.endDate && ` · Sampai: ${formatDate(ms.endDate)}`}
                    {ms.remainingVisits !== null && ` · Sisa: ${ms.remainingVisits} visit`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Log Check-in */}
        <div className="mt-6">
          <h3 className="font-semibold mb-2">Log Check-in (50 terakhir)</h3>
          {loading ? (
            <p className="text-sm text-muted-foreground">Memuat...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada check-in.</p>
          ) : (
            <div className="divide-y border rounded">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center gap-3 p-2">
                  {log.accessGranted
                    ? <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    : <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />}
                  <div className="flex-1 text-sm">
                    <span>{log.accessGranted ? "Masuk" : "Ditolak"}</span>
                    {!log.accessGranted && log.denialReason && (
                      <span className="text-red-500 ml-1">— {log.denialReason}</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDateTime(log.scannedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
