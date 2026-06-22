"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah, formatDate } from "@/lib/format";

interface Discount {
  id: number;
  name: string;
  type: string;
  value: number;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

const emptyForm = { name: "", type: "percentage", value: "", startDate: "", endDate: "" };

export function PromoDialog({ open, onClose }: Props) {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function fetchDiscounts() {
    const res = await fetch("/api/discounts");
    const data = await res.json();
    setDiscounts(data.data || []);
  }

  useEffect(() => {
    if (open) { fetchDiscounts(); setShowForm(false); setForm(emptyForm); }
  }, [open]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Promo ditambahkan.");
      setForm(emptyForm);
      setShowForm(false);
      fetchDiscounts();
    } else {
      toast.error("Gagal menambahkan promo.");
    }
    setLoading(false);
  }

  async function handleDelete(id: number) {
    if (!confirm("Hapus promo ini?")) return;
    await fetch(`/api/discounts/${id}`, { method: "DELETE" });
    toast.success("Promo dihapus.");
    fetchDiscounts();
  }

  function displayValue(d: Discount) {
    return d.type === "percentage" ? `${d.value}%` : formatRupiah(d.value);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Kelola Promo</DialogTitle>
        </DialogHeader>

        {/* Daftar promo */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {discounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada promo aktif.</p>
          ) : discounts.map((d) => (
            <div key={d.id} className="flex items-center justify-between border rounded p-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{d.name}</span>
                  <Badge variant="secondary">{displayValue(d)}</Badge>
                </div>
                {(d.startDate || d.endDate) && (
                  <p className="text-xs text-muted-foreground">
                    {d.startDate ? formatDate(d.startDate) : "—"} s/d {d.endDate ? formatDate(d.endDate) : "—"}
                  </p>
                )}
              </div>
              <Button size="icon" variant="ghost" className="text-red-500 h-7 w-7" onClick={() => handleDelete(d.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Form tambah promo */}
        {showForm ? (
          <form onSubmit={handleAdd} className="border-t pt-4 space-y-3">
            <div>
              <Label>Nama Promo *</Label>
              <Input placeholder="Contoh: Promo Lebaran" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Tipe Diskon</Label>
                <Select value={form.type} onValueChange={(v) => v && setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Persen (%)</SelectItem>
                    <SelectItem value="fixed">Nominal (Rp)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nilai *</Label>
                <Input type="number" min={0} placeholder={form.type === "percentage" ? "10" : "50000"} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Berlaku Dari</Label>
                <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div>
                <Label>Berlaku Sampai</Label>
                <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" className="flex-1" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-1" /> Tambah Promo Baru
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
