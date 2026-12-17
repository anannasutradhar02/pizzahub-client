"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ShoppingBag,
    Calendar,
    MapPin,
    Store,
    XCircle,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const STATUS_TABS = ["all", "pending", "accepted", "cancelled"];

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

export default function CustomerOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [filterStatus, setFilterStatus] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMsg, setActionMsg] = useState("");
    const [cancellingId, setCancellingId] = useState("");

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
            setOrders(list);
        } catch (err) {
            setError(err.message || "Could not load your orders.");
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        if (filterStatus === "all") return orders;
        return orders.filter(
            (o) => String(o?.status || "pending").toLowerCase() === filterStatus
        );
    }, [orders, filterStatus]);

    async function handleCancelOrder(orderId) {
        setActionMsg("");
        setError("");
        setCancellingId(orderId);
        try {
            await apiFetch(`/api/orders/${orderId}/cancel`, {
                method: "PATCH",
            });

            setOrders((prev) =>
                prev.map((o) =>
                    (o._id || o.id) === orderId ? { ...o, status: "cancelled" } : o
                )
            );
            setActionMsg("Order cancelled successfully.");
        } catch (err) {
            setError(err.message || "Could not cancel this order.");
        } finally {
            setCancellingId("");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <ShoppingBag className="h-6 w-6 text-orange-600" />
                        <span>My Orders</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Track all your submitted pizza orders. You can cancel orders that
                        are still pending.
                    </p>
                </div>

                <Link
                    href="/menu"
                    className="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                    Order More Pizza
                </Link>
            </div>

            <div className="flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => setFilterStatus(tab)}
                        className={`rounded-xl px-4 py-1.5 text-xs font-semibold capitalize transition ${filterStatus === tab
                                ? "bg-orange-600 text-white shadow-sm"
                                : "border border-stone-200 bg-white text-stone-700 hover:border-orange-300"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {actionMsg && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{actionMsg}</span>
                </div>
            )}

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-28 animate-pulse rounded-2xl border border-orange-100 bg-white"
                        />
                    ))}
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
                    <p className="text-base font-semibold text-stone-800">
                        No {filterStatus === "all" ? "" : filterStatus} orders found
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                        Browse the menu to place a fresh pizza order.
                    </p>
                    <Link
                        href="/menu"
                        className="mt-4 inline-block rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        Browse Menu
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOrders.map((order) => {
                        const id = order._id || order.id;
                        const status = String(order.status || "pending").toLowerCase();
                        const title =
                            order.itemName ||
                            order.menuItem?.itemName ||
                            order.item?.itemName ||
                            "Pizza Order";
                        const vendorLabel =
                            order.businessName ||
                            order.vendorName ||
                            order.menuItem?.businessName ||
                            "Verified Vendor";
                        const isPending = status === "pending";

                        return (
                            <article
                                key={id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base font-bold text-stone-900">
                                            {title}
                                        </h2>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusBadge(
                                                status
                                            )}`}
                                        >
                                            {status}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                                        <span className="flex items-center gap-1">
                                            <Store className="h-3.5 w-3.5 text-orange-600" />
                                            {vendorLabel}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3.5 w-3.5 text-orange-600" />
                                            {order.deliveryDate || "Scheduled"}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <MapPin className="h-3.5 w-3.5 text-orange-600" />
                                            {order.deliveryAddress || "Address provided"}
                                        </span>
                                    </div>

                                    {(order.message || order.notes) && (
                                        <p className="text-xs italic text-stone-500">
                                            Note: &ldquo;{order.message || order.notes}&rdquo;
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                                    {order.price !== undefined && (
                                        <span className="text-lg font-extrabold text-stone-900">
                                            ${Number(order.price).toFixed(2)}
                                        </span>
                                    )}

                                    {isPending && (
                                        <button
                                            type="button"
                                            disabled={cancellingId === id}
                                            onClick={() => handleCancelOrder(id)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                                        >
                                            <XCircle className="h-3.5 w-3.5" />
                                            <span>
                                                {cancellingId === id ? "Cancelling..." : "Cancel Order"}
                                            </span>
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}