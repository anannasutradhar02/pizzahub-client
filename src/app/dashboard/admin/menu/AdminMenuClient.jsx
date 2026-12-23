"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckSquare, MapPin, Tag, Trash2, XCircle } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { apiFetch } from "@/lib/api";

const STATUS_FILTERS = ["all", "pending", "approved", "rejected"];

const FALLBACK_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="#ffedd5"/>
            <text x="100" y="108" text-anchor="middle" fill="#c2410c" font-size="22" font-family="Arial, sans-serif" font-weight="700">PizzaHub</text>
        </svg>`
    );

function getItemId(item) {
    return String(item?._id || item?.id || "").trim();
}

function AdminMenuContent() {
    const [items, setItems] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const loadItems = useCallback(async (activeRef) => {
        setLoading(true);
        setError("");
        try {
            const res = await apiFetch("/api/admin/menu", {
                cache: "no-store",
                clearOnUnauthorized: false,
            });
            const list = Array.isArray(res?.items)
                ? res.items
                : Array.isArray(res)
                    ? res
                    : [];
            if (!activeRef || activeRef.current) {
                setItems(list);
            }
        } catch (err) {
            if (!activeRef || activeRef.current) {
                setError(err?.message || "Could not load menu items.");
            }
        } finally {
            if (!activeRef || activeRef.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const activeRef = { current: true };
        loadItems(activeRef);
        return () => {
            activeRef.current = false;
        };
    }, [loadItems]);

    const counts = useMemo(() => {
        const base = { all: items.length, pending: 0, approved: 0, rejected: 0 };
        for (const item of items) {
            const st = String(item?.status || "pending").toLowerCase();
            if (st === "approved") base.approved += 1;
            else if (st === "rejected") base.rejected += 1;
            else base.pending += 1;
        }
        return base;
    }, [items]);

    const filteredItems = useMemo(() => {
        if (filter === "all") return items;
        return items.filter(
            (item) => String(item?.status || "pending").toLowerCase() === filter
        );
    }, [items, filter]);

    async function handleStatus(id, status) {
        if (!id || busyId) return;
        setBusyId(id);
        setError("");
        setNotice("");
        try {
            try {
                await apiFetch(`/api/admin/menu/${id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ status }),
                });
            } catch (err) {
                if (err?.status === 404) {
                    await apiFetch(`/api/menu/${id}/status`, {
                        method: "PATCH",
                        body: JSON.stringify({ status }),
                    });
                } else {
                    throw err;
                }
            }
            setItems((prev) =>
                prev.map((item) =>
                    getItemId(item) === id ? { ...item, status } : item
                )
            );
            setNotice(`Menu item marked as ${status}.`);
        } catch (err) {
            setError(err?.message || "Could not update item status.");
        } finally {
            setBusyId("");
        }
    }

    async function handleDelete(id, name) {
        if (!id || busyId) return;
        const confirmed =
            typeof window === "undefined"
                ? true
                : window.confirm(`Delete "${name || "this menu item"}" permanently?`);
        if (!confirmed) return;

        setBusyId(id);
        setError("");
        setNotice("");
        try {
            try {
                await apiFetch(`/api/menu/${id}`, { method: "DELETE" });
            } catch (err) {
                if (err?.status === 404) {
                    await apiFetch(`/api/admin/menu/${id}`, { method: "DELETE" });
                } else {
                    throw err;
                }
            }
            setItems((prev) => prev.filter((item) => getItemId(item) !== id));
            setNotice(`Deleted "${name || "menu item"}".`);
        } catch (err) {
            setError(err?.message || "Could not delete item.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                        <CheckSquare className="h-6 w-6 text-orange-600" />
                        <span>Manage Menu Items</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        Approve pending vendor items so customers can view and order them, or
                        reject/delete listings that don&apos;t meet guidelines.
                    </p>
                </div>

                <Link
                    href="/dashboard/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Overview</span>
                </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {STATUS_FILTERS.map((tab) => {
                    const active = filter === tab;
                    return (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setFilter(tab)}
                            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition ${active
                                    ? "bg-orange-600 text-white"
                                    : "border border-stone-200 bg-white text-stone-700 hover:border-orange-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                                }`}
                        >
                            {tab} ({counts[tab] ?? 0})
                        </button>
                    );
                })}
                <button
                    type="button"
                    onClick={() => loadItems()}
                    className="ml-auto rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-300">
                    {error}
                </div>
            )}

            {notice && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {notice}
                </div>
            )}

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-24 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                        />
                    ))}
                </div>
            ) : filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    No menu items in this filter.
                </div>
            ) : (
                <div className="space-y-3.5">
                    {filteredItems.map((item, idx) => {
                        const id = getItemId(item);
                        const rowKey = id || String(idx);
                        const title = item?.itemName || item?.name || "Pizza";
                        const status = String(item?.status || "pending").toLowerCase();
                        const imgSrc =
                            (Array.isArray(item?.images) && item.images[0]) ||
                            item?.imageUrl ||
                            item?.image ||
                            FALLBACK_IMG;
                        const isBusy = Boolean(id && busyId === id);

                        return (
                            <article
                                key={rowKey}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="flex items-center gap-4">
                                    <img
                                        src={imgSrc}
                                        alt={title}
                                        onError={(e) => {
                                            e.currentTarget.src = FALLBACK_IMG;
                                        }}
                                        className="h-16 w-16 shrink-0 rounded-xl bg-orange-50 object-cover"
                                    />
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-bold text-stone-900 dark:text-white">
                                                {title}
                                            </h2>
                                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700 capitalize dark:bg-zinc-800 dark:text-zinc-300">
                                                {status}
                                            </span>
                                            <span className="text-sm font-extrabold text-orange-600 dark:text-amber-400">
                                                ${Number(item?.price || 0).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-zinc-400">
                                            {item?.vendorEmail && <span>{item.vendorEmail}</span>}
                                            {item?.category && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Tag className="h-3 w-3" />
                                                    {item.category}
                                                </span>
                                            )}
                                            {item?.location && (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin className="h-3 w-3" />
                                                    {item.location}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {status !== "approved" && (
                                        <button
                                            type="button"
                                            disabled={!id || isBusy}
                                            onClick={() => handleStatus(id, "approved")}
                                            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                                        >
                                            Approve
                                        </button>
                                    )}
                                    {status !== "rejected" && (
                                        <button
                                            type="button"
                                            disabled={!id || isBusy}
                                            onClick={() => handleStatus(id, "rejected")}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                                        >
                                            <XCircle className="h-3.5 w-3.5" />
                                            <span>Reject</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        disabled={!id || isBusy}
                                        onClick={() => handleDelete(id, title)}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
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
    );
}

export default function AdminMenuClient() {
    return (
        <RoleGuard allowedRoles={["admin"]}>
            <AdminMenuContent />
        </RoleGuard>
    );
}