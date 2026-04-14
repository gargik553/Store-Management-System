import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");

  const where: any = {};
  if (session.user.role !== "SUPER_ADMIN") {
    where.storeId = session.user.storeId;
  } else if (storeId) {
    where.storeId = storeId;
  }

  const stocks = await prisma.stock.findMany({
    where,
    include: {
      product: true,
      store: { select: { name: true } },
    },
    orderBy: { product: { name: "asc" } },
  });

  return NextResponse.json(stocks);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { storeId, productId, quantity, batchNo, expiryDate, entryType, notes } = body;

  const targetStoreId =
    session.user.role === "SUPER_ADMIN" ? storeId : session.user.storeId;

  if (!targetStoreId || !productId || !quantity || !expiryDate) {
    return NextResponse.json(
      { error: "Store, product, quantity, and expiry date are required" },
      { status: 400 }
    );
  }

  const qtyChange = entryType === "OUT" ? -quantity : quantity;

  const entry = await prisma.$transaction(async (tx) => {
    const stockEntry = await tx.stockEntry.create({
      data: {
        storeId: targetStoreId,
        productId,
        quantity,
        batchNo: batchNo || "",
        expiryDate: new Date(expiryDate),
        entryType: entryType || "IN",
        notes: notes || "",
        addedById: session.user.id,
      },
    });

    await tx.stock.upsert({
      where: {
        storeId_productId: { storeId: targetStoreId, productId },
      },
      update: { quantity: { increment: qtyChange } },
      create: {
        storeId: targetStoreId,
        productId,
        quantity: Math.max(0, qtyChange),
      },
    });

    return stockEntry;
  });

  return NextResponse.json(entry, { status: 201 });
}
