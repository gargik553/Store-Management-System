"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { format } from "date-fns";

interface StockItem {
  id: string;
  quantity: number;
  product: { id: string; name: string; brand: string; category: string; sku: string; price: number };
  store: { name: string };
}

interface StockEntry {
  id: string;
  quantity: number;
  batchNo: string;
  expiryDate: string;
  entryDate: string;
  entryType: string;
  notes: string;
  product: { name: string; brand: string; sku: string };
  store: { name: string };
  addedBy: { name: string };
}

interface StoreOption {
  id: string;
  name: string;
}

export default function StockPage() {
  const { data: session } = useSession();
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [selectedStore, setSelectedStore] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"inventory" | "entries">("inventory");

  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  useEffect(() => {
    if (isSuperAdmin) {
      fetch("/api/stores").then((r) => r.json()).then(setStores);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    setLoading(true);
    const params = selectedStore ? `?storeId=${selectedStore}` : "";

    Promise.all([
      fetch(`/api/stock${params}`).then((r) => r.json()),
      fetch(`/api/stock/entries${params}`).then((r) => r.json()),
    ]).then(([stockData, entryData]) => {
      setStocks(stockData);
      setEntries(entryData);
      setLoading(false);
    });
  }, [selectedStore]);

  const isExpiringSoon = (dateStr: string) => {
    const expiry = new Date(dateStr);
    const thirtyDays = new Date();
    thirtyDays.setDate(thirtyDays.getDate() + 30);
    return expiry <= thirtyDays;
  };

  const isExpired = (dateStr: string) => new Date(dateStr) < new Date();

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
          <h1 className="text-2xl font-bold text-gray-900">Stock Inventory</h1>
          <p className="text-gray-500 mt-1">
            View current stock levels and entry history
          </p>
        </div>
        {isSuperAdmin && (
          <select
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="input-field max-w-[250px]"
          >
            <option value="">All Stores</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("inventory")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === "inventory" ? "bg-primary-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Current Stock
        </button>
        <button
          onClick={() => setTab("entries")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === "entries" ? "bg-primary-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Entry History
        </button>
      </div>

      {tab === "inventory" && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b bg-gray-50">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Store</th>
                  <th className="px-4 py-3 font-medium">Quantity</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stocks.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-xs text-gray-400">{item.product.brand}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{item.product.sku}</td>
                    <td className="px-4 py-3"><span className="badge-blue">{item.product.category}</span></td>
                    <td className="px-4 py-3">{item.store.name}</td>
                    <td className="px-4 py-3 font-bold text-lg">{item.quantity}</td>
                    <td className="px-4 py-3">
                      {item.quantity === 0 ? (
                        <span className="badge-red">Out of Stock</span>
                      ) : item.quantity <= 5 ? (
                        <span className="badge-yellow">Low Stock</span>
                      ) : (
                        <span className="badge-green">In Stock</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {stocks.length === 0 && (
            <div className="text-center py-12 text-gray-400">No stock data available</div>
          )}
        </div>
      )}

      {tab === "entries" && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b bg-gray-50">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Store</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  <th className="px-4 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">Expiry Date</th>
                  <th className="px-4 py-3 font-medium">Entry Date</th>
                  <th className="px-4 py-3 font-medium">Added By</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{entry.product.name}</p>
                      <p className="text-xs text-gray-400">{entry.product.sku}</p>
                    </td>
                    <td className="px-4 py-3">{entry.store.name}</td>
                    <td className="px-4 py-3">
                      <span className={entry.entryType === "IN" ? "badge-green" : "badge-red"}>
                        {entry.entryType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold">{entry.quantity}</td>
                    <td className="px-4 py-3 font-mono text-xs">{entry.batchNo || "-"}</td>
                    <td className="px-4 py-3">
                      <span className={
                        isExpired(entry.expiryDate)
                          ? "text-red-600 font-medium"
                          : isExpiringSoon(entry.expiryDate)
                          ? "text-yellow-600 font-medium"
                          : ""
                      }>
                        {format(new Date(entry.expiryDate), "MMM dd, yyyy")}
                      </span>
                      {isExpired(entry.expiryDate) && <span className="ml-1 badge-red">Expired</span>}
                      {!isExpired(entry.expiryDate) && isExpiringSoon(entry.expiryDate) && (
                        <span className="ml-1 badge-yellow">Soon</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {format(new Date(entry.entryDate), "MMM dd, yyyy")}
                    </td>
                    <td className="px-4 py-3">{entry.addedBy.name}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{entry.notes || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {entries.length === 0 && (
            <div className="text-center py-12 text-gray-400">No entries found</div>
          )}
        </div>
      )}
    </div>
  );
}
