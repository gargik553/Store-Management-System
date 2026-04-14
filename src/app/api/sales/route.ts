import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const customerId = searchParams.get("customerId");
  const storeId = searchParams.get("storeId");
  const limit = parseInt(searchParams.get("limit") || "50");

  const where: any = {};
  if (session.user.role !== "SUPER_ADMIN") {
    where.storeId = session.user.storeId;
  } else if (storeId) {
    where.storeId = storeId;
  }
  if (customerId) where.customerId = customerId;

  const sales = await prisma.sale.findMany({
    where,
    include: {
      customer: { select: { name: true, email: true } },
      store: { select: { name: true } },
      items: {
        include: {
          product: { select: { name: true, brand: true, sku: true } },
        },
      },
    },
    orderBy: { saleDate: "desc" },
    take: limit,
  });

  return NextResponse.json(sales);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { customerId, storeId, items, notes } = body;

  const targetStoreId =
    session.user.role === "SUPER_ADMIN" ? storeId : session.user.storeId;

  if (!customerId || !targetStoreId || !items || items.length === 0) {
    return NextResponse.json(
      { error: "Customer, store, and at least one item are required" },
      { status: 400 }
    );
  }

  const productIds = items.map((i: any) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  const productMap = new Map(products.map((p) => [p.id, p]));
  const totalAmount = items.reduce((sum: number, item: any) => {
    const product = productMap.get(item.productId);
    const price = item.price ?? product?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const sale = await prisma.$transaction(async (tx) => {
    const newSale = await tx.sale.create({
      data: {
        customerId,
        storeId: targetStoreId,
        totalAmount,
        notes: notes || "",
        items: {
          create: items.map((item: any) => {
            const product = productMap.get(item.productId);
            return {
              productId: item.productId,
              quantity: item.quantity,
              price: item.price ?? product?.price ?? 0,
            };
          }),
        },
      },
      include: {
        items: { include: { product: { select: { name: true } } } },
        customer: { select: { name: true } },
        store: { select: { name: true } },
      },
    });

    for (const item of items) {
      await tx.stock.upsert({
        where: {
          storeId_productId: { storeId: targetStoreId, productId: item.productId },
        },
        update: { quantity: { decrement: item.quantity } },
        create: {
          storeId: targetStoreId,
          productId: item.productId,
          quantity: 0,
        },
      });
    }

    return newSale;
  });

  return NextResponse.json(sale, { status: 201 });
}
