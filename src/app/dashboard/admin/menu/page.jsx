"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CheckSquare,
    CheckCircle2,
    XCircle,
    Trash2,
    MapPin,
    Store,
    AlertCircle,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

const STATUS_TABS = ["all", "pending", "approved", "rejected"];

function getStatusBadge(status) {
    const s = String(status || "pending").toLowerCase();
    if (s === "approved") {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (s === "rejected") {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
}

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images.length > 0) {
        return item.images[0];
    }
    return item?.imageUrl || item?.image || "";
}

function getItemTitle(item) {
    return item?.itemName || item?.name || "Pizza Item";
}

export default function AdminManageMenuPage() {
    const [items, setItems] = useState([]);
    const [filterStatus, setFilterStatus] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busyId, setBusyId] = useState("");

    async function loadAllMenuItems() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/admin/menu");
            const list = Array.isArray(data?.items)
                ? data.items
                : Array.isArray(data?.menuItems)
                    ? data.menuItems
                    : Array.isArray(data)
                        ? data
                        : [];
            setItems(list);
        } catch (err) {
            setError(err?.message || "Could not load menu items.");
            setItems([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAllMenuItems();
    }, []);

    const filteredItems = useMemo(() => {
        if (filterStatus === "all") return items;
        return items.filter(
            (item) => String(item?.status || "pending").toLowerCase() === filterStatus
        );
    }, [items, filterStatus]);

    async function handleStatusUpdate(itemId, nextStatus) {
        if (!itemId) return;
        setError("");
        setMessage("");
        setBusyId(itemId);

        const actionPath =
            nextStatus === "approved"
                ? `/api/admin/menu/${itemId}/approve`
                : `/api/admin/menu/${itemId}/reject`;

        try {
            try {
                await apiFetch(actionPath, {
                    method: "PATCH",
                    body: JSON.stringify({ status: nextStatus }),
                });
            } catch {
                await apiFetch(`/api/admin/menu/${itemId}`, {
                    method: "PATCH",
                    body: JSON.stringify({ status: nextStatus }),
                });
            }

            setItems((prev) =>
                prev.map((item) =>
                    (item._id || item.id) === itemId
                        ? { ...item, status: nextStatus }
                        : item
                )
            );
            setMessage(`Menu item marked as ${nextStatus}.`);
        } catch (err) {
            setError(err?.message || `Could not mark item as ${nextStatus}.`);
        } finally {
            setBusyId("");
        }
    }

    async function handleDeleteItem(itemId) {
        if (!itemId) return;
        setError("");
        setMessage("");
        setBusyId(itemId);

        try {
            await apiFetch(`/api/admin/menu/${itemId}`, {
                method: "DELETE",
            });

            setItems((prev) =>
                prev.filter((item) => (item._id || item.id) !== itemId)
            );
            setMessage("Menu item deleted successfully.");
        } catch (err) {
            setError(err?.message || "Could not delete menu item.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <DashboardShell requiredRole="admin">
            <section className="space-y-6">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <CheckSquare className="h-6 w-6 text-orange-600" />
                        <span>Manage Menu Items</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Approve pending vendor items so customers can view and order them, or
                        reject/delete listings that don&apos;t meet guidelines.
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
                                className="h-24 animate-pulse rounded-2xl border border-orange-100 bg-white"
                            />
                        ))}
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-stone-600">
                        No {filterStatus === "all" ? "" : filterStatus} menu items found.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredItems.map((item, idx) => {
                            const id = item._id || item.id || idx;
                            const itemId = item._id || item.id;
                            const status = String(item.status || "pending").toLowerCase();
                            const img = getItemImage(item);
                            const title = getItemTitle(item);
                            const vendorLabel =
                                item.businessName ||
                                item.vendorName ||
                                item.vendor?.businessName ||
                                item.vendorEmail ||
                                "Vendor";
                            const price = Number(item.price ?? 0);

                            return (
                                <article
                                    key={id}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-orange-50">
                                            {img ? (
                                                <img
                                                    src={img}
                                                    alt={title}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-[11px] text-stone-400">
                                                    No Photo
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-1">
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
                                                <span className="text-sm font-extrabold text-orange-600">
                                                    ${Number.isNaN(price) ? "0.00" : price.toFixed(2)}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                                                <span className="flex items-center gap-1">
                                                    <Store className="h-3.5 w-3.5 text-orange-600" />
                                                    {vendorLabel}
                                                </span>
                                                <span>{item.category || "Pizza"}</span>
                                                {item.location && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3.5 w-3.5 text-orange-600" />
                                                        {item.location}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                        {status !== "approved" && (
                                            <button
                                                type="button"
                                                disabled={busyId === itemId}
                                                onClick={() => handleStatusUpdate(itemId, "approved")}
                                                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                <span>Approve</span>
                                            </button>
                                        )}

                                        {status !== "rejected" && (
                                            <button
                                                type="button"
                                                disabled={busyId === itemId}
                                                onClick={() => handleStatusUpdate(itemId, "rejected")}
                                                className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50"
                                            >
                                                <XCircle className="h-3.5 w-3.5" />
                                                <span>Reject</span>
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            disabled={busyId === itemId}
                                            onClick={() => handleDeleteItem(itemId)}
                                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            <span>Delete</span>
                                        </button>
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