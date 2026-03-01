# Zayka Box - Event Catering Platform

## Overview
Zayka Box is a full-stack event catering website and admin platform. It enables users to browse catering packages, view details, customize menus with add-ons, and complete a checkout process. The platform supports various service types like ZaykaBox, ZaykaBuffet, and ZaykaLive. The integrated admin panel allows administrators to manage orders, packages, locations, payments, testimonials, gallery items, extra menu items, and homepage banners, along with comprehensive analytics including profit tracking, revenue dashboards, and operational features. The project aims to provide a seamless catering booking experience for customers and efficient management tools for administrators.

## User Preferences
All branding uses "Zayka" prefix: ZaykaBox, ZaykaBuffet, ZaykaLive.

## System Architecture
Zayka Box is built as a full-stack application using React 18 with TypeScript and Vite for the frontend, and Express.js with **Google Sheets** as the data backend.

### Data Layer — Google Sheets Migration
- **Previous**: PostgreSQL + Drizzle ORM
- **Current**: Google Sheets API via Replit's Google Sheets integration
- **Key files**:
  - `server/googleSheets.ts` — OAuth token management and API client factory
  - `server/sheetsClient.ts` — CRUD wrapper with caching, auto-ID, JSON serialization
  - `server/storage.ts` — application storage abstraction (all routes call this)
  - `.sheets-config.json` — stores the spreadsheet ID (auto-created on first run)
- **Architecture**: One Google Spreadsheet with 22 sheets (tabs), one per data entity. First row = headers, data rows below. Integer auto-incrementing IDs for most tables, UUID string IDs for Users.
- **Caching**: In-memory cache per sheet (5s TTL in production, 30s in development). Writes use optimistic cache updates (append/update/delete modify the cached data directly) for instant read-after-write consistency. Multi-instance deployments see fresh data within the TTL window.
- **Spreadsheet ID**: Loaded from `SHEETS_SPREADSHEET_ID` env var (preferred) or `.sheets-config.json` file.
- **Auth tokens**: JWT-based (HMAC-SHA256, signed with `SESSION_SECRET`). Stateless — works across multiple production instances without shared storage. Admin and customer tokens are both JWT-based.
- **Auth sessions**: In-memory (MemoryStore). Sessions are fallback only; primary auth is via Bearer JWT tokens.
- **OTP store**: In-memory Map (not persisted).
- **Trade-offs**: Slightly slower reads (Sheets API ~200-500ms), rate limit ~100 req/100s, re-login after restart.

### UI/UX Decisions
- **Styling**: Tailwind CSS and shadcn/ui components are used for a consistent and modern look.
- **Dynamic Content**: Hero sections, site statistics, and package details are dynamically fetched from Google Sheets, allowing admin content management.
- **Responsive Design**: Includes mobile-specific features like a floating WhatsApp button, hamburger menu, and mobile "Book Now" bar.
- **Enhanced Customer Experience**: Features skeleton loading states, staggered animations for package cards, fade-in page transitions, and scroll-to-top navigation.
- **Admin Panel**: Dedicated admin dashboard with sidebar navigation, analytics, data tables, search/filter functionalities, and CRUD interfaces for various entities.

### Technical Implementations
- **Frontend**:
    - **Framework**: React 18, TypeScript, Vite.
    - **Routing**: `react-router-dom` v6 for navigation.
    - **State Management**: `@tanstack/react-query` for data fetching and caching, and React Context (EventContext) for global state.
    - **Admin Authentication**: Token-based authentication for secure API communication, supporting both session cookies and Authorization headers to address iframe cookie issues.
    - **Customer Authentication**: OTP-based phone login via `CustomerAuthContext`. Protected routes (`/my-orders`, `/track-order`) require customer login. OTP login modal with 4-digit code, rate limiting, and token-based sessions (in-memory).
- **Backend**:
    - **Framework**: Express.js.
    - **Data Store**: Google Sheets via `googleapis` npm package and Replit's Google Sheets integration (OAuth).
    - **Admin Authentication**: Username/password authentication with `bcrypt` for password hashing and `express-session` with in-memory MemoryStore.
    - **Customer Authentication**: OTP-based phone login. In-memory stores for OTP verifications and customer tokens. APIs: `/api/public/send-otp`, `/api/public/verify-otp`, `/api/public/customer-me`, `/api/public/customer-logout`. OTP currently returned in API response (`debug_otp`) for development.
    - **Authorization**: Role-based access control (RBAC) implemented with `isAdmin` middleware for admin routes. Customer routes protected by customer bearer token validation.
    - **API Design**: Clear separation of public, customer-authenticated, and admin API endpoints.
    - **Pricing & Customization**: Supports guest-range-based pricing (price slabs), customizable menus with extra dishes, and real-time cost calculation including GST, add-ons, and service fees.
    - **Order Tracking**: Implements a 6-step order tracking system with status history visualization for customers.
    - **Admin Management**: Comprehensive CRUD operations for packages, orders, payments, testimonials, gallery items, extra menu items, banners, and daily dishes.
    - **Image URL Security**: All image URLs validated before saving (HTTPS-only, blocks javascript:/data:/blob:/vbscript: schemes, SSRF prevention).
    - **SafeImage Component**: `src/components/SafeImage.tsx` — drop-in `<img>` replacement with URL sanitization, skeleton loading, graceful fallback.
    - **Static Package Images**: Default package photos in `public/assets/` served at `/assets/*.jpg`.
    - **Deployment & Health Check**: Server startup optimized for fast health checks. Port opens before async init. Express 5 uses `/{*splat}` syntax for catch-all routes. Deployment target: autoscale, build: `npm run build`, run: `npm run start`.
    - **Image Upload**: `POST /api/uploads/file` multipart endpoint (admin-only, UUID filenames, 2MB cap, JPG/PNG/WebP). Files served at `/uploads/<filename>`.
    - **Validation**: Zod schemas from `shared/schema.ts` (using `drizzle-zod` for schema generation — compile-time only, no runtime DB connection).

### Feature Specifications
- **Customer Features**:
    - Browse packages by diet, service type, tier, and guest count.
    - Detailed package view with pricing slabs, add-on selection, and live cost calculation.
    - Streamlined checkout flow with booking confirmation and order tracking link.
    - OTP-based phone login required to access My Orders and Track Order.
    - Dedicated `/track-order` page with visual progress and status history.
    - `/my-orders` page with order cards and Track button.
    - Homepage showcases premium events, testimonials, and trust badges.
- **Admin Features**:
    - **Dashboard**: Revenue overview, order status breakdown, popular packages, monthly revenue charts, recent orders, overdue alerts.
    - **Order Management**: Search, filter, update status, profit calculations.
    - **Content Management**: CRUD for packages, cities, extra menu items, testimonials, gallery, banners, complimentary dishes.
    - **User Management**: Create, edit, delete users, assign roles.
    - **Customer Management**: Auto-created customer records from orders.

### Innovation Features (Own Kitchen Model)
- **Feature 1 – Corporate Companies**: Admin manages corporate clients at `/admin/companies`.
- **Feature 2 – Event Selector**: Handled by existing orders/packages system.
- **Feature 3 – Kitchen Inventory**: Inventory tracking and kitchen order management at `/admin/kitchen`.
- **Feature 4 – Expense Management**: Department budgets per company at `/admin/expenses`.
- **Feature 5 – Loyalty Program**: Points, tiers, referral codes at `/admin/loyalty`.
- **Feature 6 – Live Events**: Real-time event tracking at `/admin/live-events`.

## External Dependencies
- **Data Store**: Google Sheets (via googleapis npm package + Replit integration)
- **Authentication Libraries**: `bcrypt`, `express-session`
- **UI Libraries**: Radix UI primitives via `shadcn/ui`
- **Validation**: `drizzle-zod` (compile-time schema generation only)
- **External Services**: WhatsApp (chat button and share functionality)

## Legacy Files (kept for type/validation support)
- `shared/schema.ts` — Drizzle table definitions used only for TypeScript types and Zod validation schemas. No runtime DB connection.
- `shared/models/auth.ts` — Auth-related Drizzle definitions (types only).
- `server/db.ts` — PostgreSQL connection (no longer imported by any active code).
