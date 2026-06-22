"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Download, Ban, RefreshCw, Trash2, Info, Tag } from "lucide-react";
import { formatDate } from "@/lib/format";
import { MemberFormDialog } from "@/components/members/member-form-dialog";
import { MembershipDialog } from "@/components/members/membership-dialog";
import { MemberDetailSheet } from "@/components/members/member-detail-sheet";
import { PromoDialog } from "@/components/members/promo-dialog";
import { toast } from "sonner";

interface Member {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  memberships: Array<{
    id: number;
    endDate: string | null;
    remainingVisits: number | null;
    pricePaid: number;
    isActive: boolean;
    package: { name: string; type: string };
    qrToken: { isActive: boolean } | null;
  }>;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [membershipMember, setMembershipMember] = useState<Member | null>(null);
  const [detailMember, setDetailMember] = useState<Member | null>(null);

  async function fetchMembers() {
    setLoading(true);
    const res = await fetch(`/api/members?search=${search}`);
    const data = await res.json();
    setMembers(data.data || []);
    setLoading(false);
  }

  useEffect(() => { fetchMembers(); }, [search]);

  async function downloadQR(member: Member) {
    const res = await fetch(`/api/members/${member.id}/qr`);
    if (!res.ok) { toast.error("QR tidak tersedia — daftarkan membership dulu."); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-${member.name}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function revokeAccess(member: Member) {
    if (!confirm(`Cabut akses QR untuk ${member.name}?`)) return;
    await fetch(`/api/members/${member.id}/revoke`, { method: "POST" });
    toast.success("Akses dicabut.");
    fetchMembers();
  }

  async function deleteMember(member: Member) {
    if (!confirm(`Hapus member ${member.name}? Data tidak bisa dikembalikan.`)) return;
    await fetch(`/api/members/${member.id}`, { method: "DELETE" });
    toast.success("Member dihapus.");
    fetchMembers();
  }

  function getMembershipStatus(member: Member) {
    const ms = member.memberships[0];
    if (!ms || !ms.isActive) return { label: "Tidak Aktif", color: "destructive" as const };
    if (ms.package.type === "monthly" && ms.endDate) {
      if (new Date(ms.endDate) < new Date()) return { label: "Expired", color: "destructive" as const };
      return { label: `s/d ${formatDate(ms.endDate)}`, color: "default" as const };
    }
    if (ms.package.type === "visit") {
      if ((ms.remainingVisits ?? 0) <= 0) return { label: "Visit Habis", color: "destructive" as const };
      return { label: `${ms.remainingVisits} visit`, color: "secondary" as const };
    }
    return { label: "Tidak Aktif", color: "destructive" as const };
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Member</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowPromo(true)}>
            <Tag className="h-4 w-4 mr-1" /> Kelola Promo
          </Button>
          <Button onClick={() => { setEditMember(null); setShowForm(true); }}>
            <Plus className="h-4 w-4 mr-1" /> Tambah Member
          </Button>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama atau nomor HP..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : members.length === 0 ? (
        <p className="text-muted-foreground">Tidak ada member ditemukan.</p>
      ) : (
        <div className="grid gap-3">
          {members.map((member) => {
            const status = getMembershipStatus(member);
            const ms = member.memberships[0];
            return (
              <Card key={member.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold">{member.name}</span>
                      <Badge variant={status.color}>{status.label}</Badge>
                      {ms && <span className="text-sm text-muted-foreground">— {ms.package.name}</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {member.phone ?? "—"}{member.email ? ` · ${member.email}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap justify-end">
                    <Button size="sm" variant="outline" onClick={() => setDetailMember(member)}>
                      <Info className="h-3 w-3 mr-1" /> Detail
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setEditMember(member); setShowForm(true); }}>
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setMembershipMember(member)}>
                      <RefreshCw className="h-3 w-3 mr-1" /> Membership
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => downloadQR(member)}>
                      <Download className="h-3 w-3 mr-1" /> QR
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => revokeAccess(member)}>
                      <Ban className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => deleteMember(member)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <MemberFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        member={editMember}
        onSaved={fetchMembers}
      />
      <MembershipDialog
        open={!!membershipMember}
        onClose={() => setMembershipMember(null)}
        member={membershipMember}
        onSaved={fetchMembers}
      />
      <MemberDetailSheet
        open={!!detailMember}
        onClose={() => setDetailMember(null)}
        member={detailMember}
      />
      <PromoDialog
        open={showPromo}
        onClose={() => setShowPromo(false)}
      />
    </div>
  );
}
