# PizzaHub

Full-stack pizza ordering and restaurant management platform built with a **Next.js** client (`pizzahub-client`) and a Node/Express backend (`pizzahub-server`), deployed on **Vercel**.

## Live Deployments & Repository
- **Client (Live):** https://pizzahub-client-xzfz.vercel.app
- **Server (API):** https://pizzahub-server-six-weld.vercel.app
- **GitHub Client Repo:** https://github.com/anannasutradhar02/pizzahub-client
- **GitHub Server Repo:** https://github.com/anannasutradhar02/pizzahub-server

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS, daisyUI, Lucide Icons
- **Authentication:** Better Auth (Email/Password & Google OAuth) + JWT verification middleware
- **Deployment & Version Control:** Vercel, Git & GitHub
- **Backend Integration:** REST APIs (`apiFetch` client wrapper)

## Core Features
- **Role-Based Dashboards:** Dedicated workflows for **Customer**, **Vendor**, and **Admin** roles.
- **Order Lifecycle:** Menu browsing, order placement, payment method indicators (Cash on Delivery / Card & Stripe), and vendor status updates (`pending`, `confirmed`, `preparing`, `out_for_delivery`, `delivered`, `cancelled`).
- **Admin Overview:** Centralized monitoring for revenue, transactions, and platform-wide orders.
- **Dynamic Rendering & UI Polish:** Force-dynamic vendor order views (`dynamic = "force-dynamic"`), `cache: "no-store"` fetches, and Light/Dark mode support across `/login` and dashboard pages.

## Project Structure (Client)
src/
├── app/
│   ├── dashboard/
│   │   ├── admin/
│   │   └── vendor/
│   │       ├── menu/
│   │       └── orders/
│   ├── login/
│   ├── menu/
│   ├── orders/
│   └── globals.css
├── components/
│   ├── GoogleAuthButton.jsx
│   └── Navbar.jsx
└── lib/
    ├── api.js
    └── auth.js

## Local Setup
1. Install dependencies:
   npm install
2. Create `.env.local` in the root of `pizzahub-client`:
   NEXT_PUBLIC_API_URL=https://pizzahub-server-six-weld.vercel.app
3. Run the development server:
   npm run dev

## Challenge Implementation Notes
- **Advanced Search & Sorting (`GET /api/menu`):** Supports query parameters `search` (case-insensitive regex across `itemName`, `name`, `description`, and `category`), `category`, `location`, `page`, `limit`, and `sort` (`price_asc` for ascending price, `price_desc` for descending price, `newest`, with featured/premium fallback). Connected in `src/app/menu/page.jsx` with debounced search, category filters, and price sorting dropdown.
- **JWT & Token Verification (`src/middleware/auth.middleware.js`):** `verifyJWT` extracts tokens from `Authorization: Bearer <token>` or cookies, verifies JWT signatures with `jsonwebtoken` (with Better Auth session fallback), rejects missing/invalid/expired tokens with `401`, blocks suspended users with `403`, and pairs with `requireRole(...)` on protected menu and order routes.
- **UI & Appearance:** Light/Dark theming, role-based dashboards, and responsive layouts across `/login`, `/menu`, `/orders`, and vendor/admin views.

## Recent Updates
- Wired `src/app/menu/page.jsx` to `/api/menu` with debounced `search`, `category`, and `price_asc` / `price_desc` sorting.
- Fixed cross-domain Google OAuth session persistence on Vercel by enabling secure cookies in Better Auth and syncing `/api/auth/get-session` in `Navbar.jsx`.
- Upgraded `/api/menu` search to regex across `itemName`, `name`, `description`, and `category` with deterministic `price_asc` and `price_desc` sorting.
- Removed duplicate-order `409 Conflict` blocking in `orders.routes.js` on the server side.
- Stabilized vendor orders rendering and cache handling to prevent stale/validation issues.
- Refined `/login`, `/orders`, vendor dashboard, and `globals.css` styling.

