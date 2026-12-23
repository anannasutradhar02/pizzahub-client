"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    CheckCircle2,
    Clock,
    DollarSign,
    Receipt,
    Settings,
    Users,
    UtensilsCrossed,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

function extractList(data, keys = []) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== "object") return [];
    for (const key of keys) {
        if (Array.isArray(data[key])) return data[key];
    }
    if (data.data && typeof data.data === "object") {
        for (const key of keys) {
            if (Array.isArray(data.data[key])) return data.data[key];
        }
    }
    return [];
}

function getTxAmount(tx) {
    const candidates = [
        tx?.amount,
        tx?.totalAmount,
        tx?.totalPrice,
        tx?.total,
        tx?.price,
    ];
    for (const raw of candidates) {
        if (raw === undefined || raw === null || raw === "") continue;
        const val = Number(raw);
        if (Number.isFinite(val) && val > 0) return val;
    }
    if (typeof tx?.amount_total === "number" && Number.isFinite(tx.amount_total)) {
        return tx.amount_total / 100;
    }
    return 0;
}

export default function AdminDashboardPage() {
    const [users, setUsers] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadAdminOverview() {
            setLoading(true);
            try {
                const [statsRes, usersRes, menuRes, txRes] = await Promise.allSettled([
                    apiFetch("/api/admin/stats"),
                    apiFetch("/api/admin/users"),
                    apiFetch("/api/admin/menu"),
                    apiFetch("/api/admin/transactions").catch(() =>
                        apiFetch("/api/transactions")
                    ),
                ]);

                if (!active) return;

                if (statsRes.status === "fulfilled" && statsRes.value?.stats) {
                    setStats(statsRes.value.stats);
                }
                if (usersRes.status === "fulfilled") {
                    setUsers(extractList(usersRes.value, ["users"]));
                }
                if (menuRes.status === "fulfilled") {
                    setMenuItems(extractList(menuRes.value, ["items", "menuItems"]));
                }
                if (txRes.status === "fulfilled") {
                    setTransactions(
                        extractList(txRes.value, ["transactions", "payments", "items"])
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadAdminOverview();
        return () => {
            active = false;
        };
    }, []);

    const txSummary = useMemo(() => {
        let revenue = 0;
        let paidCount = 0;
        let pendingCount = 0;

        for (const tx of transactions) {
            const st = String(
                tx?.status || tx?.paymentStatus || tx?.payment_status || "paid"
            ).toLowerCase();
            const amt = getTxAmount(tx);

            if (
                st !== "failed" &&
                st !== "cancelled" &&
                st !== "canceled" &&
                st !== "refunded"
            ) {
                revenue += amt;
            }
            if (st === "paid" || st === "completed" || st === "succeeded" || st === "complete") {
                paidCount += 1;
            } else if (
                st === "pending" ||
                st === "processing" ||
                st === "unpaid" ||
                st === "open"
            ) {
                pendingCount += 1;
            }
        }

        return {
            revenue:
                typeof stats?.revenue === "number"
                    ? stats.revenue
                    : typeof stats?.transactionVolume === "number"
                        ? stats.transactionVolume
                        : revenue,
            paidCount:
                typeof stats?.paidTransactions === "number"
                    ? stats.paidTransactions
                    : paidCount,
            pendingCount:
                typeof stats?.pendingTransactions === "number"
                    ? stats.pendingTransactions
                    : pendingCount,
            totalCount:
                typeof stats?.totalTransactions === "number"
                    ? stats.totalTransactions
                    : transactions.length,
        };
    }, [transactions, stats]);

    return (
        <DashboardShell requiredRole="admin">
            <section className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
                            Admin Control Center
                        </p>
                        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                            Admin Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Oversee platform users, approve menu listings, and track transactions.
                        </p>
                    </div>

                    <Link
                        href="/profile"
                        className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                    >
                        <Settings className="h-4 w-4" />
                        <span>Profile Settings</span>
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Total Users
                            </span>
                            <Users className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : stats?.totalUsers ?? users.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Menu Listings
                            </span>
                            <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : stats?.totalItems ?? menuItems.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Total Revenue
                            </span>
                            <DollarSign className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : `$${txSummary.revenue.toFixed(2)}`}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                            Paid: {loading ? "..." : txSummary.paidCount} • Pending:{" "}
                            {loading ? "..." : txSummary.pendingCount}
                        </p>
                    </div>

                    <Link
                        href="/dashboard/admin/transactions"
                        className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:border-orange-300"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Transactions
                            </span>
                            <Receipt className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : txSummary.totalCount}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-orange-600">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Open full ledger</span>
                            <Clock className="ml-auto h-3.5 w-3.5 text-stone-400" />
                        </span>
                    </Link>
                </div>
            </section>
        </DashboardShell>
    );
}