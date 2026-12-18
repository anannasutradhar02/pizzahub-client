"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Users,
    CheckSquare,
    Receipt,
    ShieldCheck,
    ArrowRight,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

function extractArray(payload, keys = []) {
    if (Array.isArray(payload)) return payload;
    for (const key of keys) {
        if (Array.isArray(payload?.[key])) return payload[key];
    }
    return [];
}

export default function AdminDashboardPage() {
    const [userCount, setUserCount] = useState(0);
    const [menuCount, setMenuCount] = useState(0);
    const [pendingMenuCount, setPendingMenuCount] = useState(0);
    const [txCount, setTxCount] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadAdminSummary() {
            setLoading(true);
            try {
                const [usersRes, menuRes, adminMenuRes, txRes] = await Promise.all([
                    apiFetch("/api/admin/users").catch(() =>
                        apiFetch("/api/users").catch(() => null)
                    ),
                    apiFetch("/api/menu").catch(() => null),
                    apiFetch("/api/admin/menu").catch(() => null),
                    apiFetch("/api/admin/transactions").catch(() =>
                        apiFetch("/api/transactions").catch(() => null)
                    ),
                ]);

                const users = extractArray(usersRes, ["users", "items", "data"]);
                const publicMenus = extractArray(menuRes, ["items", "menuItems", "menu"]);
                const adminMenus = extractArray(adminMenuRes, [
                    "items",
                    "menuItems",
                    "menu",
                ]);
                const menus = adminMenus.length > 0 ? adminMenus : publicMenus;

                const pendingMenus = menus.filter(
                    (m) => String(m?.status || "pending").toLowerCase() === "pending"
                );

                const txs = extractArray(txRes, ["transactions", "items", "data"]);
                const revenue = txs.reduce((sum, tx) => {
                    const st = String(tx?.status || "completed").toLowerCase();
                    if (st === "failed" || st === "cancelled" || st === "refunded") {
                        return sum;
                    }
                    const val = Number(
                        tx?.amount ?? tx?.totalAmount ?? tx?.totalPrice ?? 0
                    );
                    return Number.isFinite(val) ? sum + val : sum;
                }, 0);

                if (active) {
                    setUserCount(users.length);
                    setMenuCount(menus.length);
                    setPendingMenuCount(pendingMenus.length);
                    setTxCount(txs.length);
                    setTotalRevenue(revenue);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadAdminSummary();
        return () => {
            active = false;
        };
    }, []);

    return (
        <DashboardShell requiredRole="admin">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <ShieldCheck className="h-6 w-6 text-orange-600" />
                            <span>Admin Control Center</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Oversee platform users, approve vendor menu listings, and monitor
                            transactions.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                        <Link
                            href="/dashboard/admin/menu"
                            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                        >
                            <span>Review Pending Menu</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Total Users
                            </span>
                            <Users className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : userCount}
                        </p>
                        <Link
                            href="/dashboard/admin/users"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                        >
                            <span>Manage users</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Menu Listings
                            </span>
                            <CheckSquare className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : menuCount}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                            Pending approval:{" "}
                            <strong className="text-amber-700">
                                {loading ? "..." : pendingMenuCount}
                            </strong>
                        </p>
                        <Link
                            href="/dashboard/admin/menu"
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                        >
                            <span>Review menu items</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Transactions
                            </span>
                            <Receipt className="h-4 w-4 text-orange-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : txCount}
                        </p>
                        {!loading && totalRevenue > 0 && (
                            <p className="mt-1 text-xs text-stone-500">
                                Total volume:{" "}
                                <strong className="text-stone-800">
                                    ${totalRevenue.toFixed(2)}
                                </strong>
                            </p>
                        )}
                        <Link
                            href="/dashboard/admin/transactions"
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                        >
                            <span>View transactions</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>
            </section>
        </DashboardShell>
    );
}