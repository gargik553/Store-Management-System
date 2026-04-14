import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";
  const storeFilter = isSuperAdmin ? {} : { storeId: session.user.storeId! };

  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

  const [totalStores, totalProducts, totalStockEntries, lowStockItems, expiringItems, totalCustomers] =
    await Promise.all([
      isSuperAdmin ? prisma.store.count({ where: { isActive: true } }) : 1,
      prisma.product.count(),
      prisma.stockEntry.count({ where: storeFilter }),
      prisma.stock.count({
        where: { ...storeFilter, quantity: { lte: 5 }, product: { price: { gt: 0 } } },
      }),
      prisma.stockEntry.count({
        where: {
          ...storeFilter,
          expiryDate: { lte: thirtyDaysFromNow, gte: new Date() },
        },
      }),
      prisma.customer.count(),
    ]);

  const recentEntries = await prisma.stockEntry.findMany({
    where: storeFilter,
    include: {
      product: { select: { name: true, brand: true, sku: true } },
      store: { select: { name: true } },
      addedBy: { select: { name: true } },
    },
    orderBy: { entryDate: "desc" },
    take: 10,
  });

  const expiringProducts = await prisma.stockEntry.findMany({
    where: {
      ...storeFilter,
      expiryDate: { lte: thirtyDaysFromNow, gte: new Date() },
    },
    include: {
      product: { select: { name: true, brand: true } },
      store: { select: { name: true } },
    },
    orderBy: { expiryDate: "asc" },
    take: 10,
  });

  const lowStockProducts = await prisma.stock.findMany({
    where: { ...storeFilter, quantity: { lte: 5 } },
    include: {
      product: { select: { name: true, brand: true } },
      store: { select: { name: true } },
    },
    orderBy: { quantity: "asc" },
    take: 10,
  });

  const recentSales = await prisma.sale.findMany({
    where: isSuperAdmin ? {} : { storeId: session.user.storeId! },
    include: {
      customer: { select: { name: true } },
      store: { select: { name: true } },
      items: { include: { product: { select: { name: true } } } },
    },
    orderBy: { saleDate: "desc" },
    take: 5,
  });

  return NextResponse.json({
    totalStores,
    totalProducts,
    totalStockEntries,
    lowStockItems,
    expiringItems,
    totalCustomers,
    recentEntries,
    expiringProducts,
    lowStockProducts,
    recentSales,
  });
}
