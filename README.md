# GymStock Pro - Supplement Store Management System

A full-stack multi-store inventory management system built for gym supplement shops. Track stock across multiple stores, monitor expiry dates, and manage product entries — all from one centralized dashboard.

## Features

- **Multi-Store Management** — Add and manage multiple store locations
- **Role-Based Access** — Super Admin (full access) and Store Manager (store-specific access)
- **Product Catalog** — Manage gym supplements with categories (Protein, Creatine, Pre-Workout, BCAA, etc.)
- **Stock Tracking** — Real-time stock levels per store with low-stock alerts
- **Expiry Date Monitoring** — Dashboard alerts for products expiring within 30 days
- **Stock Entry Logging** — Record every stock IN/OUT with batch numbers, expiry dates, and who made the entry
- **Search & Filter** — Find products by name, brand, SKU, or category

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite (via Prisma ORM)
- **Auth**: NextAuth.js (Credentials)
- **UI**: Tailwind CSS
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm

### Installation

```bash
# Navigate to the project
cd store-management

# Install dependencies
npm install

# Set up database (generate client, push schema, seed data)
npm run setup
```

### Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Login Credentials

| Role          | Email                | Password    |
|---------------|----------------------|-------------|
| Super Admin   | admin@gymstock.com   | admin123    |
| Store Manager | manager@store1.com   | manager123  |
| Store Manager | manager@store2.com   | manager123  |

## Project Structure

```
store-management/
├── prisma/
│   ├── schema.prisma          # Database models
│   └── seed.ts                # Sample data seeder
├── src/
│   ├── app/
│   │   ├── (auth)/login/      # Login page
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/     # Main dashboard with stats & alerts
│   │   │   ├── stores/        # Store management (Super Admin)
│   │   │   ├── products/      # Product catalog
│   │   │   ├── stock/         # Stock inventory view
│   │   │   └── stock/entry/   # New stock entry form
│   │   └── api/
│   │       ├── auth/          # NextAuth endpoints
│   │       ├── dashboard/     # Dashboard stats API
│   │       ├── stores/        # Stores CRUD API
│   │       ├── products/      # Products CRUD API
│   │       └── stock/         # Stock & entries API
│   ├── components/
│   │   ├── AuthProvider.tsx   # Session provider wrapper
│   │   └── Sidebar.tsx        # Navigation sidebar
│   └── lib/
│       ├── auth.ts            # NextAuth configuration
│       ├── prisma.ts          # Prisma client singleton
│       └── types.ts           # TypeScript type definitions
├── .env                       # Environment variables
├── package.json
└── tailwind.config.ts
```

## Database Models

- **User** — Login accounts with roles (SUPER_ADMIN / STORE_MANAGER)
- **Store** — Physical store locations
- **Product** — Supplement products with SKU, category, brand, price
- **Stock** — Current quantity per product per store
- **StockEntry** — Every stock IN/OUT transaction with batch, expiry, who added it

## Useful Commands

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run db:studio     # Open Prisma Studio (visual DB editor)
npm run db:seed       # Re-seed the database
npm run db:push       # Push schema changes to DB
```
