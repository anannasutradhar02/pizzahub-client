"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Clock,
    PackageCheck,
    Settings,
    ShoppingBag,
} from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { getAuthToken, getAuthUser } from "@/lib/auth";

function getOrderAmount(order) {
    const candidates = [
        order?.totalPrice,
        order?.totalAmount,
        order?.amount,
        order?.subtotal,
        order?.price,
    ];

    for (const raw of candidates) {
        if (raw === undefined || raw === null || raw === "") continue;
        const cleaned = typeof raw === "string" ? Number(raw.replace(/[^0-9.-]/g, "")) : Number(raw);
        if (Number.isFinite(cleaned) && cleaned > 0) {
            return cleaned;
        }
    }

    if (typeof order?.amount_total === "number" && Number.isFinite(order.amount_total)) {
        return order.amount_total / 100;
    }

    return 0;
}

function isOrderPaidOrCountable(order) {
    const status = String(order?.status || "").toLowerCase();
    const paymentStatus = String(order?.paymentStatus || order?.payment_status || "").toLowerCase();

    if (["cancelled", "canceled", "refunded", "failed"].includes(status)) {
        return false;
    }
    if (["paid", "succeeded", "completed", "complete"].includes(paymentStatus)) {
        return true;
    }
    return getOrderAmount(order) > 0;
}

function CustomerOverviewContent() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setUser(getAuthUser());
        let active = true;

        async function loadOrders() {
            try {
                const apiBase =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const token = getAuthToken();
                const res = await fetch(`${apiBase}/api/orders/my`, {
                    cache: "no-store",
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });
                if (res.ok && active) {
                    const data = await res.json();
                    const list = Array.isArray(data)
                        ? data
                        : Array.isArray(data?.orders)
                            ? data.orders
                            : [];
                    setOrders(list);
                }
            } catch {
                // Keep overview usable if API is offline
            } finally {
                if (active) setLoading(false);
            }
        }

        loadOrders();
        return () => {
            active = false;
        };
    }, []);

    const activeCount = orders.filter((o) =>
        ["pending", "preparing", "confirmed", "out_for_delivery"].includes(
            String(o?.status || "").toLowerCase()
        )
    ).length;

    const completedCount = orders.filter((o) =>
        ["delivered", "completed"].includes(String(o?.status || "").toLowerCase())
    ).length;

    const totalSpent = orders.reduce(
        (sum, o) => (isOrderPaidOrCountable(o) ? sum + getOrderAmount(o) : sum),
        0
    );

    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 animate-fade-in-up">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                        Customer Workspace
                    </p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                        Welcome, {user?.name || "Pizza Lover"}
                    </h1>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        Track your pizza deliveries, inspect past orders, and manage your
                        profile.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/menu"
                        className="btn-press inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Browse Menu</span>
                    </Link>
                    <Link
                        href="/profile"
                        className="btn-press inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <Settings className="h-4 w-4" />
                        <span>Profile Settings</span>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="card-hover-lift rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Active Orders
                        </span>
                        <Clock className="h-5 w-5 text-orange-600 dark:text-amber-400" />
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-stone-900 dark:text-white">
                        {loading ? "..." : activeCount}
                    </p>
                </div>

                <div className="card-hover-lift rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Completed Orders
                        </span>
                        <PackageCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-stone-900 dark:text-white">
                        {loading ? "..." : completedCount}
                    </p>
                </div>

                <div className="card-hover-lift rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Total Spend
                        </span>
                        <ShoppingBag className="h-5 w-5 text-orange-600 dark:text-amber-400" />
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-orange-600 dark:text-amber-400">
                        {loading ? "..." : `$${totalSpent.toFixed(2)}`}
                    </p>
                </div>
            </div>

            <div className="card-hover-lift mt-8 rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                            Order History &amp; Live Status
                        </h2>
                        <p className="text-sm text-stone-600 dark:text-zinc-300">
                            View scheduled delivery dates, item quantities, and receipts.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/customer/orders"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline dark:text-amber-400"
                    >
                        <span>Open My Orders</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default function CustomerDashboardPage() {
    return (
        <RoleGuard allowedRoles={["customer"]}>
            <CustomerOverviewContent />
        </RoleGuard>
    );
}