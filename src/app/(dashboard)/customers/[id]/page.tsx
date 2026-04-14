"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import Link from "next/link";

interface SaleItem {
  id: string;
  quantity: number;
  price: number;
  product: { name: string; brand: string; sku: string; category: string };
}

interface Sale {
  id: string;
  totalAmount: number;
  saleDate: string;
  notes: string;
  store: { name: string };
  items: SaleItem[];
}

interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
  sales: Sale[];
}

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", address: "", notes: "" });

  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  useEffect(() => {
    fetch(`/api/customers/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setCustomer(data);
        setEditForm({
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          notes: data.notes,
        });
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/customers/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      const updated = await res.json();
      setCustomer((prev) => prev ? { ...prev, ...updated } : null);
      setEditing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this customer? All purchase history will be lost.")) return;
    await fetch(`/api/customers/${params.id}`, { method: "DELETE" });
    router.push("/customers");
  };

  const totalSpent = customer?.sales.reduce((sum, s) => sum + s.totalAmount, 0) || 0;
  const totalItems = customer?.sales.reduce((sum, s) => sum + s.items.reduce((is, i) => is + i.quantity, 0), 0) || 0;

  const productFrequency = new Map<string, { name: string; brand: string; count: number; totalQty: number }>();
  customer?.sales.forEach((sale) => {
    sale.items.forEach((item) => {
      const key = item.product.sku;
      const existing = productFrequency.get(key);
      if (existing) {
        existing.count++;
        existing.totalQty += item.quantity;
      } else {
        productFrequency.set(key, {
          name: item.product.name,
          brand: item.product.brand,
          count: 1,
          totalQty: item.quantity,
        });
      }
    });
  });
  const topProducts = [...productFrequency.values()].sort((a, b) => b.totalQty - a.totalQty).slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!customer) {
    return <div className="text-center py-12 text-gray-400">Customer not found</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/customers" className="text-primary-600 hover:text-primary-800 text-sm font-medium">
          &larr; Back to Customers
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Info Card */}
        <div className="card lg:col-span-1">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-purple-600 font-bold text-2xl">
                {customer.name[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-xl font-bold">{customer.name}</h1>
              <p className="text-sm text-gray-500">Member since {format(new Date(customer.createdAt), "MMM yyyy")}</p>
            </div>
          </div>

          {!editing ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">Email</p>
                <p className="text-sm">{customer.email}</p>
              </div>
              {customer.phone && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Phone</p>
                  <p className="text-sm">{customer.phone}</p>
                </div>
              )}
              {customer.address && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Address</p>
                  <p className="text-sm">{customer.address}</p>
                </div>
              )}
              {customer.notes && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Notes</p>
                  <p className="text-sm">{customer.notes}</p>
                </div>
              )}
              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button onClick={() => setEditing(true)} className="btn-secondary text-sm">Edit</button>
                {isSuperAdmin && (
                  <button onClick={handleDelete} className="btn-danger text-sm">Delete</button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Name</label>
                <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Email</label>
                <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Phone</label>
                <input type="text" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Address</label>
                <input type="text" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Notes</label>
                <textarea value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} className="input-field" rows={2} />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-sm">Save</button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary text-sm">Cancel</button>
              </div>
            </form>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-600">{customer.sales.length}</p>
              <p className="text-xs text-gray-500">Purchases</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">${totalSpent.toFixed(0)}</p>
              <p className="text-xs text-gray-500">Total Spent</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{totalItems}</p>
              <p className="text-xs text-gray-500">Items Bought</p>
            </div>
          </div>

          {/* Top Products */}
          {topProducts.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Frequently Purchased</h3>
              <div className="space-y-2">
                {topProducts.map((p, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.brand}</p>
                    </div>
                    <span className="badge-blue">{p.totalQty} units</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Purchase History */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold">Purchase History</h2>

          {customer.sales.length === 0 ? (
            <div className="card text-center py-12 text-gray-400">
              <p>No purchase history yet</p>
            </div>
          ) : (
            customer.sales.map((sale) => (
              <div key={sale.id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium">{format(new Date(sale.saleDate), "MMMM dd, yyyy")}</p>
                      <p className="text-xs text-gray-500">{sale.store.name}</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-green-600">${sale.totalAmount.toFixed(2)}</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-2 font-medium">Product</th>
                        <th className="pb-2 font-medium">Category</th>
                        <th className="pb-2 font-medium text-right">Price</th>
                        <th className="pb-2 font-medium text-right">Qty</th>
                        <th className="pb-2 font-medium text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {sale.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2">
                            <p className="font-medium">{item.product.name}</p>
                            <p className="text-xs text-gray-400">{item.product.brand}</p>
                          </td>
                          <td className="py-2"><span className="badge-blue">{item.product.category}</span></td>
                          <td className="py-2 text-right">${item.price.toFixed(2)}</td>
                          <td className="py-2 text-right">{item.quantity}</td>
                          <td className="py-2 text-right font-medium">${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {sale.notes && (
                  <p className="mt-3 text-sm text-gray-500 italic">Note: {sale.notes}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
