# PizzaHub

Full-stack pizza ordering and restaurant management platform built with a **Next.js** client (`pizzahub-client`) and a Node/Express backend (`pizzahub-server`), deployed on **Vercel**.

## Live Deployments & Repository
- **Client (Live):** https://pizzahub-client-xzfz.vercel.app
- **Server (API):** https://pizzahub-server-six-weld.vercel.app
- **GitHub Client Repo:** https://github.com/anannasutradhar02/pizzahub-client

## Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS, daisyUI, Lucide Icons
- **Authentication:** Better Auth (Email/Password & Google OAuth)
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
├── components/
│   ├── GoogleAuthButton.jsx
│   └── Navbar.jsx
└── lib/
    ├── api.js
    └── auth.js