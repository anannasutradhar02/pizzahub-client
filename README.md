# PizzaHub

PizzaHub is a full-stack wood-fired pizza ordering and multi-role kitchen management platform designed for **Customers**, **Vendors**, and **Admins**. Customers can browse approved pizzas, place orders with scheduled delivery windows, and track order status; vendors can manage kitchen menus and Stripe-powered subscription plans; admins can moderate listings, users, and transactions.

## Live & Repository Links

- **Live Website:** https://your-pizzahub-live-url.vercel.app
- **Client Repository:** https://github.com/anannasutradhar02/pizzahub-client
- **Server Repository:** https://github.com/anannasutradhar02/pizzahub-server

## Important Features

- **Role-Based Access Control:** Dedicated workspaces and route guards for `customer`, `vendor`, and `admin` roles using JWT and session verification.
- **Menu & Order Management:** Browse approved pizzas, view item details, place orders, track active/completed deliveries, and inspect customer spend totals.
- **Vendor Kitchen & Billing:** Create and manage menu items, switch between Free and Premium plans, and complete checkout flows with Stripe.
- **Admin Moderation:** Review pending menu items, update user roles or block status, and monitor stats and transaction summaries.
- **Responsive UI:** Dark/light theme support, interactive card and button hover transitions, and mobile-friendly layouts.

## Technology Stack & npm Packages

- **Frontend:** Next.js (App Router), React, Tailwind CSS, `lucide-react`
- **Backend:** Node.js, Express, MongoDB (`mongodb`), `jsonwebtoken`, `stripe`, `cors`, `dotenv`
- **Auth & Hosting:** Better-Auth / JWT session handling, Vercel (client), Node/Express server deployment

## Installation Steps

### 1. Client

```bash
git clone [https://github.com/anannasutradhar02/pizzahub-client.git](https://github.com/anannasutradhar02/pizzahub-client.git)
cd pizzahub-client
npm install