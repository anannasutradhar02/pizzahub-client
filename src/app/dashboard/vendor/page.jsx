"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Store,
    UtensilsCrossed,
    ClipboardList,
    Crown,
    PlusCircle,
    ArrowRight,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

export default function VendorDashboardPage() {
    const [user, setUser] = useState(null);
    const [menuCount, setMenuCount] = useState(0);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        function syncUser() {
            setUser(getAuthUser());
        }

        syncUser();
        window.addEventListener("pizzahub-auth-updated", syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("pizzahub-auth-updated", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    useEffect(() => {
        let active = true;

        async function loadVendorStats() {
            setLoading(true);
            try {
                const [menuRes, orderRes] = await Promise.all([
                    apiFetch("/api/menu/my").catch(() => null),
                    apiFetch("/api/orders/vendor").catch(() => null),
                ]);

                const menus = Array.isArray(menuRes?.items)
                    ? menuRes.items
                    : Array.isArray(menuRes?.menuItems)
                        ? menuRes.menuItems
                        : Array.isArray(menuRes)
                            ? menuRes
                            : [];

                const orderList = Array.isArray(orderRes?.orders)
                    ? orderRes.orders
                    : Array.isArray(orderRes?.items)
                        ? orderRes.items
                        : Array.isArray(orderRes)
                            ? orderRes
                            : [];

                if (active) {
                    setMenuCount(menus.length);
                    setOrders(orderList);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadVendorStats();
        return () => {
            active = false;
        };
    }, []);

    const pendingOrderCount = useMemo(() => {
        return orders.filter(
            (o) => String(o?.status || "pending").toLowerCase() === "pending"
        ).length;
    }, [orders]);

    const plan = String(
        user?.subscriptionTier || user?.subscriptionPlan || user?.plan || "free"
    ).toLowerCase();
    const isPremium = plan === "premium";
    const maxFreeItems = 5;
    const reachedFreeLimit = !loading && !isPremium && menuCount >= maxFreeItems;

    return (
        <DashboardShell requiredRole="vendor">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <Store className="h-6 w-6 text-orange-600" />
                            <span>{user?.businessName || user?.name || "Vendor Kitchen"}</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Manage your pizza menu items, customer orders, and subscription
                            plan.
                        </p>
                    </div>

                    <Link
                        href={
                            reachedFreeLimit
                                ? "/dashboard/vendor/billing"
                                : "/dashboard/vendor/add-item"
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        {reachedFreeLimit ? (
                            <>
                                <Crown className="h-4 w-4" />
                                <span>Upgrade for More Items</span>
                            </>
                        ) : (
                            <>
                                <PlusCircle className="h-4 w-4" />
                                <span>Add Menu Item</span>
                            </>
                        )}
                    </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Menu Items
                            </span>
                            <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : menuCount}
                            {!isPremium && (
                                <span className="text-sm font-semibold text-stone-400">
                                    {" "}
                                    / {maxFreeItems}
                                </span>
                            )}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                            {isPremium
                                ? "Unlimited items on Premium plan"
                                : reachedFreeLimit
                                    ? "Free limit reached (5/5 items)"
                                    : "Free plan allows up to 5 items"}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Incoming Orders
                            </span>
                            <ClipboardList className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : orders.length}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                            {loading
                                ? "Loading order status..."
                                : `${pendingOrderCount} pending • `}
                            <Link
                                href="/dashboard/vendor/orders"
                                className="font-semibold text-orange-600 hover:underline"
                            >
                                Manage orders →
                            </Link>
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Current Plan
                            </span>
                            <Crown
                                className={`h-4 w-4 ${isPremium ? "text-amber-500" : "text-stone-400"
                                    }`}
                            />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold capitalize text-stone-900">
                            {plan}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                            <Link
                                href="/dashboard/vendor/billing"
                                className="font-semibold text-orange-600 hover:underline"
                            >
                                {isPremium ? "Billing & invoices →" : "Upgrade to Premium →"}
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-stone-900">
                                Quick Kitchen Actions
                            </h2>
                            <p className="text-xs text-stone-500">
                                Add new pizzas, toggle item availability, or fulfill incoming
                                orders.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/dashboard/vendor/menu"
                                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                            >
                                <span>My Menu</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                                href="/dashboard/vendor/orders"
                                className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-700"
                            >
                                <span>View Orders</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </DashboardShell>
    );
}