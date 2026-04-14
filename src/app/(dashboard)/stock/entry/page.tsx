"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface StoreOption {
  id: string;
  name: string;
}

interface ProductOption {
  id: string;
  name: string;
  brand: string;
  sku: string;
}

export default function StockEntryPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  const [form, setForm] = useState({
    storeId: "",
    productId: "",
    quantity: 1,
    batchNo: "",
    expiryDate: "",
    entryType: "IN",
    notes: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/stores").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([storeData, productData]) => {
      setStores(storeData);
      setProducts(productData);

      if (!isSuperAdmin && session?.user?.storeId) {
        setForm((f) => ({ ...f, storeId: session.user.storeId! }));
      }
    });
  }, [isSuperAdmin, session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    const res = await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setSuccess(true);
      setForm({
        storeId: isSuperAdmin ? "" : session?.user?.storeId || "",
        productId: "",
        quantity: 1,
        batchNo: "",
        expiryDate: "",
        entryType: "IN",
        notes: "",
      });
      setTimeout(() => setSuccess(false), 3000);
    } else {
      const data = await res.json();
      setError(data.error || "Failed to create entry");
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Stock Entry</h1>
        <p className="text-gray-500 mt-1">
          Record new stock arrivals or removals for your store
        </p>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Stock entry recorded successfully!
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="card max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isSuperAdmin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store *</label>
                <select
                  value={form.storeId}
                  onChange={(e) => setForm({ ...form, storeId: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select a store</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
              <select
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select a product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.brand}) - {p.sku}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Entry Type *</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="IN"
                    checked={form.entryType === "IN"}
                    onChange={(e) => setForm({ ...form, entryType: e.target.value })}
                    className="text-primary-600"
                  />
                  <span className="badge-green text-sm">Stock IN</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="OUT"
                    checked={form.entryType === "OUT"}
                    onChange={(e) => setForm({ ...form, entryType: e.target.value })}
                    className="text-red-600"
                  />
                  <span className="badge-red text-sm">Stock OUT</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })}
                className="input-field"
                min="1"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Batch Number</label>
              <input
                type="text"
                value={form.batchNo}
                onChange={(e) => setForm({ ...form, batchNo: e.target.value })}
                className="input-field"
                placeholder="e.g. BATCH-2024-001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="Any additional notes about this entry..."
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary px-6">
              {saving ? "Saving..." : "Record Entry"}
            </button>
            <button type="button" onClick={() => router.push("/stock")} className="btn-secondary">
              View Inventory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
