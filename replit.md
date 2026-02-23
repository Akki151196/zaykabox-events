# Zayka Box - Event Catering Platform

## Overview
Zayka Box is a full-stack event catering website built with React, TypeScript, Vite, Express, and PostgreSQL. It allows users to browse catering packages, view package details, and go through a checkout flow. Admins can manage orders, packages, locations, and payments via a dedicated admin panel.

## Recent Changes
- 2026-02-22: Migrated from Lovable to Replit environment
  - Updated Vite config to use port 5000 and allow all hosts
  - Removed lovable-tagger plugin dependency
- 2026-02-22: Implemented ZaykaBox features
  - Added "Our Services" section to Index page featuring ZaykaBox, NinjaBuffet, and NinjaLive.
  - Updated service types in mock data with new descriptions and features.
  - Refined "How It Works" section to align with the new service flow.
- 2026-02-22: Added full-stack backend and admin panel
  - Set up Express server with Vite middleware integration
  - Created PostgreSQL database with Drizzle ORM (cities, packages, orders, payments tables)
  - Built admin dashboard at /admin with sidebar navigation
  - Admin pages: Dashboard, Orders, Packages (veg/non-veg), Locations, Payments
  - Seeded database with initial cities and packages
- 2026-02-22: Added authentication for admin panel
  - Integrated Replit Auth (OpenID Connect) for login via Google, GitHub, Apple, email
  - Protected all admin API routes with isAuthenticated middleware
  - Admin panel shows login screen for unauthenticated users
  - Public pages (home, packages, checkout) remain accessible without login
- 2026-02-22: Enhanced admin dashboard with analytics and operational features
  - Revenue dashboard: total, collected, and pending revenue cards
  - Order status breakdown with visual progress bars
  - Popular packages ranking by order count
  - Monthly revenue bar chart
  - Recent orders table on dashboard
  - Overdue order alerts (orders past event date not yet delivered)
  - Order search/filter by name, email, phone, status
  - Order detail view with status progress tracker
  - Package duplicate feature (one-click copy)
  - Package availability toggle (show/hide from customers)
  - Package filter by veg/non-veg, service type, active/hidden
  - Image URL support for packages with preview
  - Payment search/filter with summary cards
  - CSV export for orders and payments data
- 2026-02-23: Connected customer app to database (replaced mock data)
  - Public pages now fetch cities, packages from database API
  - Added /api/public/cities, /api/public/packages, /api/public/packages/:id endpoints
  - Active-only filtering: disabled cities/packages hidden from customers
  - Packages in disabled cities also hidden from customer app
  - Checkout now creates real orders in the database
  - PackageCard handles database shape (numeric IDs, optional images)
- 2026-02-23: Implemented role-based access control (RBAC)
  - Added role column to users table (default "user", admin users get "admin")
  - Created isAdmin middleware that verifies role from database
  - All admin API routes now require admin role (not just authentication)
  - Frontend shows "Access Denied" screen for non-admin users at /admin
  - Login callback redirects admins to /admin, regular users to /
  - Non-admin users cannot access any admin data via API (403 Forbidden)

## Project Architecture
- **Framework**: React 18 + TypeScript + Vite
- **Backend**: Express.js + PostgreSQL + Drizzle ORM
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: react-router-dom v6
- **State Management**: @tanstack/react-query, React Context (EventContext)
- **UI Components**: Radix UI primitives via shadcn/ui

### Directory Structure
```
src/
  App.tsx              - Main app with public and admin routes
  main.tsx             - Entry point
  index.css            - Global styles
  components/          - Reusable UI components (AdminLayout, Header, Footer, etc.)
  pages/               - Public pages (Index, Packages, PackageDetail, Checkout, NotFound)
  pages/admin/         - Admin pages (Dashboard, AdminOrders, AdminPackages, AdminLocations, AdminPayments)
  contexts/            - React contexts (EventContext)
  hooks/               - Custom hooks
  data/                - Static data files (mockData for public pages)
  lib/                 - Utility functions (api.ts, utils.ts)
  assets/              - Static assets
  test/                - Test files
server/
  index.ts             - Express server entry point with Vite middleware
  db.ts                - Database connection (Drizzle + pg)
  routes.ts            - API routes for CRUD operations
  storage.ts           - Storage interface for database operations
  seed.ts              - Database seed script
shared/
  schema.ts            - Drizzle schema (cities, packages, orders, payments)
```

### Key Pages
- `/` - Home page (Index)
- `/packages` - Browse catering packages
- `/packages/:id` - Package detail view
- `/checkout` - Checkout flow
- `/admin` - Admin dashboard
- `/admin/orders` - Manage orders
- `/admin/packages` - Manage packages (add veg/non-veg)
- `/admin/locations` - Manage cities/locations
- `/admin/payments` - Manage payments

### API Endpoints
- `GET/POST /api/cities` - List/create cities
- `PATCH/DELETE /api/cities/:id` - Update/delete city
- `GET/POST /api/packages` - List/create packages
- `GET/PATCH/DELETE /api/packages/:id` - Get/update/delete package
- `GET/POST /api/orders` - List/create orders
- `GET/PATCH /api/orders/:id` - Get/update order
- `GET/POST /api/payments` - List/create payments
- `PATCH /api/payments/:id` - Update payment

## Running the Project
- Dev server: `npm run dev` (Express + Vite on port 5000)
- Build: `npm run build`
- DB push: `npm run db:push`
- Deployment: Autoscale with Express backend

## User Preferences
- Prefers "ZaykaBox" branding over "NinjaBox"
