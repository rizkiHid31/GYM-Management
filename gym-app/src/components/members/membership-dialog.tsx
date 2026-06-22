"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/format";

interface Package {
  id: number;
  name: string;
  type: string;
  price: number;
  durationDays: number | null;
  visitCount: number | null;
}

interface Discount {
  id: number;
  name: string;
  type: string;
  value: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  member: { id: number; name: string } | null;
  onSaved: () => void;
}

export function MembershipDialog({ open, onClose, member, onSaved }: Props) {
  const [packages, setPackages] = useState<Package[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<Package | null>(null);
  const [selectedDiscount, setSelectedDiscount] = useState<Discount | null>(null);
  const [manualDiscount, setManualDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      Promise.all([
        fetch("/api/packages").then((r) => r.json()),
        fetch("/api/discounts").then((r) => r.json()),
      ]).then(([pkgData, discData]) => {
        setPackages(pkgData.data || []);
        setDiscounts(discData.data || []);
      });
      setSelectedPkg(null);
      setSelectedDiscount(null);
      setManualDiscount(0);
      setNotes("");
    }
  }, [open]);

  function calcDiscount(pkg: Package | null, disc: Discount | null, manual: number): number {
    if (!pkg) return 0;
    if (disc) {
      return disc.type === "percentage"
        ? Math.round((pkg.price * disc.value) / 100)
        : disc.value;
    }
    return manual;
  }

  const discountAmount = calcDiscount(selectedPkg, selectedDiscount, manualDiscount);
  const finalPrice = selectedPkg ? Math.max(0, selectedPkg.price - discountAmount) : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPkg || !member) return;
    setLoading(true);
    const res = await fetch(`/api/members/${member.id}/membership`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        packageId: selectedPkg.id,
        pricePaid: finalPrice,
        discountAmount,
        paymentMethod,
        notes,
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Membership berhasil didaftarkan. QR baru tersedia.");
      onSaved();
      onClose();
    } else {
      toast.error("Gagal mendaftarkan membership.");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Daftarkan Membership — {member?.name}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Paket Membership *</Label>
            <Select onValueChange={(v) => v && setSelectedPkg(packages.find((p) => p.id === Number(v)) || null)}>
              <SelectTrigger><SelectValue placeholder="Pilih paket..." /></SelectTrigger>
              <SelectContent>
                {packages.map((pkg) => (
                  <SelectItem key={pkg.id} value={String(pkg.id)}>
                    {pkg.name} — {formatRupiah(pkg.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedPkg && (
            <div className="bg-muted rounded p-3 text-sm">
              <p>Harga: <strong>{formatRupiah(selectedPkg.price)}</strong></p>
              {selectedPkg.type === "monthly" && <p>Durasi: {selectedPkg.durationDays} hari</p>}
              {selectedPkg.type === "visit" && <p>Kunjungan: {selectedPkg.visitCount}x</p>}
            </div>
          )}

          {/* Promo */}
          <div>
            <Label>Promo (opsional)</Label>
            <Select
              value={selectedDiscount ? String(selectedDiscount.id) : "none"}
              onValueChange={(v) => {
                if (!v || v === "none") { setSelectedDiscount(null); return; }
                setSelectedDiscount(discounts.find((d) => d.id === Number(v)) || null);
                setManualDiscount(0);
              }}
            >
              <SelectTrigger><SelectValue placeholder="Pilih promo..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Tanpa promo</SelectItem>
                {discounts.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name} — {d.type === "percentage" ? `${d.value}%` : formatRupiah(d.value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Diskon manual (jika tidak pakai promo) */}
          {!selectedDiscount && (
            <div>
              <Label>Diskon Manual (Rp)</Label>
              <Input
                type="number"
                min={0}
                value={manualDiscount}
                onChange={(e) => setManualDiscount(Number(e.target.value))}
              />
            </div>
          )}

          <div>
            <Label>Metode Pembayaran</Label>
            <Select value={paymentMethod} onValueChange={(v) => v && setPaymentMethod(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
                <SelectItem value="qris">QRIS</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Catatan</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          {selectedPkg && (
            <div className="text-right text-sm space-y-0.5">
              {discountAmount > 0 && (
                <p className="text-muted-foreground">Diskon: -{formatRupiah(discountAmount)}</p>
              )}
              <p className="font-semibold text-base">Total: {formatRupiah(finalPrice)}</p>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={loading || !selectedPkg}>
              {loading ? "Menyimpan..." : "Daftarkan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
