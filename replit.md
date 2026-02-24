# Zayka Box - Event Catering Platform

## Overview
Zayka Box is a full-stack event catering website built with React, TypeScript, Vite, Express, and PostgreSQL. It allows users to browse catering packages, view package details, and go through a checkout flow. Admins can manage orders, packages, locations, payments, testimonials, and gallery via a dedicated admin panel.

## Recent Changes
- 2026-02-22: Migrated from Lovable to Replit environment
  - Updated Vite config to use port 5000 and allow all hosts
  - Removed lovable-tagger plugin dependency
- 2026-02-22: Implemented ZaykaBox features
  - Added "Our Services" section to Index page featuring ZaykaBox, ZaykaBuffet, and ZaykaLive.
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
- 2026-02-23: Package pricing and customization overhaul
  - Added price slab fields (priceSlab1, priceSlab2) for guest-range-based pricing
  - Created 6 new packages: Silver/Gold/Platinum × Veg/NonVeg for 10-50 guest range
  - Default guest count changed from 50 to 10
  - PackageDetail shows slab pricing (10-25 vs 26-50 guest rates) with active highlighting
  - "Customize Your Menu" feature: customers can add extra dishes with live price updates
  - Live cost calculation with GST (5%), add-ons, custom items, service/delivery fees
  - Guest count +/- buttons and slider with min/max validation (min 10 guests enforced)
  - PackageCard now shows "from ₹X/person" for slab-priced packages + "View Details" button
  - Checkout page includes guest count adjustment, full price breakdown, selected add-ons
  - Backend validation: minimum 10 guests enforced on order creation API
  - Admin login redirect fixed: session saved before role-based redirect
- 2026-02-23: Added advanced features
  - Database tables: testimonials, gallery_items, order_status_history
  - Package tiers (Silver/Gold/Platinum) with tier-specific badges, staff count, decoration
  - Structured add-ons with per-item pricing
  - Profit tracking: estimatedRawCost, staffCost, transportCost per order
  - Event-day live tracking with 6-status workflow
  - Admin testimonials CRUD with active toggle
  - Admin gallery CRUD with event type filtering
  - Admin order detail with profit calculator and event tracking timeline
  - Premium Event Showcase on homepage (gallery grid, testimonials carousel, animated stats)
  - Trust badges component (FSSAI Certified, Hygiene Assured, events count, rating)
  - Tier filter on public packages page
  - Enhanced admin analytics: profit metrics, tier distribution, profit-by-package
- 2026-02-23: Customer order tracking & auth fix
  - Built /track-order page with 6-step progress visualization (confirmed → delivered)
  - Status history timeline showing all status changes with timestamps
  - Order ID shown in booking confirmation with link to tracking page
  - "Track Order" link added to header navigation
  - Fixed session cookie sameSite setting (lax) for deployed auth flow
- 2026-02-23: Customer experience improvements
  - Floating WhatsApp chat button on all public pages with pulse animation
  - Mobile hamburger menu with slide-down navigation (auto-close on nav/outside click)
  - Enhanced booking confirmation: order ID card with copy button, WhatsApp share, next steps timeline
  - Skeleton loading states for packages page
  - Staggered slide-up animations for package cards
  - Fade-in page transitions for Packages and PackageDetail
  - Scroll-to-top on page navigation
  - Mobile floating "Book Now" bar on PackageDetail page
- 2026-02-23: Simplified booking flow & admin content management
  - Packages page: inline filter controls (diet, service type, tier, guest count) - no configurator required
  - All packages shown by default, filters are optional
  - Extra menu items moved from hardcoded array to database (extra_menu_items table)
  - Admin Extra Menu Items CRUD page (/admin/extra-menu) with category, pricing, veg/non-veg, active toggle
  - Admin Banner Management page (/admin/banners) for hero images, titles, CTAs
  - Dynamic HeroSection: fetches banners from DB, auto-cycles with crossfade, fallback to static content
  - Admin Daily Dish management UI on Dashboard (update name, description, image, veg toggle)
  - Database tables added: extra_menu_items, banners
  - Seeded 17 extra menu items from previously hardcoded data
- 2026-02-24: City selector centering & admin-editable site stats
  - CitySelector uses flex-wrap + justify-center to center cities when only 2-3 exist
  - Added site_settings table for admin-editable homepage stats (Events Served, Cities, Happy Guests, Average Rating)
  - EventShowcase fetches stats from /api/public/site-settings instead of hardcoded values
  - Admin Dashboard includes Site Statistics editor card with per-field save buttons
- 2026-02-24: Replaced Replit OIDC auth with username/password authentication
  - Removed OpenID Connect dependency, replaced with bcrypt-based password auth
  - Added username and password columns to users table
  - Session-based auth with express-session + connect-pg-simple
  - Admin login page with username/password form, show/hide password toggle
  - Seeded initial admin user (username: admin)
  - Admin user management page (/admin/users) with full CRUD
  - Admins can create/edit/delete users and assign admin/user roles
  - Self-deletion protection (admin cannot delete own account)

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
  components/          - Reusable UI components (AdminLayout, Header, Footer, EventShowcase, TrustBadges, etc.)
  pages/               - Public pages (Index, Packages, PackageDetail, Checkout, NotFound)
  pages/admin/         - Admin pages (Dashboard, AdminOrders, AdminOrderDetail, AdminPackages, AdminLocations, AdminPayments, AdminTestimonials, AdminGallery, AdminExtraMenuItems, AdminBanners)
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
  schema.ts            - Drizzle schema (cities, packages, orders, payments, testimonials, gallery_items, order_status_history, users)
```

### Key Pages
- `/` - Home page (Index) with hero, services, how it works, event showcase, trust badges
- `/packages` - Browse catering packages with inline filters (diet, service, tier, guests)
- `/packages/:id` - Package detail view with tier badge, add-ons, decoration/staff info
- `/checkout` - Checkout flow with order ID + tracking link on confirmation
- `/track-order` - Customer order tracking with 6-step progress visualization
- `/admin` - Admin dashboard with profit metrics, charts, tier distribution
- `/admin/orders` - Manage orders with search/filter
- `/admin/orders/:id` - Order detail with profit calculator and event tracking
- `/admin/packages` - Manage packages (add veg/non-veg) with tiers, add-ons
- `/admin/locations` - Manage cities/locations
- `/admin/payments` - Manage payments
- `/admin/testimonials` - Manage testimonials
- `/admin/gallery` - Manage event gallery
- `/admin/extra-menu` - Manage extra menu items (CRUD, pricing, categories)
- `/admin/banners` - Manage homepage hero banners (images, titles, CTAs)

### API Endpoints
#### Admin (requires admin role)
- `GET/POST /api/cities` - List/create cities
- `PATCH/DELETE /api/cities/:id` - Update/delete city
- `GET/POST /api/packages` - List/create packages
- `GET/PATCH/DELETE /api/packages/:id` - Get/update/delete package
- `GET/POST /api/orders` - List/create orders
- `GET/PATCH /api/orders/:id` - Get/update order
- `GET/POST /api/payments` - List/create payments
- `PATCH /api/payments/:id` - Update payment
- `GET/POST /api/testimonials` - List/create testimonials
- `PATCH/DELETE /api/testimonials/:id` - Update/delete testimonial
- `GET/POST /api/gallery` - List/create gallery items
- `PATCH/DELETE /api/gallery/:id` - Update/delete gallery item
- `GET /api/admin/stats` - Dashboard statistics with profit metrics
- `POST /api/orders/:id/status-history` - Add status history entry
- `GET /api/orders/:id/status-history` - Get order status history
- `GET/POST /api/extra-menu-items` - List/create extra menu items
- `PATCH/DELETE /api/extra-menu-items/:id` - Update/delete extra menu item
- `GET/POST /api/banners` - List/create banners
- `PATCH/DELETE /api/banners/:id` - Update/delete banner
- `GET/POST /api/daily-dish` - Get/update daily complimentary dish

#### Public (no auth required)
- `GET /api/public/cities` - Active cities only
- `GET /api/public/packages` - Active packages in active cities
- `GET /api/public/packages/:id` - Single package detail
- `GET /api/public/testimonials` - Active testimonials
- `GET /api/public/gallery` - Active gallery items
- `GET /api/public/order-tracking/:id` - Customer order tracking
- `POST /api/public/orders` - Create order from checkout
- `GET /api/public/extra-menu-items` - Active extra menu items
- `GET /api/public/banners` - Active banners for hero section
- `GET /api/public/daily-dish` - Current daily complimentary dish

### Database Tables
- **cities** - City/location data with active toggle
- **packages** - Catering packages with tiers (silver/gold/platinum), add-ons, veg/non-veg
- **orders** - Customer orders with cost tracking (estimatedRawCost, staffCost, transportCost)
- **payments** - Payment records linked to orders
- **testimonials** - Customer testimonials with active toggle
- **gallery_items** - Event gallery images with event type
- **order_status_history** - Timestamped status change log for orders
- **users** - User accounts with role (user/admin)
- **extra_menu_items** - Admin-managed extra dishes with category, pricing, veg/non-veg, active toggle
- **banners** - Homepage hero banners with title, subtitle, image, CTA button, sort order
- **daily_dish** - Daily complimentary dish (single active record)
- **site_settings** - Key-value store for editable homepage stats (events served, cities, guests, rating)

## Running the Project
- Dev server: `npm run dev` (Express + Vite on port 5000)
- Build: `npm run build`
- DB push: `npm run db:push`
- Deployment: Autoscale with Express backend

## User Preferences
- All branding uses "Zayka" prefix: ZaykaBox, ZaykaBuffet, ZaykaLive (no "Ninja" references)
