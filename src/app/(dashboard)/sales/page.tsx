"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { format } from "date-fns";

interface CustomerOption {
  id: string;
  name: string;
  email: string;
}

interface ProductOption {
  id: string;
  name: string;
  brand: string;
  sku: string;
  price: number;
}

interface StoreOption {
  id: string;
  name: string;
}

interface CartItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
}

interface SaleRecord {
  id: string;
  totalAmount: number;
  saleDate: string;
  notes: string;
  customer: { name: string; email: string };
  store: { name: string };
  items: { quantity: number; price: number; product: { name: string; brand: string; sku: string } }[];
}

export default function SalesPage() {
  const { data: session } = useSession();
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [recentSales, setRecentSales] = useState<SaleRecord[]>([]);

  const [customerId, setCustomerId] = useState("");
  const [storeId, setStoreId] = useState("");
  const [notes, setNotes] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [qty, setQty] = useState(1);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  useEffect(() => {
    Promise.all([
      fetch("/api/customers").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/stores").then((r) => r.json()),
      fetch("/api/sales?limit=20").then((r) => r.json()),
    ]).then(([c, p, s, sales]) => {
      setCustomers(c);
      setProducts(p);
      setStores(s);
      setRecentSales(sales);
      if (!isSuperAdmin && session?.user?.storeId) {
        setStoreId(session.user.storeId);
      }
    });
  }, [isSuperAdmin, session]);

  const addToCart = () => {
    if (!selectedProduct || qty < 1) return;
    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const existing = cart.find((c) => c.productId === selectedProduct);
    if (existing) {
      setCart(cart.map((c) => (c.productId === selectedProduct ? { ...c, quantity: c.quantity + qty } : c)));
    } else {
      setCart([...cart, { productId: product.id, name: product.name, brand: product.brand, price: product.price, quantity: qty }]);
    }
    setSelectedProduct("");
    setQty(1);
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((c) => c.productId !== productId));
  };

  const updateCartPrice = (productId: string, newPrice: number) => {
    setCart(cart.map((c) => (c.productId === productId ? { ...c, price: newPrice } : c)));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return alert("Add at least one product to the cart");
    if (!customerId) return alert("Select a customer");

    setSaving(true);
    setSuccess(false);

    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId,
        storeId: isSuperAdmin ? storeId : session?.user?.storeId,
        items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity, price: c.price })),
        notes,
      }),
    });

    if (res.ok) {
      setSuccess(true);
      setCart([]);
      setCustomerId("");
      setNotes("");
      const sales = await fetch("/api/sales?limit=20").then((r) => r.json());
      setRecentSales(sales);
      setTimeout(() => setSuccess(false), 3000);
    } else {
      const data = await res.json();
      alert(data.error || "Failed to record sale");
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
        <p className="text-gray-500 mt-1">Record customer purchases and view sales history</p>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Sale recorded successfully! Stock has been updated.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Sale Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">New Sale</h2>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer *</label>
                  <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="input-field" required>
                    <option value="">Select customer</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                    ))}
                  </select>
                </div>
                {isSuperAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Store *</label>
                    <select value={storeId} onChange={(e) => setStoreId(e.target.value)} className="input-field" required>
                      <option value="">Select store</option>
                      {stores.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Add product to cart */}
              <div className="flex gap-3 items-end mb-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                  <select value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)} className="input-field">
                    <option value="">Select product to add</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.brand}) - ${p.price.toFixed(2)}</option>
                    ))}
                  </select>
                </div>
                <div className="w-24">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Qty</label>
                  <input type="number" value={qty} onChange={(e) => setQty(parseInt(e.target.value) || 1)} className="input-field" min="1" />
                </div>
                <button type="button" onClick={addToCart} className="btn-secondary whitespace-nowrap">
                  + Add
                </button>
              </div>

              {/* Cart */}
              {cart.length > 0 && (
                <div className="border rounded-lg overflow-hidden mb-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-left text-gray-500 border-b">
                        <th className="px-4 py-2 font-medium">Product</th>
                        <th className="px-4 py-2 font-medium text-right">Price</th>
                        <th className="px-4 py-2 font-medium text-right">Qty</th>
                        <th className="px-4 py-2 font-medium text-right">Subtotal</th>
                        <th className="px-4 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {cart.map((item) => (
                        <tr key={item.productId}>
                          <td className="px-4 py-2">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-gray-400">{item.brand}</p>
                          </td>
                          <td className="px-4 py-2 text-right">
                            <input
                              type="number"
                              value={item.price}
                              onChange={(e) => updateCartPrice(item.productId, parseFloat(e.target.value) || 0)}
                              className="w-20 text-right border rounded px-2 py-1 text-sm"
                              min="0"
                              step="0.01"
                            />
                          </td>
                          <td className="px-4 py-2 text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-right font-medium">${(item.price * item.quantity).toFixed(2)}</td>
                          <td className="px-4 py-2 text-right">
                            <button type="button" onClick={() => removeFromCart(item.productId)} className="text-red-500 hover:text-red-700">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gray-50 border-t">
                        <td colSpan={3} className="px-4 py-3 text-right font-semibold">Total:</td>
                        <td className="px-4 py-3 text-right font-bold text-lg text-green-600">${cartTotal.toFixed(2)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" placeholder="Optional sale notes..." />
              </div>

              <button type="submit" disabled={saving || cart.length === 0} className="btn-primary px-6">
                {saving ? "Recording..." : `Record Sale ($${cartTotal.toFixed(2)})`}
              </button>
            </form>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Today&apos;s Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Customers</span>
                <span className="font-bold text-lg">{customers.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Sales</span>
                <span className="font-bold text-lg">{recentSales.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Revenue</span>
                <span className="font-bold text-lg text-green-600">
                  ${recentSales.reduce((s, r) => s + r.totalAmount, 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Recent Sales</h2>
        {recentSales.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No sales recorded yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b bg-gray-50">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Store</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{format(new Date(sale.saleDate), "MMM dd, yyyy")}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{sale.customer.name}</p>
                      <p className="text-xs text-gray-400">{sale.customer.email}</p>
                    </td>
                    <td className="px-4 py-3">{sale.store.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {sale.items.map((item, i) => (
                          <span key={i} className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                            {item.product.name} x{item.quantity}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-green-600">${sale.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
