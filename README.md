# PizzaHub

Full-stack pizza ordering and restaurant management platform built with a **Next.js** client (`pizzahub-client`) and a Node/Express backend (`pizzahub-server`), deployed on **Vercel**.

## Live Deployments & Repository
- **Client (Live):** https://pizzahub-client-seven-coral.vercel.app
- **Server (API):** https://pizzahub-server-six-weld.vercel.app
- **GitHub Client Repo:** https://github.com/anannasutradhar02/pizzahub-client

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS, daisyUI, Lucide Icons
- **Deployment & Version Control:** Vercel, Git & GitHub
- **Backend Integration:** REST APIs (`apiFetch` client wrapper)

## Core Features
- **Role-Based Dashboards:** Dedicated workflows for **Customer**, **Vendor**, and **Admin** roles.
- **Order Lifecycle:** Menu browsing, order placement, payment method indicators (Cash on Delivery / Card & Stripe), and vendor status updates (`pending`, `confirmed`, `preparing`, `out_for_delivery`, `delivered`, `cancelled`).
- **Admin Overview:** Centralized monitoring for revenue, transactions, and platform-wide orders.
- **Dynamic Rendering & UI Polish:** Force-dynamic vendor order views (`dynamic = "force-dynamic"`), `cache: "no-store"` fetches, and Light/Dark mode support across `/login` and dashboard pages.

## Project Structure (Client)
```text
src/
├── app/
│   ├── dashboard/
│   │   ├── admin/
│   │   └── vendor/
│   │       ├── menu/
│   │       └── orders/
│   ├── login/
│   ├── orders/
│   └── globals.css
└── lib/
    ├── api.js
    └── auth.js
```

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the root of `pizzahub-client`:
   ```env
   NEXT_PUBLIC_API_URL=[https://pizzahub-server-six-weld.vercel.app](https://pizzahub-server-six-weld.vercel.app)
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Recent Updates
- Removed duplicate-order `409 Conflict` blocking in `orders.routes.js` on the server side.
- Stabilized vendor orders rendering and cache handling to prevent stale/validation issues.
- Refined `/login`, `/orders`, vendor dashboard, and `globals.css` styling.

## Known Issues
- **Smoky Barbecue Pizza order visibility:** Under certain session/item combinations, orders for **Smoky Barbecue Pizza** may not surface reliably in the vendor queue; other menu items update and sync as expected.