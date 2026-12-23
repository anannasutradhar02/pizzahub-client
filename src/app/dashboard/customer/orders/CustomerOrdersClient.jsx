"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, ShoppingBag, XCircle } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { getAuthToken } from "@/lib/auth";

function getApiBase() {
    return (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");
}

function getAuthHeaders() {
    const token = getAuthToken();
    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

function getStatusBadgeClass(status) {
    const normalized = String(status || "pending").toLowerCase();
    if (normalized === "delivered" || normalized === "confirmed" || normalized === "accepted") {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30";
    }
    if (normalized === "preparing" || normalized === "out_for_delivery") {
        return "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30";
    }
    if (normalized === "cancelled" || normalized === "rejected") {
        return "bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30";
    }
    return "bg-orange-50 text-orange-700 ring-1 ring-orange-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30";
}

function CustomerOrdersContent() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [cancellingId, setCancellingId] = useState("");

    const fetchOrders = useCallback(async (signalActiveRef) => {
        try {
            const res = await fetch(`${getApiBase()}/api/orders/my`, {
                cache: "no-store",
                credentials: "include",
                headers: getAuthHeaders(),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                if (!signalActiveRef || signalActiveRef.current) {
                    setError(
                        errData?.message ||
                        `Could not load orders (status ${res.status}).`
                    );
                }
                return;
            }

            const data = await res.json();
            const list = Array.isArray(data)
                ? data
                : Array.isArray(data?.orders)
                    ? data.orders
                    : [];

            if (!signalActiveRef || signalActiveRef.current) {
                setOrders(list);
                setError("");
            }
        } catch {
            if (!signalActiveRef || signalActiveRef.current) {
                setError("Orders API is currently unreachable.");
            }
        } finally {
            if (!signalActiveRef || signalActiveRef.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const activeRef = { current: true };
        fetchOrders(activeRef);
        return () => {
            activeRef.current = false;
        };
    }, [fetchOrders]);

    async function handleCancelOrder(orderId) {
        const id = String(orderId || "");
        if (!id || cancellingId) return;

        setError("");
        setNotice("");
        setCancellingId(id);

        try {
            let res = await fetch(`${getApiBase()}/api/orders/${id}/status`, {
                method: "PATCH",
                credentials: "include",
                headers: getAuthHeaders(),
                body: JSON.stringify({ status: "cancelled" }),
            });

            if (res.status === 404) {
                res = await fetch(`${getApiBase()}/api/orders/${id}`, {
                    method: "PATCH",
                    credentials: "include",
                    headers: getAuthHeaders(),
                    body: JSON.stringify({ status: "cancelled" }),
                });
            }

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(
                    data?.message ||
                    `Could not cancel order (status ${res.status}).`
                );
                return;
            }

            const updatedOrder = data?.order;
            setOrders((prev) =>
                prev.map((order) => {
                    const currentId = String(order?._id || order?.id || "");
                    if (currentId !== id) return order;
                    return updatedOrder
                        ? { ...order, ...updatedOrder }
                        : { ...order, status: "cancelled" };
                })
            );
            setNotice("Order cancelled successfully.");
        } catch {
            setError("Could not reach the server to cancel this order.");
        } finally {
            setCancellingId("");
        }
    }

    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <Link
                href="/dashboard/customer"
                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-amber-400"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Customer Overview</span>
            </Link>

            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                        Customer Workspace
                    </p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                        My Orders
                    </h1>
                </div>
                <Link
                    href="/menu"
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Order More Pizza</span>
                </Link>
            </div>

            {notice && (
                <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {notice}
                </div>
            )}

            {loading ? (
                <div className="h-56 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            ) : error && orders.length === 0 ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-300">
                    {error}
                </div>
            ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-300">
                        You have not placed any orders yet.
                    </p>
                    <Link
                        href="/menu"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        <span>Browse Menu</span>
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {error && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-300">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4">
                        {orders.map((order, idx) => {
                            const orderId = String(order?._id || order?.id || "");
                            const status = String(order?.status || "pending").toLowerCase();
                            const canCancel = status === "pending";
                            const isCancelling = cancellingId === orderId;

                            return (
                                <div
                                    key={orderId || idx}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900"
                                >
                                    <div className="space-y-1">
                                        <h2 className="text-base font-bold text-stone-900 dark:text-white">
                                            {order?.itemName || "Artisan Pizza"} × {order?.quantity || 1}
                                            {order?.size ? ` (${String(order.size).toUpperCase()})` : ""}
                                        </h2>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-zinc-400">
                                            {order?.deliveryDate && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5 text-orange-600 dark:text-amber-400" />
                                                    <span>Scheduled: {String(order.deliveryDate).slice(0, 10)}</span>
                                                </span>
                                            )}
                                            {order?.deliveryAddress && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-orange-600 dark:text-amber-400" />
                                                    <span>{order.deliveryAddress}</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${getStatusBadgeClass(
                                                status
                                            )}`}
                                        >
                                            {status}
                                        </span>
                                        <span className="text-base font-extrabold text-stone-900 dark:text-white">
                                            ${Number(
                                                order?.totalAmount ?? order?.totalPrice ?? order?.price ?? 0
                                            ).toFixed(2)}
                                        </span>
                                        {canCancel && orderId && (
                                            <button
                                                type="button"
                                                disabled={isCancelling}
                                                onClick={() => handleCancelOrder(orderId)}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                                            >
                                                <XCircle className="h-3.5 w-3.5" />
                                                <span>{isCancelling ? "Cancelling..." : "Cancel Order"}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </main>
    );
}

export default function CustomerOrdersClient() {
    return (
        <RoleGuard allowedRoles={["customer", "admin"]}>
            <CustomerOrdersContent />
        </RoleGuard>
    );
}