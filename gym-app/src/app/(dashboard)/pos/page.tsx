"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Minus, Trash2, ShoppingCart, Package } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { toast } from "sonner";
import { AddProductDialog } from "@/components/pos/add-product-dialog";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

interface CartItem extends Product {
  quantity: number;
}

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [loading, setLoading] = useState(false);

  async function fetchProducts() {
    const res = await fetch("/api/pos/products");
    const data = await res.json();
    setProducts(data.data || []);
  }

  useEffect(() => { fetchProducts(); }, []);

  function addToCart(product: Product) {
    if (product.stock <= 0) { toast.error("Stok habis."); return; }
    setCart((prev) => {
      const existing = prev.find((c) => c.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) { toast.error("Stok tidak cukup."); return prev; }
        return prev.map((c) => c.id === product.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }

  function updateQty(id: number, delta: number) {
    setCart((prev) =>
      prev.map((c) => c.id === id ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c)
        .filter((c) => c.quantity > 0)
    );
  }

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  async function checkout() {
    if (cart.length === 0) { toast.error("Keranjang kosong."); return; }
    setLoading(true);
    const res = await fetch("/api/pos/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((c) => ({ productId: c.id, quantity: c.quantity, unitPrice: c.price })),
        paymentMethod,
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success(`Transaksi berhasil — ${formatRupiah(total)}`);
      setCart([]);
      fetchProducts();
    } else {
      toast.error(data.error || "Transaksi gagal.");
    }
    setLoading(false);
  }

  const categories = ["drink", "supplement", "other"];
  const categoryLabel: Record<string, string> = { drink: "Minuman", supplement: "Suplemen", other: "Lainnya" };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Produk */}
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">POS</h1>
          <Button variant="outline" onClick={() => setShowAddProduct(true)}>
            <Package className="h-4 w-4 mr-1" /> Kelola Produk
          </Button>
        </div>

        {categories.map((cat) => {
          const catProducts = products.filter((p) => p.category === cat);
          if (catProducts.length === 0) return null;
          return (
            <div key={cat} className="mb-6">
              <h2 className="font-semibold text-muted-foreground mb-2">{categoryLabel[cat]}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {catProducts.map((product) => (
                  <Card
                    key={product.id}
                    className={`cursor-pointer hover:border-primary transition-colors ${product.stock === 0 ? "opacity-50" : ""}`}
                    onClick={() => addToCart(product)}
                  >
                    <CardContent className="p-4">
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-primary font-semibold mt-1">{formatRupiah(product.price)}</p>
                      <Badge variant={product.stock > 5 ? "secondary" : product.stock > 0 ? "outline" : "destructive"} className="mt-1 text-xs">
                        Stok: {product.stock}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Keranjang */}
      <div>
        <Card className="sticky top-20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" /> Keranjang
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <p className="text-muted-foreground text-sm">Belum ada item.</p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{formatRupiah(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => updateQty(item.id, -1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => updateQty(item.id, 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6 text-red-500" onClick={() => setCart((p) => p.filter((c) => c.id !== item.id))}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold mb-3">
                    <span>Total</span>
                    <span>{formatRupiah(total)}</span>
                  </div>
                  <div className="flex gap-2 mb-3">
                    {["cash", "transfer", "qris"].map((m) => (
                      <Button
                        key={m}
                        size="sm"
                        variant={paymentMethod === m ? "default" : "outline"}
                        onClick={() => setPaymentMethod(m)}
                        className="flex-1 capitalize"
                      >
                        {m}
                      </Button>
                    ))}
                  </div>
                  <Button className="w-full" onClick={checkout} disabled={loading}>
                    {loading ? "Memproses..." : "Bayar"}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddProductDialog open={showAddProduct} onClose={() => setShowAddProduct(false)} onSaved={fetchProducts} />
    </div>
  );
}
