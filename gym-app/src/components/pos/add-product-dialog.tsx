"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatRupiah } from "@/lib/format";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const categoryLabel: Record<string, string> = { drink: "Minuman", supplement: "Suplemen", other: "Lainnya" };
const emptyForm = { name: "", category: "drink", price: "", stock: "" };

export function AddProductDialog({ open, onClose, onSaved }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  async function fetchProducts() {
    const res = await fetch("/api/pos/products");
    const data = await res.json();
    setProducts(data.data || []);
  }

  useEffect(() => {
    if (open) { fetchProducts(); setForm(emptyForm); }
  }, [open]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/pos/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Produk ditambahkan.");
      setForm(emptyForm);
      fetchProducts();
      onSaved();
    } else {
      toast.error("Gagal menambahkan produk.");
    }
    setLoading(false);
  }

  async function handleDelete(product: Product) {
    if (!confirm(`Hapus produk "${product.name}"?`)) return;
    await fetch(`/api/pos/products/${product.id}`, { method: "DELETE" });
    toast.success("Produk dihapus.");
    fetchProducts();
    onSaved();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Kelola Produk POS</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="list">
          <TabsList className="w-full">
            <TabsTrigger value="list" className="flex-1">Daftar Produk</TabsTrigger>
            <TabsTrigger value="add" className="flex-1">Tambah Produk</TabsTrigger>
          </TabsList>

          {/* Daftar produk */}
          <TabsContent value="list">
            <div className="max-h-80 overflow-y-auto divide-y border rounded mt-2">
              {products.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">Belum ada produk.</p>
              ) : products.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3">
                  <div>
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {categoryLabel[p.category]} · {formatRupiah(p.price)} · Stok: {p.stock}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-red-500 h-8 w-8"
                    onClick={() => handleDelete(p)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Form tambah */}
          <TabsContent value="add">
            <form onSubmit={handleAdd} className="space-y-3 mt-2">
              <div>
                <Label>Nama Produk *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <Label>Kategori</Label>
                <Select value={form.category} onValueChange={(v) => v && setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="drink">Minuman</SelectItem>
                    <SelectItem value="supplement">Suplemen</SelectItem>
                    <SelectItem value="other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Harga (Rp) *</Label>
                  <Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div>
                  <Label>Stok Awal *</Label>
                  <Input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Menyimpan..." : "Tambah Produk"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
