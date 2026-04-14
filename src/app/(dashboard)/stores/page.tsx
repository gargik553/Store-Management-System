"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Store {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  _count: { users: number; stocks: number };
}

export default function StoresPage() {
  const { data: session } = useSession();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", phone: "" });
  const [saving, setSaving] = useState(false);

  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  const fetchStores = () => {
    fetch("/api/stores")
      .then((res) => res.json())
      .then(setStores)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", address: "", phone: "" });
    setShowForm(false);
    setSaving(false);
    fetchStores();
  };

  const handleDeactivate = async (id: string) => {
    if (!confirm("Are you sure you want to deactivate this store?")) return;
    await fetch(`/api/stores/${id}`, { method: "DELETE" });
    fetchStores();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
          <p className="text-gray-500 mt-1">Manage all your gym supplement stores</p>
        </div>
        {isSuperAdmin && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? "Cancel" : "+ Add Store"}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4">Add New Store</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="md:col-span-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Saving..." : "Create Store"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map((store) => (
          <div key={store.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className={store.isActive ? "badge-green" : "badge-red"}>
                {store.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            <h3 className="text-lg font-semibold">{store.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{store.address}</p>
            {store.phone && <p className="text-sm text-gray-500">{store.phone}</p>}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
              <div className="text-center">
                <p className="text-lg font-bold text-primary-600">{store._count.users}</p>
                <p className="text-xs text-gray-500">Users</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-green-600">{store._count.stocks}</p>
                <p className="text-xs text-gray-500">Products</p>
              </div>
              {isSuperAdmin && store.isActive && (
                <button
                  onClick={() => handleDeactivate(store.id)}
                  className="ml-auto text-sm text-red-600 hover:text-red-800"
                >
                  Deactivate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {stores.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg">No stores found</p>
          <p className="text-sm mt-1">Create your first store to get started</p>
        </div>
      )}
    </div>
  );
}
