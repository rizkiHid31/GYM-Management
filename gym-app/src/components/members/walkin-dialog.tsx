"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/format";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  defaultAmount?: number;
}

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  amount: "",
  paymentMethod: "cash",
  notes: "",
};

export function WalkInDialog({ open, onClose, onSaved, defaultAmount = 0 }: Props) {
  const [form, setForm] = useState({ ...emptyForm, amount: defaultAmount ? String(defaultAmount) : "" });
  const [loading, setLoading] = useState(false);

  function handleClose() {
    setForm({ ...emptyForm, amount: defaultAmount ? String(defaultAmount) : "" });
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Nama wajib diisi."); return; }
    if (!form.amount || Number(form.amount) <= 0) { toast.error("Nominal harus diisi."); return; }

    setLoading(true);
    const res = await fetch("/api/walkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};

    if (data.success) {
      toast.success(`Walk-in ${form.name} — ${formatRupiah(Number(form.amount))} tercatat.`);
      onSaved?.();
      handleClose();
    } else {
      toast.error(data.error || "Gagal mencatat walk-in.");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Catat Walk-in Harian</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2">
          Pengunjung tanpa membership. Tidak mendapat QR code.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Data Customer */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Data Customer</p>
            <div>
              <Label>Nama *</Label>
              <Input
                placeholder="Nama lengkap"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>No. HP</Label>
              <Input
                placeholder="08xxxxxxxxxx"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="email@contoh.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <Separator />

          {/* Pembayaran */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pembayaran</p>
            <div>
              <Label>Nominal (Rp) *</Label>
              <Input
                type="number"
                min={0}
                placeholder="Contoh: 30000"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Metode Pembayaran</Label>
              <Select value={form.paymentMethod} onValueChange={(v) => v && setForm({ ...form, paymentMethod: v })}>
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
              <Input
                placeholder="Opsional"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          {form.name && form.amount && Number(form.amount) > 0 && (
            <div className="bg-muted rounded p-3 text-sm">
              <p className="font-medium">{form.name}</p>
              <p className="text-muted-foreground">
                Walk-in · {formatRupiah(Number(form.amount))} · {form.paymentMethod}
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>Batal</Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? "Menyimpan..." : "Catat Walk-in"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
