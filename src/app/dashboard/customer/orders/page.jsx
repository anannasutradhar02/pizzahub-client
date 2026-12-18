"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ShoppingBag,
    MapPin,
    Calendar,
    XCircle,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

function getOrderBadge(status) {
    const s = String(status || "pending").toLowerCase();
    if (
        s === "delivered" ||
        s === "completed" ||
        s === "confirmed" ||
        s === "preparing" ||
        s === "out_for_delivery"
    ) {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (s === "cancelled" || s === "rejected") {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
}

function formatStatusLabel(status) {
    return String(status || "pending").replace(/_/g, " ");
}

function formatDate(val) {
    if (!val) return "Not specified";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function getOrderTotal(order) {
    if (typeof order?.totalAmount === "number") return order.totalAmount;
    if (typeof order?.totalPrice === "number") return order.totalPrice;
    if (typeof order?.amount === "number") return order.amount;
    if (typeof order?.unitPrice === "number") {
        const qty = Number(order?.quantity || 1);
        return order.unitPrice * (qty > 0 ? qty : 1);
    }
    return 0;
}

export default function CustomerOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busyId, setBusyId] = useState("");

    useEffect(() => {
        let active = true;

        async function loadMyOrders() {
            setLoading(true);
            setError("");
            try {
                const data = await apiFetch("/api/orders/mine");
                const list = Array.isArray(data?.orders)
                    ? data.orders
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

        loadMyOrders();
        return () => {
            active = false;
        };
    }, []);

    async function handleCancelOrder(orderId) {
        setError("");
        setMessage("");
        setBusyId(orderId);

        try {
            const data = await apiFetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status: "cancelled" }),
            });

            const updatedOrder = data?.order;
            setOrders((prev) =>
                prev.map((o) =>
                    (o._id || o.id) === orderId
                        ? updatedOrder || { ...o, status: "cancelled" }
                        : o
                )
            );
            setMessage("Order cancelled successfully.");
        } catch (err) {
            setError(err?.message || "Could not cancel this order.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <DashboardShell requiredRole="customer">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <ShoppingBag className="h-6 w-6 text-orange-600" />
                            <span>My Orders</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            View your placed pizza orders and cancel pending requests.
                        </p>
                    </div>

                    <Link
                        href="/menu"
                        className="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        Order More
                    </Link>
                </div>

                {error && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {message && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{message}</span>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-24 animate-pulse rounded-2xl border border-orange-100 bg-white"
                            />
                        ))}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
                        <p className="text-sm font-semibold text-stone-700">
                            You haven&apos;t placed any orders yet.
                        </p>
                        <Link
                            href="/menu"
                            className="mt-4 inline-block rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                            Explore Menu
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order, idx) => {
                            const id = order._id || order.id || idx;
                            const status = String(order.status || "pending").toLowerCase();
                            const itemName = order.itemName || "Pizza Order";
                            const qty = Number(order.quantity || 1);
                            const totalPrice = Number(getOrderTotal(order));
                            const noteText = order.notes || order.message || "";

                            return (
                                <article
                                    key={id}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-bold text-stone-900">
                                                {itemName}
                                                {qty > 1 ? ` × ${qty}` : ""}
                                            </h2>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getOrderBadge(
                                                    status
                                                )}`}
                                            >
                                                {formatStatusLabel(status)}
                                            </span>
                                            <span className="text-sm font-extrabold text-orange-600">
                                                $
                                                {Number.isNaN(totalPrice)
                                                    ? "0.00"
                                                    : totalPrice.toFixed(2)}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-orange-600" />
                                                Delivery: {formatDate(order.deliveryDate)}
                                            </span>
                                            {order.deliveryAddress && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5 text-orange-600" />
                                                    {order.deliveryAddress}
                                                </span>
                                            )}
                                        </div>

                                        {noteText && (
                                            <p className="text-xs text-stone-500">Note: {noteText}</p>
                                        )}
                                    </div>

                                    {status === "pending" && (
                                        <div>
                                            <button
                                                type="button"
                                                disabled={busyId === id}
                                                onClick={() => handleCancelOrder(id)}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                                            >
                                                <XCircle className="h-4 w-4" />
                                                <span>
                                                    {busyId === id ? "Cancelling..." : "Cancel Order"}
                                                </span>
                                            </button>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </DashboardShell>
    );
}