import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  const productId = searchParams.get("productId");
  const limit = parseInt(searchParams.get("limit") || "50");

  const where: any = {};
  if (session.user.role !== "SUPER_ADMIN") {
    where.storeId = session.user.storeId;
  } else if (storeId) {
    where.storeId = storeId;
  }
  if (productId) where.productId = productId;

  const entries = await prisma.stockEntry.findMany({
    where,
    include: {
      product: { select: { name: true, brand: true, sku: true } },
      store: { select: { name: true } },
      addedBy: { select: { name: true } },
    },
    orderBy: { entryDate: "desc" },
    take: limit,
  });

  return NextResponse.json(entries);
}
