"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ShoppingBag,
    Clock,
    CheckCircle2,
    XCircle,
    UtensilsCrossed,
    ArrowRight,
    LogIn,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser, getRoleDashboardPath } from "@/lib/auth";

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

function getOrderAmount(order) {
    if (typeof order?.totalPrice === "number") return order.totalPrice;
    if (typeof order?.totalAmount === "number") return order.totalAmount;
    if (typeof order?.price === "number") {
        const qty = Number(order?.quantity || 1);
        return order.price * (qty > 0 ? qty : 1);
    }
    return null;
}

export default function CustomerDashboardPage() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

        async function loadOrders() {
            setLoading(true);
            setError("");

            try {
                const data = await apiFetch("/api/orders/my");
                const list = Array.isArray(data?.orders)
                    ? data.orders
                    : Array.isArray(data?.items)
                        ? data.items
                        : Array.isArray(data)
                            ? data
                            : [];
                if (active) setOrders(list);
            } catch (err) {
                if (active) {
                    setError(err?.message || "Could not load your orders.");
                    setOrders([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadOrders();
        return () => {
            active = false;
        };
    }, []);

    const stats = useMemo(() => {
        let pending = 0;
        let accepted = 0;
        let cancelled = 0;

        orders.forEach((o) => {
            const s = String(o?.status || "pending").toLowerCase();
            if (s === "pending") pending += 1;
            else if (s === "accepted" || s === "completed" || s === "delivered")
                accepted += 1;
            else if (s === "cancelled" || s === "rejected") cancelled += 1;
        });

        return {
            total: orders.length,
            pending,
            accepted,
            cancelled,
        };
    }, [orders]);

    const role = String(user?.role || "customer").toLowerCase();
    const wrongRolePath =
        user && role !== "customer" ? getRoleDashboardPath(role) : null;

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        Customer Dashboard
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        Welcome back, {user?.name || "Pizza Lover"}
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Track your pizza orders, check delivery status, or browse fresh
                        menu items.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                    <Link
                        href="/menu"
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <UtensilsCrossed className="h-4 w-4" />
                        <span>Browse Menu</span>
                    </Link>

                    {user ? (
                        <Link
                            href="/dashboard/customer/orders"
                            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-orange-300 hover:text-orange-600"
                        >
                            <span>All Orders</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-orange-300 hover:text-orange-600"
                        >
                            <LogIn className="h-4 w-4 text-orange-600" />
                            <span>Login</span>
                        </Link>
                    )}
                </div>
            </div>

            {wrongRolePath && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-900">
                    <span>
                        You are signed in as <strong>{role}</strong>. Open your role
                        workspace for full management controls.
                    </span>
                    <Link
                        href={wrongRolePath}
                        className="font-semibold text-orange-700 hover:underline"
                    >
                        Go to {role} dashboard →
                    </Link>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Total Orders
                        </span>
                        <ShoppingBag className="h-4 w-4 text-orange-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : stats.total}
                    </p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Pending
                        </span>
                        <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : stats.pending}
                    </p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Accepted
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : stats.accepted}
                    </p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Cancelled
                        </span>
                        <XCircle className="h-4 w-4 text-red-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : stats.cancelled}
                    </p>
                </div>
            </div>

            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-stone-900">Recent Orders</h2>
                    <Link
                        href="/dashboard/customer/orders"
                        className="text-xs font-semibold text-orange-600 hover:underline"
                    >
                        Manage Orders →
                    </Link>
                </div>

                {error && (
                    <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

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
                    <div className="mt-4 rounded-xl border border-dashed border-orange-200 p-8 text-center text-sm text-stone-600">
                        You haven&apos;t placed any orders yet.{" "}
                        <Link
                            href="/menu"
                            className="font-semibold text-orange-600 hover:underline"
                        >
                            Explore the menu
                        </Link>{" "}
                        to order your first pizza!
                    </div>
                ) : (
                    <div className="mt-4 divide-y divide-stone-100">
                        {orders.slice(0, 5).map((order, idx) => {
                            const id = order._id || order.id || idx;
                            const title =
                                order.itemName ||
                                order.menuItem?.itemName ||
                                order.menuItem?.name ||
                                order.item?.itemName ||
                                "Pizza Order";
                            const st = String(order.status || "pending").toLowerCase();
                            const amount = getOrderAmount(order);

                            return (
                                <div
                                    key={id}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-stone-900">{title}</p>
                                        <p className="text-xs text-stone-500">
                                            Delivery: {order.deliveryDate || "Scheduled"} •{" "}
                                            {order.deliveryAddress || "Address provided"}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {amount !== null && !Number.isNaN(Number(amount)) && (
                                            <span className="text-sm font-bold text-stone-900">
                                                ${Number(amount).toFixed(2)}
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