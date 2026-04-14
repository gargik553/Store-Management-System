import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  const where: any = {};
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { brand: { contains: search } },
      { sku: { contains: search } },
    ];
  }

  const storeFilter =
    session.user.role === "SUPER_ADMIN" ? {} : { storeId: session.user.storeId! };

  const products = await prisma.product.findMany({
    where,
    include: {
      stocks: {
        where: storeFilter,
        include: { store: { select: { name: true } } },
      },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, brand, category, description, sku, unit, price } = body;

  if (!name || !brand || !category || !sku) {
    return NextResponse.json(
      { error: "Name, brand, category, and SKU are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.product.findUnique({ where: { sku } });
  if (existing) {
    return NextResponse.json({ error: "SKU already exists" }, { status: 409 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      brand,
      category,
      description: description || "",
      sku,
      unit: unit || "piece",
      price: price || 0,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
