"use client";

import { useEffect, useState } from "react";
import {
    ClipboardList,
    Calendar,
    MapPin,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

const ORDER_STATUSES = [
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
];

const TERMINAL_STATUSES = new Set(["delivered", "cancelled", "rejected"]);

function getStatusStyle(status) {
    const s = String(status || "pending").toLowerCase();
    if (s === "delivered" || s === "confirmed" || s === "accepted" || s === "completed") {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (s === "preparing" || s === "out_for_delivery") {
        return "bg-orange-50 text-orange-700 ring-1 ring-orange-200";
    }
    if (s === "cancelled" || s === "rejected") {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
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
    if (typeof order?.totalPrice === "number") return order.totalPrice;
    if (typeof order?.totalAmount === "number") return order.totalAmount;
    if (typeof order?.amount === "number") return order.amount;
    if (typeof order?.price === "number") {
        const qty = Number(order?.quantity || 1);
        return order.price * (qty > 0 ? qty : 1);
    }
    return 0;
}

export default function VendorOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busyId, setBusyId] = useState("");

    useEffect(() => {
        let active = true;

        async function loadVendorOrders() {
            setLoading(true);
            setError("");
            try {
                const res = await apiFetch("/api/orders/vendor");
                const list = Array.isArray(res?.orders)
                    ? res.orders
                    : Array.isArray(res?.items)
                        ? res.items
                        : Array.isArray(res)
                            ? res
                            : [];
                if (active) setOrders(list);
            } catch (err) {
                if (active) {
                    setError(err?.message || "Could not load incoming orders.");
                    setOrders([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadVendorOrders();
        return () => {
            active = false;
        };
    }, []);

    async function handleStatusChange(orderId, nextStatus) {
        const id = String(orderId || "");
        if (!id) return;
        setError("");
        setMessage("");
        setBusyId(id);

        try {
            let res;
            try {
                res = await apiFetch(`/api/orders/${id}/status`, {
                    method: "PATCH",
                    body: JSON.stringify({ status: nextStatus }),
                });
            } catch {
                res = await apiFetch(`/api/orders/${id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ status: nextStatus }),
                });
            }

            const updatedOrder = res?.order;
            setOrders((prev) =>
                prev.map((o) => {
                    const currentId = String(o._id || o.id || "");
                    if (currentId !== id) return o;
                    return updatedOrder ? { ...o, ...updatedOrder } : { ...o, status: nextStatus };
                })
            );
            setMessage(`Order status updated to "${updatedOrder?.status || nextStatus}".`);
        } catch (err) {
            setError(err?.message || "Could not update order status.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <DashboardShell requiredRole="vendor">
            <section className="space-y-6">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <ClipboardList className="h-6 w-6 text-orange-600" />
                        <span>Incoming Orders</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Review customer orders for your menu items and update fulfillment
                        status.
                    </p>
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
                            No incoming orders yet.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order, idx) => {
                            const rawId = order._id || order.id || "";
                            const id = rawId || idx;
                            const status = String(order.status || "pending").toLowerCase();
                            const isLocked = TERMINAL_STATUSES.has(status);
                            const itemName =
                                order.itemName ||
                                order.menuItem?.itemName ||
                                order.menuItem?.name ||
                                order.pizzaName ||
                                "Pizza Order";
                            const qty = Number(order.quantity || 1);
                            const customerName =
                                order.customerName ||
                                order.customer?.name ||
                                order.user?.name ||
                                order.customerEmail ||
                                "Customer";
                            const totalPrice = Number(getOrderTotal(order));

                            return (
                                <article
                                    key={id}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-bold text-stone-900">
                                                {itemName}
                                                {qty > 1 ? ` × ${qty}` : ""}
                                            </h2>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusStyle(
                                                    status
                                                )}`}
                                            >
                                                {status}
                                            </span>
                                            <span className="text-sm font-extrabold text-orange-600">
                                                $
                                                {Number.isNaN(totalPrice)
                                                    ? "0.00"
                                                    : totalPrice.toFixed(2)}
                                            </span>
                                        </div>

                                        <p className="text-xs font-medium text-stone-700">
                                            Customer: {customerName}
                                        </p>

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

                                        {order.notes && (
                                            <p className="text-xs text-stone-500">
                                                Note: {order.notes}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <label className="text-xs font-semibold text-stone-600">
                                            Status:
                                        </label>
                                        <select
                                            value={status}
                                            disabled={!rawId || isLocked || busyId === String(rawId)}
                                            onChange={(e) =>
                                                handleStatusChange(rawId, e.target.value)
                                            }
                                            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold capitalize text-stone-800 outline-none focus:border-orange-500 disabled:opacity-50"
                                        >
                                            {ORDER_STATUSES.map((st) => (
                                                <option key={st} value={st}>
                                                    {st}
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
        </DashboardShell>
    );
}