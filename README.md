# Navya Grand — Restaurant Management System & Dynamic CMS

Production-ready Next.js 15 + Prisma ORM + MySQL platform for **Navya Grand Multi-Cuisine Restaurant & Banquet Hall** (Vidyanagar, Guntur).

## Features
- **MySQL + Prisma ORM Backend**: Normalized schema covering Website CMS, Menu Management, Orders & Status History, Customers, Table Reservations, Banquet Halls/Packages/Enquiries, Contact Messages, Media Assets, RBAC Roles/Permissions, and Activity Logs.
- **Full Existing Website Migration**: Idempotent seed script (`prisma/seed.ts`) imports all 9 menu categories, 26 dishes (with Telugu names & variants), hero slides, services, about & culinary pillars, hygiene standards & RATIONAL/IFB pillars, 32 gallery images across 4 categories, 2 banquet halls, 4 catering packages, testimonials, contact info (`+91 91543 30011` WhatsApp), and SEO metadata.
- **Dynamic Admin Dashboard (`/admin` & `/admin/login`)**:
  - Real-time MySQL analytics, date filters, and 7-day order/revenue charts.
  - Complete Website CMS (Hero Slider, Services, About, Hygiene, Testimonials, Gallery, Banquet Halls/Packages, Contact/Delivery/Footer, Pages & SEO) with Draft/Publish states and instant Next.js route revalidation.
  - Menu Management (CRUD, search/filter/sort, bulk availability, image upload, categories).
  - Operations (Orders with status history, Table Reservations, Banquet Enquiries, Contact Messages, Customer directory).
  - Security & Audit Trail (bcryptjs password hashing, HTTP-only DB sessions, login rate limiting, 5 RBAC roles, Activity Logs).
- **Configurable Image Storage (`src/lib/storage.ts`)**: Supports `local` (dev), `cloudinary`, and `vercel_blob` (production).

---

## 1. Prerequisites
- **Node.js** `>= 20.0.0`
- **MySQL** `8.0+` (local, PlanetScale/Railway/Aiven/AWS RDS, or any hosted MySQL instance)

---

## 2. Environment Variables
Copy `.env.example` to `.env` and configure your values:

```bash
cp .env.example .env
```

Required variables:
```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/navya_grand?sslaccept=strict"
ADMIN_SESSION_SECRET="replace-with-32-plus-char-random-secret"
ADMIN_DEFAULT_USERNAME="admin"
ADMIN_DEFAULT_PASSWORD="YourStrongAdminPassword!"
```

Image storage (for Vercel / production, use `cloudinary` or `vercel_blob` instead of `local`):
```env
IMAGE_STORAGE_PROVIDER="local" # local | cloudinary | vercel_blob
IMAGE_STORAGE_ACCESS_KEY=""
IMAGE_STORAGE_SECRET_KEY=""
IMAGE_STORAGE_BUCKET=""
IMAGE_STORAGE_REGION=""
IMAGE_STORAGE_PUBLIC_URL=""
```

Optional payments:
```env
RESTAURANT_UPI_ID="navyagrand@okicici"
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
```

---

## 3. Database Setup, Migrations & Seeding

1. **Install dependencies & generate Prisma Client**:
   ```bash
   npm install
   npx prisma generate
   ```

2. **Apply MySQL migrations**:
   ```bash
   npx prisma migrate deploy
   ```
   *(For local schema iteration, you can also use `npx prisma migrate dev`.)*

3. **Seed all existing website content & initial Super Admin**:
   ```bash
   npm run db:seed
   ```
   This script is **idempotent**—it will never overwrite existing customized records and prints a complete Migration Report verifying all migrated records and image paths.

---

## 4. Development & Production Commands

- **Run development server**:
  ```bash
  npm run dev
  ```
- **Typecheck**:
  ```bash
  npx tsc --noEmit
  ```
- **Production build**:
  ```bash
  npm run build
  npm run start
  ```

---

## 5. Production Deployment (Vercel + Hosted MySQL)

1. Provision an externally hosted MySQL 8 database and obtain its `DATABASE_URL`.
2. Add all environment variables (`DATABASE_URL`, `ADMIN_SESSION_SECRET`, `ADMIN_DEFAULT_USERNAME`, `ADMIN_DEFAULT_PASSWORD`, `IMAGE_STORAGE_PROVIDER=cloudinary` or `vercel_blob`, and storage keys) in your Vercel Project Settings.
3. Run migrations & seed against the production database once:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Deploy to Vercel (`vercel --prod` or push to your connected GitHub branch). The build script automatically runs `prisma generate && next build`.
