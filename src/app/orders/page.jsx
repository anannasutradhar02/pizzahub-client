"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw, ArrowLeft, PackageCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUS_BADGE = {
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    accepted: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
    confirmed: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
    preparing: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
    out_for_delivery: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200",
    delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
};

const NEXT_STATUSES = [
    "accepted",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "rejected",
    "cancelled",
];

function formatPaymentMethod(method) {
    if (method === "card_stripe") return "Card / Stripe";
    if (method === "cash_on_delivery") return "Cash on Delivery";
    return method || "Cash on Delivery";
}

export default function VendorOrdersPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [authorized, setAuthorized] = useState(false);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState("");
    const [error, setError] = useState("");

    async function loadOrders() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/orders/vendor", { cache: "no-store" });
            const list = Array.isArray(data?.orders)
                ? data.orders
                : Array.isArray(data)
                    ? data
                    : [];
            setOrders(list);
        } catch (err) {
            setError(err.message || "Could not load orders.");
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const authUser = getAuthUser();
        if (!authUser) {
            router.replace("/login");
            return;
        }
        if (authUser.role !== "vendor" && authUser.role !== "admin") {
            router.replace("/");
            return;
        }

        setUser(authUser);
        setAuthorized(true);
        loadOrders();
    }, [router]);

    async function handleStatusChange(orderId, status) {
        setBusyId(orderId);
        setError("");
        try {
            const data = await apiFetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });

            setOrders((prev) =>
                prev.map((o) =>
                    (o._id || o.id) === orderId
                        ? data?.order || { ...o, status }
                        : o
                )
            );
        } catch (err) {
            setError(err.message || "Could not update order status.");
        } finally {
            setBusyId("");
        }
    }

    if (!authorized) {
        return (
            <div className="h-32 animate-pulse rounded-2xl border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        );
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
                        <PackageCheck className="h-7 w-7 text-orange-600" />
                        <span>
                            {user?.role === "admin" ? "All Platform Orders" : "Vendor Orders"}
                        </span>
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-zinc-400">
                        Update order fulfillment stages and monitor customer payment methods.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={loadOrders}
                        className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>Refresh</span>
                    </button>
                    <Link
                        href={user?.role === "admin" ? "/dashboard/admin" : "/dashboard/vendor/menu"}
                        className="flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Dashboard</span>
                    </Link>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-24 animate-pulse rounded-2xl border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                        />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    No orders found yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const id = order._id || order.id;
                        const status = String(order.status || "pending").toLowerCase();
                        const badge =
                            STATUS_BADGE[status] ||
                            "bg-stone-100 text-stone-800 dark:bg-zinc-800 dark:text-zinc-200";

                        return (
                            <article
                                key={id}
                                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="font-semibold text-stone-900 dark:text-white">
                                            {order.itemName || "Pizza Order"}
                                        </h2>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badge}`}
                                        >
                                            {status.replaceAll("_", " ")}
                                        </span>
                                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300">
                                            {formatPaymentMethod(order.paymentMethod)}
                                        </span>
                                    </div>
                                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                                        Customer: {order.customerEmail || order.customerId || "-"} • Qty:{" "}
                                        {order.quantity || 1} • Total: $
                                        {Number(order.totalAmount ?? order.price ?? 0).toFixed(2)}
                                    </p>
                                    {order.deliveryAddress && (
                                        <p className="text-xs text-stone-600 dark:text-zinc-300">
                                            {order.deliveryAddress}
                                            {order.deliveryDate ? ` (${order.deliveryDate})` : ""}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <label className="sr-only" htmlFor={`status-${id}`}>
                                        Order status
                                    </label>
                                    <select
                                        id={`status-${id}`}
                                        disabled={busyId === id}
                                        value={status}
                                        onChange={(e) => handleStatusChange(id, e.target.value)}
                                        className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                                    >
                                        <option value="pending">pending</option>
                                        {NEXT_STATUSES.map((nextStatus) => (
                                            <option key={nextStatus} value={nextStatus}>
                                                {nextStatus}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}