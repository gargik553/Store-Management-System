import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      storeId: string | null;
      storeName: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string;
    storeId: string | null;
    storeName: string | null;
  }
}

export type Role = "SUPER_ADMIN" | "STORE_MANAGER";

export interface StoreWithCount {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  _count: { users: number; stocks: number };
}

export interface ProductWithStock {
  id: string;
  name: string;
  brand: string;
  category: string;
  sku: string;
  unit: string;
  price: number;
  stocks: { quantity: number; store: { name: string } }[];
}

export interface StockEntryWithDetails {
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

export interface CustomerWithSales {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
  _count: { sales: number };
  sales: { saleDate: string; totalAmount: number }[];
}

export interface SaleWithDetails {
  id: string;
  totalAmount: number;
  saleDate: string;
  notes: string;
  customer: { name: string; email: string };
  store: { name: string };
  items: {
    id: string;
    quantity: number;
    price: number;
    product: { name: string; brand: string; sku: string; category: string };
  }[];
}

export interface DashboardStats {
  totalStores: number;
  totalProducts: number;
  totalStockEntries: number;
  lowStockItems: number;
  expiringItems: number;
  totalCustomers: number;
  recentEntries: StockEntryWithDetails[];
  expiringProducts: any[];
  lowStockProducts: any[];
  recentSales: any[];
}
