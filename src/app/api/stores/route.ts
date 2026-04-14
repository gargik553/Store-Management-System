import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const where = session.user.role === "SUPER_ADMIN" ? {} : { id: session.user.storeId! };

  const stores = await prisma.store.findMany({
    where,
    include: {
      _count: { select: { users: true, stocks: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(stores);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, address, phone } = body;

  if (!name || !address) {
    return NextResponse.json({ error: "Name and address are required" }, { status: 400 });
  }

  const store = await prisma.store.create({
    data: { name, address, phone: phone || "" },
  });

  return NextResponse.json(store, { status: 201 });
}
