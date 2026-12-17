"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Crown,
    UtensilsCrossed,
    ClipboardList,
    Clock,
    PlusCircle,
    ArrowRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

function getStatusBadge(status) {
    const s = String(status || "pending").toLowerCase();
    if (s === "accepted" || s === "completed" || s === "delivered") {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (s === "cancelled" || s === "rejected") {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
}

export default function VendorDashboardPage() {
    const [user, setUser] = useState(null);
    const [menuItems, setMenuItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const authUser = getAuthUser();
        setUser(authUser);

        let active = true;
        async function loadVendorData() {
            setLoading(true);
            setError("");
            try {
                const [menuRes, ordersRes] = await Promise.all([
                    apiFetch("/api/menu/my").catch(() => ({ items: [] })),
                    apiFetch("/api/orders/vendor").catch(() => ({ orders: [] })),
                ]);

                const rawMenu = Array.isArray(menuRes?.items)
                    ? menuRes.items
                    : Array.isArray(menuRes?.menuItems)
                        ? menuRes.menuItems
                        : Array.isArray(menuRes)
                            ? menuRes
                            : [];

                const rawOrders = Array.isArray(ordersRes?.orders)
                    ? ordersRes.orders
                    : Array.isArray(ordersRes?.items)
                        ? ordersRes.items
                        : Array.isArray(ordersRes)
                            ? ordersRes
                            : [];

                if (!active) return;
                setMenuItems(rawMenu);
                setOrders(rawOrders);
            } catch (err) {
                if (!active) return;
                setError(err.message || "Could not load vendor dashboard summary.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadVendorData();
        return () => {
            active = false;
        };
    }, []);

    const isPremium = useMemo(() => {
        const plan = String(
            user?.subscriptionPlan ||
            user?.subscriptionTier ||
            user?.plan ||
            "free"
        ).toLowerCase();
        return (
            plan === "premium" ||
            plan === "pro" ||
            Boolean(user?.isPremium) ||
            Boolean(user?.hasPremium)
        );
    }, [user]);

    const activeItemsCount = useMemo(() => {
        return menuItems.filter((item) => item?.isActive !== false).length;
    }, [menuItems]);

    const pendingOrdersCount = useMemo(() => {
        return orders.filter(
            (o) => String(o?.status || "pending").toLowerCase() === "pending"
        ).length;
    }, [orders]);

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        Vendor Dashboard
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        {user?.businessName || user?.name || "Your Pizza Kitchen"}
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Manage your menu items, fulfill customer orders, and upgrade your
                        subscription plan.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <Link
                        href="/dashboard/vendor/add-item"
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <PlusCircle className="h-4 w-4" />
                        <span>Add Menu Item</span>
                    </Link>
                    <Link
                        href="/dashboard/vendor/billing"
                        className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-100"
                    >
                        <Crown className="h-4 w-4" />
                        <span>{isPremium ? "Premium Active" : "Upgrade Plan"}</span>
                    </Link>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Subscription
                        </span>
                        <Crown className="h-4 w-4 text-amber-500" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {isPremium ? "Premium" : "Free"}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                        {isPremium ? "Unlimited menu listings" : "Up to 5 free menu items"}
                    </p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Active Menu Items
                        </span>
                        <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : activeItemsCount}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                        Total listed: {loading ? "..." : menuItems.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Total Orders
                        </span>
                        <ClipboardList className="h-4 w-4 text-stone-700" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : orders.length}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">All customer orders</p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Pending Orders
                        </span>
                        <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : pendingOrdersCount}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">Awaiting action</p>
                </div>
            </div>

            {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-stone-900">Recent Orders</h2>
                    <Link
                        href="/dashboard/vendor/orders"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                    >
                        <span>Manage Customer Orders</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                {loading ? (
                    <div className="mt-4 space-y-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-16 animate-pulse rounded-xl bg-stone-100"
                            />
                        ))}
                    </div>
                ) : orders.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-orange-200 p-8 text-center text-sm text-stone-600">
                        No customer orders yet. Once customers order your approved items,
                        they will appear here.
                    </p>
                ) : (
                    <div className="mt-4 divide-y divide-stone-100">
                        {orders.slice(0, 5).map((order) => {
                            const id = order._id || order.id;
                            const itemTitle =
                                order.itemName ||
                                order.menuItem?.itemName ||
                                order.item?.itemName ||
                                "Pizza Order";
                            const st = String(order.status || "pending").toLowerCase();

                            return (
                                <div
                                    key={id}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-stone-900">
                                            {itemTitle}
                                        </p>
                                        <p className="text-xs text-stone-500">
                                            Customer: {order.customerName || order.customerEmail || "Customer"} •{" "}
                                            Delivery: {order.deliveryDate || "Scheduled"}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {order.price !== undefined && (
                                            <span className="text-sm font-bold text-stone-900">
                                                ${Number(order.price).toFixed(2)}
                                            </span>
                                        )}
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusBadge(
                                                st
                                            )}`}
                                        >
                                            {st}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}