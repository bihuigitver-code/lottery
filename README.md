# LottoVerify — Lottery Ticket Search & Management System

A full-stack Lottery Ticket Search & Management System built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **Neon Tech PostgreSQL**.

## Features

- **Public Ticket Search (`/`)**: Search by Ticket Number or Mobile Number with instant input validation and live draw schedule preview.
- **User Lottery Dashboard (`/dashboard`)**:
  - **Winner State**: Confetti celebration animation, winning prize display, verified winner badge.
  - **Not a Winner State**: Clean finalized draw card (`Better Luck Next Time`).
  - **Result Pending State**: Clear pending state whenever results are not yet assigned or published.
  - **No Ticket Found**: Clean empty state when no database record matches.
  - Strictly enforces that winners are only displayed when explicitly assigned by an admin AND published.
- **Secure Admin Portal (`/admin`)**:
  - Protected by signed HTTP-only JWT cookies (`jose` + `src/proxy.ts`) and bcrypt password hashing.
  - **Dashboard Overview**: Live KPI cards + Collections vs. Prize Money bar chart + Result Distribution donut chart.
  - **Winner Management**: Search ticket, assign lottery number, mark Winner / Not Winner, set prize amount, publish results, or revoke assignment with full `AuditLog` tracking.
  - **Ticket Management**: Create, assign, edit, filter, and delete tickets.
  - **User Management**: Add, edit, delete, search by name/mobile/ticket, and inspect complete user profiles.
  - **Lottery Draw Management**: Create draws, manage Active/Completed status, and publish or hide results.
  - **Audit Logs**: Full history of admin actions with previous and updated snapshots.

## Setup with Neon PostgreSQL

1. Copy `.env.example` to `.env` (already created for local setup) and paste your Neon Tech PostgreSQL connection strings:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@ep-...-pooler.region.aws.neon.tech/neondb?sslmode=require"
   DIRECT_URL="postgresql://USER:PASSWORD@ep-...region.aws.neon.tech/neondb?sslmode=require"
   AUTH_SECRET="your-random-32-char-secret"
   ADMIN_EMAIL="admin@lottoverify.com"
   ADMIN_PASSWORD="Admin@123456"
   ```
2. Push the Prisma schema to Neon:
   ```bash
   npx prisma db push
   ```
3. Seed sample users, draws, tickets, winners, and the default admin account:
   ```bash
   npx prisma db seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Sample Seeded Records

- **Admin Login (`/admin/login`)**: `admin@lottoverify.com` / `Admin@123456`
- **Winner Ticket**: `LV-2026-1001` (or mobile `9876543210` which also owns a Pending ticket)
- **Not a Winner Ticket**: `LV-2026-1002`
- **Result Pending Ticket**: `LV-2026-3001` or `LV-2026-3002`
