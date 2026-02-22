# Zayka Box - Event Catering Platform

## Overview
Zayka Box is a frontend event catering website built with React, TypeScript, and Vite. It allows users to browse catering packages, view package details, and go through a checkout flow. The app was migrated from Lovable to Replit.

## Recent Changes
- 2026-02-22: Migrated from Lovable to Replit environment
  - Updated Vite config to use port 5000 and allow all hosts
  - Removed lovable-tagger plugin dependency
  - Configured static deployment
- 2026-02-22: Implemented CaterNinja-inspired features
  - Added "Our Services" section to Index page featuring NinjaBox, NinjaBuffet, and NinjaLive.
  - Updated service types in mock data with new descriptions and features.
  - Refined "How It Works" section to align with the new service flow.

## Project Architecture
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: react-router-dom v6
- **State Management**: @tanstack/react-query, React Context (EventContext)
- **UI Components**: Radix UI primitives via shadcn/ui

### Directory Structure
```
src/
  App.tsx          - Main app with routes
  main.tsx         - Entry point
  index.css        - Global styles
  components/      - Reusable UI components
  pages/           - Page components (Index, Packages, PackageDetail, Checkout, NotFound)
  contexts/        - React contexts (EventContext)
  hooks/           - Custom hooks
  data/            - Static data files
  lib/             - Utility functions
  assets/          - Static assets
  test/            - Test files
```

### Key Pages
- `/` - Home page (Index)
- `/packages` - Browse catering packages
- `/packages/:id` - Package detail view
- `/checkout` - Checkout flow

## Running the Project
- Dev server: `npm run dev` (Vite on port 5000)
- Build: `npm run build`
- Deployment: Static site (dist/ directory)

## User Preferences
- None recorded yet
