"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const CATEGORIES = [
  "Protein",
  "Creatine",
  "Pre-Workout",
  "BCAA",
  "Vitamins",
  "Fat Burner",
  "Mass Gainer",
  "Other",
];

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  sku: string;
  unit: string;
  price: number;
  stocks: { quantity: number; store: { name: string } }[];
}

export default function ProductsPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [form, setForm] = useState({
    name: "",
    brand: "",
    category: "Protein",
    description: "",
    sku: "",
    unit: "piece",
    price: 0,
  });
  const [saving, setSaving] = useState(false);

  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  const fetchProducts = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryFilter) params.set("category", categoryFilter);

    fetch(`/api/products?${params}`)
      .then((res) => res.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, [search, categoryFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm({ name: "", brand: "", category: "Protein", description: "", sku: "", unit: "piece", price: 0 });
      setShowForm(false);
      fetchProducts();
    } else {
      const data = await res.json();
      alert(data.error || "Failed to create product");
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product? This will also remove associated stock data.")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    fetchProducts();
  };

  const getTotalStock = (product: Product) =>
    product.stocks.reduce((sum, s) => sum + s.quantity, 0);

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
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 mt-1">Manage gym supplement products catalog</p>
        </div>
        {isSuperAdmin && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? "Cancel" : "+ Add Product"}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand *</label>
              <input type="text" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
              <input type="text" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-field" placeholder="e.g. WP-ON-001" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input-field">
                <option value="piece">Piece</option>
                <option value="bottle">Bottle</option>
                <option value="packet">Packet</option>
                <option value="box">Box</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} className="input-field" min="0" step="0.01" />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
            </div>
            <div className="md:col-span-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Saving..." : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-sm"
          placeholder="Search products by name, brand, or SKU..."
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field max-w-[200px]"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b bg-gray-50">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Total Stock</th>
                <th className="px-4 py-3 font-medium">Stock by Store</th>
                {isSuperAdmin && <th className="px-4 py-3 font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-gray-400">{product.brand}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{product.sku}</td>
                  <td className="px-4 py-3"><span className="badge-blue">{product.category}</span></td>
                  <td className="px-4 py-3 font-medium">${product.price.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`font-bold ${getTotalStock(product) <= 5 ? "text-red-600" : "text-green-600"}`}>
                      {getTotalStock(product)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {product.stocks.map((s, i) => (
                        <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {s.store.name}: {s.quantity}
                        </span>
                      ))}
                      {product.stocks.length === 0 && <span className="text-xs text-gray-400">No stock</span>}
                    </div>
                  </td>
                  {isSuperAdmin && (
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-800 text-xs">
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {products.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p>No products found</p>
          </div>
        )}
      </div>
    </div>
  );
}
