"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { format } from "date-fns";

interface DashboardData {
  totalStores: number;
  totalProducts: number;
  totalStockEntries: number;
  lowStockItems: number;
  expiringItems: number;
  totalCustomers: number;
  recentEntries: any[];
  expiringProducts: any[];
  lowStockProducts: any[];
  recentSales: any[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!data) return null;

  const stats = [
    {
      label: "Total Stores",
      value: data.totalStores,
      color: "bg-blue-500",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      label: "Total Products",
      value: data.totalProducts,
      color: "bg-green-500",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      label: "Low Stock Alerts",
      value: data.lowStockItems,
      color: "bg-yellow-500",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      ),
    },
    {
      label: "Expiring Soon",
      value: data.expiringItems,
      color: "bg-red-500",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Customers",
      value: data.totalCustomers,
      color: "bg-purple-500",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {session?.user?.name}.{" "}
          {session?.user?.role === "SUPER_ADMIN"
            ? "You have full system access."
            : `Managing ${session?.user?.storeName}.`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card flex items-center gap-4">
            <div className={`${stat.color} p-3 rounded-xl text-white`}>{stat.icon}</div>
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring Products */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            Products Expiring Within 30 Days
          </h2>
          {data.expiringProducts.length === 0 ? (
            <p className="text-gray-400 text-sm py-4">No products expiring soon</p>
          ) : (
            <div className="space-y-3">
              {data.expiringProducts.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{item.product.name}</p>
                    <p className="text-xs text-gray-500">{item.product.brand} &middot; {item.store.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="badge-red">{format(new Date(item.expiryDate), "MMM dd, yyyy")}</p>
                    <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full" />
            Low Stock Items (≤ 5 units)
          </h2>
          {data.lowStockProducts.length === 0 ? (
            <p className="text-gray-400 text-sm py-4">All items are well stocked</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{item.product.name}</p>
                    <p className="text-xs text-gray-500">{item.product.brand} &middot; {item.store.name}</p>
                  </div>
                  <span className="badge-yellow">{item.quantity} left</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Entries */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Recent Stock Entries</h2>
          {data.recentEntries.length === 0 ? (
            <p className="text-gray-400 text-sm py-4">No entries yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-3 font-medium">Product</th>
                    <th className="pb-3 font-medium">Store</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Qty</th>
                    <th className="pb-3 font-medium">Expiry</th>
                    <th className="pb-3 font-medium">Added By</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.recentEntries.map((entry: any) => (
                    <tr key={entry.id}>
                      <td className="py-3">
                        <p className="font-medium">{entry.product.name}</p>
                        <p className="text-xs text-gray-400">{entry.product.sku}</p>
                      </td>
                      <td className="py-3">{entry.store.name}</td>
                      <td className="py-3">
                        <span className={entry.entryType === "IN" ? "badge-green" : "badge-red"}>
                          {entry.entryType}
                        </span>
                      </td>
                      <td className="py-3">{entry.quantity}</td>
                      <td className="py-3">{format(new Date(entry.expiryDate), "MMM dd, yyyy")}</td>
                      <td className="py-3">{entry.addedBy.name}</td>
                      <td className="py-3 text-gray-500">{format(new Date(entry.entryDate), "MMM dd, yyyy")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Sales */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full" />
            Recent Customer Sales
          </h2>
          {data.recentSales.length === 0 ? (
            <p className="text-gray-400 text-sm py-4">No sales recorded yet</p>
          ) : (
            <div className="space-y-3">
              {data.recentSales.map((sale: any) => (
                <div key={sale.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{sale.customer.name}</p>
                    <p className="text-xs text-gray-500">
                      {sale.store.name} &middot; {sale.items.length} item{sale.items.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">${sale.totalAmount.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">{format(new Date(sale.saleDate), "MMM dd, yyyy")}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
