"use client";

import { useEffect, useMemo, useState } from "react";
import {
    ClipboardList,
    Calendar,
    MapPin,
    User,
    CheckCircle2,
    XCircle,
    AlertCircle,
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

export default function VendorOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [filterStatus, setFilterStatus] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    async function loadVendorOrders() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/orders/vendor");
            const list = Array.isArray(data?.orders)
                ? data.orders
                : Array.isArray(data?.items)
                    ? data.items
                    : Array.isArray(data)
                        ? data
                        : [];
            setOrders(list);
        } catch (err) {
            setError(err.message || "Could not load customer orders.");
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadVendorOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        if (filterStatus === "all") return orders;
        return orders.filter(
            (o) => String(o?.status || "pending").toLowerCase() === filterStatus
        );
    }, [orders, filterStatus]);

    async function handleOrderAction(orderId, action) {
        setError("");
        setMessage("");
        setUpdatingId(orderId);

        const endpoint =
            action === "accept"
                ? `/api/orders/${orderId}/accept`
                : `/api/orders/${orderId}/cancel`;
        const nextStatus = action === "accept" ? "accepted" : "cancelled";

        try {
            await apiFetch(endpoint, {
                method: "PATCH",
            });

            setOrders((prev) =>
                prev.map((o) =>
                    (o._id || o.id) === orderId ? { ...o, status: nextStatus } : o
                )
            );
            setMessage(
                action === "accept"
                    ? "Order accepted successfully."
                    : "Order cancelled successfully."
            );
        } catch (err) {
            setError(err.message || `Could not ${action} this order.`);
        } finally {
            setUpdatingId("");
        }
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                    <ClipboardList className="h-6 w-6 text-orange-600" />
                    <span>Customer Orders</span>
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Review incoming orders on your menu items. Pending orders can be
                    accepted or cancelled once.
                </p>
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
                            className="h-28 animate-pulse rounded-2xl border border-orange-100 bg-white"
                        />
                    ))}
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
                    <p className="text-base font-semibold text-stone-800">
                        No {filterStatus === "all" ? "" : filterStatus} customer orders
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                        Orders placed on your approved and active menu items will appear
                        here.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOrders.map((order) => {
                        const id = order._id || order.id;
                        const status = String(order.status || "pending").toLowerCase();
                        const itemTitle =
                            order.itemName ||
                            order.menuItem?.itemName ||
                            order.item?.itemName ||
                            "Pizza Order";
                        const customerLabel =
                            order.customerName ||
                            order.customer?.name ||
                            order.customerEmail ||
                            "Customer";
                        const isPending = status === "pending";

                        return (
                            <article
                                key={id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base font-bold text-stone-900">
                                            {itemTitle}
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
                                            <User className="h-3.5 w-3.5 text-orange-600" />
                                            {customerLabel}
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
                                            Customer Note: &ldquo;{order.message || order.notes}&rdquo;
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                                    {order.price !== undefined && (
                                        <span className="text-lg font-extrabold text-stone-900">
                                            ${Number(order.price).toFixed(2)}
                                        </span>
                                    )}

                                    {isPending && (
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={updatingId === id}
                                                onClick={() => handleOrderAction(id, "accept")}
                                                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                <span>Accept</span>
                                            </button>

                                            <button
                                                type="button"
                                                disabled={updatingId === id}
                                                onClick={() => handleOrderAction(id, "cancel")}
                                                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                                            >
                                                <XCircle className="h-3.5 w-3.5" />
                                                <span>Cancel</span>
                                            </button>
                                        </div>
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