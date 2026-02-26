# Zayka Box - Event Catering Platform

## Overview
Zayka Box is a full-stack event catering website and admin platform. It enables users to browse catering packages, view details, customize menus with add-ons, and complete a checkout process. The platform supports various service types like ZaykaBox, ZaykaBuffet, and ZaykaLive. The integrated admin panel allows administrators to manage orders, packages, locations, payments, testimonials, gallery items, extra menu items, and homepage banners, along with comprehensive analytics including profit tracking, revenue dashboards, and operational features. The project aims to provide a seamless catering booking experience for customers and efficient management tools for administrators.

## User Preferences
All branding uses "Zayka" prefix: ZaykaBox, ZaykaBuffet, ZaykaLive.

## System Architecture
Zayka Box is built as a full-stack application using React 18 with TypeScript and Vite for the frontend, and Express.js with PostgreSQL and Drizzle ORM for the backend.

### UI/UX Decisions
- **Styling**: Tailwind CSS and shadcn/ui components are used for a consistent and modern look.
- **Dynamic Content**: Hero sections, site statistics, and package details are dynamically fetched from the database, allowing admin content management.
- **Responsive Design**: Includes mobile-specific features like a floating WhatsApp button, hamburger menu, and mobile "Book Now" bar.
- **Enhanced Customer Experience**: Features skeleton loading states, staggered animations for package cards, fade-in page transitions, and scroll-to-top navigation.
- **Admin Panel**: Dedicated admin dashboard with sidebar navigation, analytics, data tables, search/filter functionalities, and CRUD interfaces for various entities.

### Technical Implementations
- **Frontend**:
    - **Framework**: React 18, TypeScript, Vite.
    - **Routing**: `react-router-dom` v6 for navigation.
    - **State Management**: `@tanstack/react-query` for data fetching and caching, and React Context (EventContext) for global state.
    - **Admin Authentication**: Token-based authentication for secure API communication, supporting both session cookies and Authorization headers to address iframe cookie issues.
    - **Customer Authentication**: OTP-based phone login via `CustomerAuthContext`. Protected routes (`/my-orders`, `/track-order`) require customer login. OTP login modal with 4-digit code, rate limiting, and token-based sessions stored in `customer_tokens` table.
- **Backend**:
    - **Framework**: Express.js.
    - **Database**: PostgreSQL with Drizzle ORM for schema definition and database interactions.
    - **Admin Authentication**: Username/password authentication with `bcrypt` for password hashing and `express-session` with `connect-pg-simple` for session management.
    - **Customer Authentication**: OTP-based phone login. Tables: `otp_verifications` (codes with 5min expiry, attempt limits), `customer_tokens` (7-day bearer tokens). APIs: `/api/public/send-otp`, `/api/public/verify-otp`, `/api/public/customer-me`, `/api/public/customer-logout`. OTP currently returned in API response (`debug_otp`) for development; integrate Twilio for production SMS delivery.
    - **Authorization**: Role-based access control (RBAC) implemented with `isAdmin` middleware for admin routes. Customer routes protected by customer bearer token validation.
    - **API Design**: Clear separation of public, customer-authenticated, and admin API endpoints.
    - **Pricing & Customization**: Supports guest-range-based pricing (price slabs), customizable menus with extra dishes, and real-time cost calculation including GST, add-ons, and service fees.
    - **Order Tracking**: Implements a 6-step order tracking system with status history visualization for customers.
    - **Admin Management**: Comprehensive CRUD operations for packages, orders, payments, testimonials, gallery items, extra menu items, banners, and daily dishes. Includes features like package duplication, availability toggles, and data export.
    - **Image URL Security**: All image URLs validated before saving to DB (HTTPS-only, blocks javascript:/data:/blob:/vbscript: schemes, SSRF prevention via private IP blocklist). Client-side: `src/lib/imageUtils.ts` exports `isValidImageUrl`, `sanitizeImageUrl`, `sanitizeLinkUrl`. Server-side: `server/imageValidation.ts` validates all POST/PATCH routes that accept image fields (packages, testimonials, gallery, daily-dish, banners, promo-banners).
    - **SafeImage Component**: `src/components/SafeImage.tsx` — drop-in `<img>` replacement used across all components. Features: URL sanitisation, skeleton loading state, graceful fallback (ImageIcon placeholder), lazy loading by default, `console.error` logging of broken URLs with timestamp for monitoring. Replaces all bare `<img>` tags site-wide.
    - **Static Package Images**: Default package photos stored in both `src/assets/` (for Vite imports) and `public/assets/` (served at `/assets/*.jpg` URL path by dev server and production build).
    - **Deployment & Health Check**: Server startup is optimized for fast health checks. In production, `dist/index.html` is cached in memory at startup and served for both `/` and the SPA catch-all `/{*splat}` — zero disk I/O per request. `/health` returns JSON immediately. Port opens before any async DB/auth/seed work. Express 5 uses `/{*splat}` syntax for catch-all routes (path-to-regexp v8). Deployment target: autoscale, build: `npm run build`, run: `npm run start` (sets NODE_ENV=production). Dev uses `npm run dev` (sets NODE_ENV=development for Vite HMR).

### Feature Specifications
- **Customer Features**:
    - Browse packages by diet, service type, tier, and guest count.
    - Detailed package view with pricing slabs, add-on selection, and live cost calculation.
    - Streamlined checkout flow with booking confirmation and order tracking link.
    - OTP-based phone login required to access My Orders and Track Order. Login modal triggered automatically when accessing protected pages.
    - Dedicated `/track-order` page with visual progress and status history. Supports `?id=` query param for direct deep-linking. Only shows orders belonging to the logged-in customer.
    - `/my-orders` page: automatically loads orders for the logged-in customer, order cards with Track button.
    - Checkout confirmation links to track specific order and view all orders.
    - Homepage showcases premium events, testimonials, and trust badges.
- **Admin Features**:
    - **Dashboard**: Overview of revenue (total, collected, pending), order status breakdown, popular packages, monthly revenue charts, recent orders, and overdue alerts.
    - **Order Management**: Search, filter, update order status, view profit calculations and event tracking timelines. Order detail shows selected complimentary dish.
    - **Content Management**: CRUD for packages (including tiers, add-ons, image uploads via object storage), cities, extra menu items, testimonials, event gallery items, homepage banners, and complimentary dishes.
    - **Image Upload**: All admin image fields use direct file upload to `public/uploads/` via a custom `POST /api/uploads/file` multipart endpoint (admin-only, UUID filenames, 2MB cap, JPG/PNG/WebP only). Files are served at `/uploads/<filename>` from the same server. Reusable `ImageUpload` component handles upload, preview, and removal. Implementation: `server/uploadRoute.ts`, `src/components/ImageUpload.tsx`.
    - **Complimentary Dishes**: Admin can create/edit/delete complimentary dishes and map them to specific packages. Customers must select one dish per package at checkout if dishes are mapped.
    - **WhatsApp Number**: Stored in `site_settings` table and dynamically fetched by the WhatsApp button. Editable from Dashboard settings.
    - **Pieces in Box**: `packages.piecesInBox` field shown only for ZaykaBox service type. Admin can set it per package, and customers see "Pieces in the Box: X" on package detail.
    - **Site Statistics**: Admin-editable site statistics for the homepage (Events Served, Cities, Happy Guests, Average Rating, WhatsApp Number).
    - **Customer Management**: Auto-created customer records from orders (`customers` table). Admin customers list at `/admin/customers` with search and order counts.
    - **User Management**: Create, edit, delete users, and assign roles.

### Innovation Features (Own Kitchen Model)
The platform includes 6 innovation features for the own-kitchen model:

- **Feature 1 – Corporate Companies**: `companies` table with contact info, monthly budget, employee count, satisfaction tracking. Admin manages corporate clients at `/admin/companies`.
- **Feature 2 – Event Selector**: Already handled by the existing orders/packages system.
- **Feature 3 – Kitchen Inventory**: `kitchen_inventory` table tracks items (name, qty, price/person, cuisine type, prep time, veg/non-veg). `kitchen_orders` table links kitchen prep jobs to existing orders with status flow (pending→preparing→ready→delivered). Admin page at `/admin/kitchen` with inventory and kitchen orders tabs. Sample data seeded on first run.
- **Feature 4 – Expense Management**: `expense_config` table tracks department budgets per company (budget, current spend, alert threshold %). Admin page at `/admin/expenses` with visual progress bars and alerts.
- **Feature 5 – Loyalty Program**: `loyalty_accounts` table per customer with points balance, tier (Silver/Gold/Platinum), referral code, total orders and spend. Tier auto-calculates from spend. Admin page at `/admin/loyalty`.
- **Feature 6 – Live Events**: `live_events` table with real-time status tracking per order (scheduled→preparing→in_transit→arrived→setup→serving→completed), caterer GPS location, photo gallery, guest feedback and ratings. Admin page at `/admin/live-events`.

## External Dependencies
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Authentication Libraries**: `bcrypt`, `express-session`, `connect-pg-simple`
- **UI Libraries**: Radix UI primitives via `shadcn/ui`
- **Charting**: (Implied by "Monthly revenue bar chart", "Profit metrics, tier distribution, profit-by-package" - specific library not explicitly named but assumed)
- **External Services**: WhatsApp (for chat button and share functionality)