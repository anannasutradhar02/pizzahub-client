"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    UtensilsCrossed,
    PlusCircle,
    Trash2,
    Power,
    AlertCircle,
    CheckCircle2,
    RefreshCw,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

function getApprovalBadge(status) {
    const s = String(status || "pending").toLowerCase();
    if (s === "approved") {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (s === "rejected") {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
}

function getThumb(item) {
    if (Array.isArray(item?.images) && item.images.length > 0) {
        return item.images[0];
    }
    return item?.imageUrl || item?.image || "";
}

function getItemTitle(item) {
    return item?.itemName || item?.name || "Pizza Item";
}

function formatMenuError(err) {
    const msg = String(err?.message || "").trim();
    if (!msg) return "Could not load your menu items.";
    if (msg.toLowerCase() === "invalid item id") {
        return "Could not verify your vendor menu items (server returned 'Invalid item ID'). Please sign out and sign in again, or check the /api/menu/my route.";
    }
    return msg;
}

export default function VendorMenuPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busyId, setBusyId] = useState("");

    const loadMyMenu = useCallback(async (isCancelled = () => false) => {
        setLoading(true);
        setError("");
        try {
            const res = await apiFetch("/api/menu/my");
            const list = Array.isArray(res?.items)
                ? res.items
                : Array.isArray(res?.menuItems)
                    ? res.menuItems
                    : Array.isArray(res)
                        ? res
                        : [];
            if (!isCancelled()) setItems(list);
        } catch (err) {
            if (!isCancelled()) {
                setError(formatMenuError(err));
                setItems([]);
            }
        } finally {
            if (!isCancelled()) setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        loadMyMenu(() => cancelled);
        return () => {
            cancelled = true;
        };
    }, [loadMyMenu]);

    async function handleToggleActive(item) {
        const id = item?._id || item?.id;
        if (!id) {
            setError("Missing item ID.");
            return;
        }
        const nextActive = item.isActive === false ? true : false;
        setError("");
        setMessage("");
        setBusyId(String(id));

        try {
            await apiFetch(`/api/menu/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ isActive: nextActive }),
            });

            setItems((prev) =>
                prev.map((m) =>
                    (m._id || m.id) === id ? { ...m, isActive: nextActive } : m
                )
            );
            setMessage(`Item marked as ${nextActive ? "active" : "inactive"}.`);
        } catch (err) {
            setError(err?.message || "Could not update item status.");
        } finally {
            setBusyId("");
        }
    }

    async function handleDeleteItem(itemId) {
        if (!itemId) {
            setError("Missing item ID.");
            return;
        }
        setError("");
        setMessage("");
        setBusyId(String(itemId));

        try {
            await apiFetch(`/api/menu/${itemId}`, {
                method: "DELETE",
            });

            setItems((prev) => prev.filter((m) => (m._id || m.id) !== itemId));
            setMessage("Menu item deleted.");
        } catch (err) {
            setError(err?.message || "Could not delete menu item.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <DashboardShell requiredRole="vendor">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <UtensilsCrossed className="h-6 w-6 text-orange-600" />
                            <span>My Menu Items</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Manage your listings, check approval status, and toggle
                            availability.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => loadMyMenu()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                            <span>Refresh</span>
                        </button>

                        <Link
                            href="/dashboard/vendor/add-item"
                            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                            <PlusCircle className="h-4 w-4" />
                            <span>Add New Item</span>
                        </Link>
                    </div>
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
                ) : items.length === 0 ? (
                    <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
                        <p className="text-sm font-semibold text-stone-700">
                            No menu items found yet.
                        </p>
                        <Link
                            href="/dashboard/vendor/add-item"
                            className="mt-4 inline-block rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                            Add Your First Pizza
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {items.map((item, idx) => {
                            const itemId = item?._id || item?.id || "";
                            const key = itemId || idx;
                            const thumb = getThumb(item);
                            const approval = String(item.status || "pending").toLowerCase();
                            const isActive = item.isActive !== false;
                            const title = getItemTitle(item);
                            const price = Number(item.price ?? 0);

                            return (
                                <article
                                    key={key}
                                    className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-orange-50">
                                            {thumb ? (
                                                <img
                                                    src={thumb}
                                                    alt={title}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-[11px] text-stone-400">
                                                    No Img
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-base font-bold text-stone-900">
                                                    {title}
                                                </h2>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getApprovalBadge(
                                                        approval
                                                    )}`}
                                                >
                                                    {approval}
                                                </span>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${isActive
                                                            ? "bg-stone-100 text-stone-700"
                                                            : "bg-stone-200 text-stone-500"
                                                        }`}
                                                >
                                                    {isActive ? "Active" : "Inactive"}
                                                </span>
                                            </div>

                                            <p className="text-xs text-stone-600">
                                                {item.category || "Pizza"} •{" "}
                                                <strong className="text-stone-900">
                                                    ${Number.isNaN(price) ? "0.00" : price.toFixed(2)}
                                                </strong>
                                                {item.location ? ` • ${item.location}` : ""}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            disabled={!itemId || busyId === String(itemId)}
                                            onClick={() => handleToggleActive(item)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
                                        >
                                            <Power className="h-3.5 w-3.5 text-orange-600" />
                                            <span>{isActive ? "Disable" : "Enable"}</span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={!itemId || busyId === String(itemId)}
                                            onClick={() => handleDeleteItem(itemId)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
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