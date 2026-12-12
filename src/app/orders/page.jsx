"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, RefreshCw, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";

const STATUS_BADGE = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-sky-100 text-sky-800",
    preparing: "bg-blue-100 text-blue-800",
    out_for_delivery: "bg-purple-100 text-purple-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");

    async function loadOrders() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/orders/mine");
            setOrders(Array.isArray(data?.orders) ? data.orders : []);
        } catch (err) {
            setError(err.message || "Could not load orders.");
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadOrders();
    }, []);

    async function handleCancel(orderId) {
        setBusyId(orderId);
        try {
            const data = await apiFetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status: "cancelled" }),
            });
            setOrders((prev) =>
                prev.map((o) => ((o._id || o.id) === orderId ? data.order : o))
            );
        } catch (err) {
            setError(err.message || "Could not cancel order.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Your Orders
                    </h1>
                    <p className="text-sm text-stone-600">
                        Fetched from `/api/orders/mine` for your customer account.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={loadOrders}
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
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    {error}{" "}
                    <Link href="/login" className="font-semibold underline">
                        Login
                    </Link>
                </div>
            )}

            {loading ? (
                <div className="space-y-3">
                    {[1, 2].map((n) => (
                        <div
                            key={n}
                            className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
                        />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                    <ClipboardList className="mx-auto h-10 w-10 text-stone-400" />
                    <p className="mt-3 text-base font-medium text-stone-700">
                        No orders found yet.
                    </p>
                    <Link
                        href="/"
                        className="mt-4 inline-block rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        Order a Pizza
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => {
                        const id = order._id || order.id;
                        const status = String(order.status || "pending").toLowerCase();
                        const badgeStyle = STATUS_BADGE[status] || "bg-stone-100 text-stone-800";

                        return (
                            <article
                                key={id}
                                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                                    <div>
                                        <p className="text-xs font-medium text-stone-500">Order #{id}</p>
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

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                                    <div>
                                        {order.deliveryDate && <span>Date: {order.deliveryDate}</span>}
                                        {order.deliveryAddress && (
                                            <span className="ml-3">Address: {order.deliveryAddress}</span>
                                        )}
                                    </div>

                                    {status === "pending" && (
                                        <button
                                            type="button"
                                            disabled={busyId === id}
                                            onClick={() => handleCancel(id)}
                                            className="rounded-lg border border-red-200 px-3 py-1 font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                                        >
                                            {busyId === id ? "Cancelling..." : "Cancel Order"}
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