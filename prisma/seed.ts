import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create stores
  const store1 = await prisma.store.upsert({
    where: { id: "store-1" },
    update: {},
    create: {
      id: "store-1",
      name: "GymStock Downtown",
      address: "123 Main Street, Downtown",
      phone: "+1 555-0101",
    },
  });

  const store2 = await prisma.store.upsert({
    where: { id: "store-2" },
    update: {},
    create: {
      id: "store-2",
      name: "GymStock Mall",
      address: "456 Shopping Mall, 2nd Floor",
      phone: "+1 555-0102",
    },
  });

  const store3 = await prisma.store.upsert({
    where: { id: "store-3" },
    update: {},
    create: {
      id: "store-3",
      name: "GymStock West Side",
      address: "789 West Avenue, Suite 5",
      phone: "+1 555-0103",
    },
  });

  console.log("Stores created");

  // Create users
  const adminPassword = await bcrypt.hash("admin123", 10);
  const managerPassword = await bcrypt.hash("manager123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gymstock.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@gymstock.com",
      password: adminPassword,
      role: "SUPER_ADMIN",
    },
  });

  const manager1 = await prisma.user.upsert({
    where: { email: "manager@store1.com" },
    update: {},
    create: {
      name: "Rahul Sharma",
      email: "manager@store1.com",
      password: managerPassword,
      role: "STORE_MANAGER",
      storeId: store1.id,
    },
  });

  const manager2 = await prisma.user.upsert({
    where: { email: "manager@store2.com" },
    update: {},
    create: {
      name: "Priya Patel",
      email: "manager@store2.com",
      password: managerPassword,
      role: "STORE_MANAGER",
      storeId: store2.id,
    },
  });

  console.log("Users created");

  // Create products
  const products = [
    { id: "prod-1", name: "Gold Standard Whey", brand: "Optimum Nutrition", category: "Protein", sku: "WP-ON-001", unit: "bottle", price: 59.99 },
    { id: "prod-2", name: "Serious Mass", brand: "Optimum Nutrition", category: "Mass Gainer", sku: "MG-ON-001", unit: "bottle", price: 49.99 },
    { id: "prod-3", name: "C4 Original", brand: "Cellucor", category: "Pre-Workout", sku: "PW-CL-001", unit: "bottle", price: 39.99 },
    { id: "prod-4", name: "Creatine Monohydrate", brand: "MuscleTech", category: "Creatine", sku: "CR-MT-001", unit: "bottle", price: 24.99 },
    { id: "prod-5", name: "BCAA Energy", brand: "EVL Nutrition", category: "BCAA", sku: "BC-EVL-001", unit: "bottle", price: 29.99 },
    { id: "prod-6", name: "Opti-Men Multivitamin", brand: "Optimum Nutrition", category: "Vitamins", sku: "VT-ON-001", unit: "bottle", price: 19.99 },
    { id: "prod-7", name: "Hydroxycut Hardcore", brand: "MuscleTech", category: "Fat Burner", sku: "FB-MT-001", unit: "bottle", price: 34.99 },
    { id: "prod-8", name: "ISO 100 Whey", brand: "Dymatize", category: "Protein", sku: "WP-DM-001", unit: "bottle", price: 64.99 },
    { id: "prod-9", name: "Mass Tech Extreme", brand: "MuscleTech", category: "Mass Gainer", sku: "MG-MT-001", unit: "packet", price: 54.99 },
    { id: "prod-10", name: "Fish Oil Omega-3", brand: "NOW Foods", category: "Vitamins", sku: "VT-NW-001", unit: "bottle", price: 14.99 },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: product,
    });
  }

  console.log("Products created");

  // Create stock and entries
  const stockData = [
    { storeId: store1.id, productId: "prod-1", qty: 25, batch: "B2026-001", expiry: "2027-03-15" },
    { storeId: store1.id, productId: "prod-2", qty: 15, batch: "B2026-002", expiry: "2027-01-20" },
    { storeId: store1.id, productId: "prod-3", qty: 30, batch: "B2026-003", expiry: "2026-12-10" },
    { storeId: store1.id, productId: "prod-4", qty: 3, batch: "B2026-004", expiry: "2027-06-01" },
    { storeId: store1.id, productId: "prod-5", qty: 20, batch: "B2026-005", expiry: "2026-05-10" },
    { storeId: store2.id, productId: "prod-1", qty: 18, batch: "B2026-006", expiry: "2027-02-28" },
    { storeId: store2.id, productId: "prod-3", qty: 2, batch: "B2026-007", expiry: "2026-11-15" },
    { storeId: store2.id, productId: "prod-6", qty: 40, batch: "B2026-008", expiry: "2027-08-20" },
    { storeId: store2.id, productId: "prod-7", qty: 12, batch: "B2026-009", expiry: "2026-09-05" },
    { storeId: store2.id, productId: "prod-8", qty: 8, batch: "B2026-010", expiry: "2027-04-12" },
    { storeId: store3.id, productId: "prod-1", qty: 10, batch: "B2026-011", expiry: "2027-01-01" },
    { storeId: store3.id, productId: "prod-9", qty: 5, batch: "B2026-012", expiry: "2026-07-30" },
    { storeId: store3.id, productId: "prod-10", qty: 50, batch: "B2026-013", expiry: "2027-12-31" },
    { storeId: store3.id, productId: "prod-4", qty: 0, batch: "B2025-014", expiry: "2026-04-20" },
  ];

  for (const item of stockData) {
    await prisma.stockEntry.create({
      data: {
        storeId: item.storeId,
        productId: item.productId,
        quantity: item.qty,
        batchNo: item.batch,
        expiryDate: new Date(item.expiry),
        entryType: "IN",
        addedById: admin.id,
        notes: "Initial stock seeding",
      },
    });

    await prisma.stock.upsert({
      where: {
        storeId_productId: { storeId: item.storeId, productId: item.productId },
      },
      update: { quantity: item.qty },
      create: {
        storeId: item.storeId,
        productId: item.productId,
        quantity: item.qty,
      },
    });
  }

  console.log("Stock entries created");

  // Create customers
  const customers = [
    { id: "cust-1", name: "Amit Singh", email: "amit.singh@email.com", phone: "+91 98765-43210", address: "45 MG Road, Pune", notes: "Prefers whey protein, trains 6 days/week" },
    { id: "cust-2", name: "Neha Gupta", email: "neha.gupta@email.com", phone: "+91 87654-32109", address: "12 Park Street, Mumbai", notes: "Vegetarian, interested in plant-based supplements" },
    { id: "cust-3", name: "Vikram Joshi", email: "vikram.j@email.com", phone: "+91 76543-21098", address: "78 Lake View, Bangalore", notes: "Competitive bodybuilder, bulk orders" },
    { id: "cust-4", name: "Sanya Kapoor", email: "sanya.k@email.com", phone: "+91 65432-10987", address: "23 Hill Road, Delhi", notes: "Fitness instructor, recommends products to clients" },
    { id: "cust-5", name: "Rohan Mehta", email: "rohan.m@email.com", phone: "+91 54321-09876", address: "56 Ring Road, Hyderabad", notes: "New to supplements, needs guidance" },
  ];

  for (const cust of customers) {
    await prisma.customer.upsert({
      where: { id: cust.id },
      update: {},
      create: cust,
    });
  }

  console.log("Customers created");

  // Create sales with items
  const salesData = [
    {
      customerId: "cust-1",
      storeId: store1.id,
      saleDate: new Date("2026-04-01"),
      notes: "Regular monthly purchase",
      items: [
        { productId: "prod-1", quantity: 2, price: 59.99 },
        { productId: "prod-4", quantity: 1, price: 24.99 },
      ],
    },
    {
      customerId: "cust-1",
      storeId: store1.id,
      saleDate: new Date("2026-03-05"),
      notes: "",
      items: [
        { productId: "prod-1", quantity: 1, price: 59.99 },
        { productId: "prod-5", quantity: 2, price: 29.99 },
      ],
    },
    {
      customerId: "cust-2",
      storeId: store2.id,
      saleDate: new Date("2026-04-10"),
      notes: "Asked about vegan protein options",
      items: [
        { productId: "prod-6", quantity: 1, price: 19.99 },
        { productId: "prod-3", quantity: 1, price: 39.99 },
      ],
    },
    {
      customerId: "cust-3",
      storeId: store1.id,
      saleDate: new Date("2026-04-12"),
      notes: "Bulk order for competition prep",
      items: [
        { productId: "prod-1", quantity: 3, price: 59.99 },
        { productId: "prod-2", quantity: 2, price: 49.99 },
        { productId: "prod-4", quantity: 2, price: 24.99 },
        { productId: "prod-5", quantity: 1, price: 29.99 },
      ],
    },
    {
      customerId: "cust-3",
      storeId: store2.id,
      saleDate: new Date("2026-03-20"),
      notes: "",
      items: [
        { productId: "prod-8", quantity: 2, price: 64.99 },
        { productId: "prod-7", quantity: 1, price: 34.99 },
      ],
    },
    {
      customerId: "cust-4",
      storeId: store3.id,
      saleDate: new Date("2026-04-08"),
      notes: "For her fitness studio clients",
      items: [
        { productId: "prod-10", quantity: 5, price: 14.99 },
        { productId: "prod-9", quantity: 1, price: 54.99 },
      ],
    },
    {
      customerId: "cust-5",
      storeId: store2.id,
      saleDate: new Date("2026-04-13"),
      notes: "First purchase, recommended starter stack",
      items: [
        { productId: "prod-1", quantity: 1, price: 59.99 },
        { productId: "prod-4", quantity: 1, price: 24.99 },
        { productId: "prod-6", quantity: 1, price: 19.99 },
      ],
    },
  ];

  for (const sale of salesData) {
    const totalAmount = sale.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    await prisma.sale.create({
      data: {
        customerId: sale.customerId,
        storeId: sale.storeId,
        totalAmount,
        saleDate: sale.saleDate,
        notes: sale.notes,
        items: {
          create: sale.items,
        },
      },
    });
  }

  console.log("Sales created");
  console.log("\nSeeding complete! You can now log in with:");
  console.log("  Super Admin:    admin@gymstock.com / admin123");
  console.log("  Store Manager:  manager@store1.com / manager123");
  console.log("  Store Manager:  manager@store2.com / manager123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
