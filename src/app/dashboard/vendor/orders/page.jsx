"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PackageCheck, RefreshCw, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";

const ALLOWED_TRANSITIONS = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["preparing", "cancelled"],
    preparing: ["out_for_delivery", "cancelled"],
    out_for_delivery: ["delivered"],
    delivered: [],
    cancelled: [],
};

const STATUS_BADGE = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-sky-100 text-sky-800",
    preparing: "bg-blue-100 text-blue-800",
    out_for_delivery: "bg-purple-100 text-purple-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
};

export default function VendorOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");

    async function loadVendorOrders() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/orders/vendor");
            setOrders(Array.isArray(data?.orders) ? data.orders : []);
        } catch (err) {
            setError(err.message || "Could not load vendor orders.");
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadVendorOrders();
    }, []);

    async function handleStatusChange(orderId, nextStatus) {
        setBusyId(orderId);
        setError("");
        try {
            const data = await apiFetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status: nextStatus }),
            });
            setOrders((prev) =>
                prev.map((o) => ((o._id || o.id) === orderId ? data.order : o))
            );
        } catch (err) {
            setError(err.message || "Could not update order status.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Vendor Orders
                    </h1>
                    <p className="text-sm text-stone-600">
                        Manage incoming orders from `/api/orders/vendor` and update delivery status.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={loadVendorOrders}
                        className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>Refresh</span>
                    </button>
                    <Link
                        href="/"
                        className="flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Menu</span>
                    </Link>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="space-y-3">
                    {[1, 2].map((n) => (
                        <div
                            key={n}
                            className="h-32 animate-pulse rounded-2xl border border-stone-200 bg-white"
                        />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                    <PackageCheck className="mx-auto h-10 w-10 text-stone-400" />
                    <p className="mt-3 text-base font-medium text-stone-700">
                        No orders assigned yet.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const id = order._id || order.id;
                        const status = String(order.status || "pending").toLowerCase();
                        const badgeStyle = STATUS_BADGE[status] || "bg-stone-100 text-stone-800";
                        const nextStatuses = ALLOWED_TRANSITIONS[status] || [];

                        return (
                            <article
                                key={id}
                                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                                    <div>
                                        <p className="text-xs font-medium text-stone-500">
                                            Order #{id} • {order.customerEmail || "Customer"}
                                        </p>
                                        <h2 className="font-semibold text-stone-900">
                                            {order.itemName || "Pizza Item"} × {order.quantity || 1}
                                        </h2>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeStyle}`}
                                        >
                                            {status.replaceAll("_", " ")}
                                        </span>
                                        <span className="text-base font-bold text-stone-900">
                                            ${Number(order.totalAmount ?? 0).toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
                                    <div className="space-y-1">
                                        <p>
                                            <strong>Delivery:</strong> {order.deliveryDate} —{" "}
                                            {order.deliveryAddress}
                                        </p>
                                        {order.notes && (
                                            <p>
                                                <strong>Notes:</strong> {order.notes}
                                            </p>
                                        )}
                                    </div>

                                    {nextStatuses.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-2">
                                            {nextStatuses.map((target) => (
                                                <button
                                                    key={target}
                                                    type="button"
                                                    disabled={busyId === id}
                                                    onClick={() => handleStatusChange(id, target)}
                                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition disabled:opacity-60 ${target === "cancelled"
                                                            ? "border border-red-200 text-red-600 hover:bg-red-50"
                                                            : "bg-orange-600 text-white hover:bg-orange-700"
                                                        }`}
                                                >
                                                    {busyId === id
                                                        ? "Updating..."
                                                        : `Mark ${target.replaceAll("_", " ")}`}
                                                </button>
                                            ))}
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