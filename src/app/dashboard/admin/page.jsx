"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ShieldCheck,
    Users,
    UtensilsCrossed,
    Clock,
    Receipt,
    ArrowRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminDashboardPage() {
    const [users, setUsers] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadAdminSummary() {
            setLoading(true);
            setError("");
            try {
                const [usersRes, menuRes, txRes] = await Promise.all([
                    apiFetch("/api/admin/users").catch(() => ({ users: [] })),
                    apiFetch("/api/admin/menu").catch(() => ({ items: [] })),
                    apiFetch("/api/admin/transactions").catch(() => ({
                        transactions: [],
                    })),
                ]);

                const rawUsers = Array.isArray(usersRes?.users)
                    ? usersRes.users
                    : Array.isArray(usersRes)
                        ? usersRes
                        : [];

                const rawMenu = Array.isArray(menuRes?.items)
                    ? menuRes.items
                    : Array.isArray(menuRes?.menuItems)
                        ? menuRes.menuItems
                        : Array.isArray(menuRes)
                            ? menuRes
                            : [];

                const rawTx = Array.isArray(txRes?.transactions)
                    ? txRes.transactions
                    : Array.isArray(txRes?.items)
                        ? txRes.items
                        : Array.isArray(txRes)
                            ? txRes
                            : [];

                if (!active) return;
                setUsers(rawUsers);
                setMenuItems(rawMenu);
                setTransactions(rawTx);
            } catch (err) {
                if (!active) return;
                setError(err.message || "Could not load admin dashboard data.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadAdminSummary();
        return () => {
            active = false;
        };
    }, []);

    const pendingMenuItems = useMemo(() => {
        return menuItems.filter(
            (item) => String(item?.status || "pending").toLowerCase() === "pending"
        );
    }, [menuItems]);

    const totalRevenue = useMemo(() => {
        return transactions.reduce((sum, tx) => {
            const amount = Number(tx?.amount ?? tx?.price ?? 0);
            return sum + (Number.isNaN(amount) ? 0 : amount);
        }, 0);
    }, [transactions]);

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        Admin Control Center
                    </span>
                    <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <ShieldCheck className="h-6 w-6 text-orange-600" />
                        <span>Admin Dashboard Overview</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Moderate users, approve or reject vendor menu items, and monitor
                        platform transactions.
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

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Link
                    href="/dashboard/admin/users"
                    className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:border-orange-300"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Total Users
                        </span>
                        <Users className="h-4 w-4 text-orange-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : users.length}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">Customers & vendors</p>
                </Link>

                <Link
                    href="/dashboard/admin/menu"
                    className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:border-orange-300"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Total Menu Items
                        </span>
                        <UtensilsCrossed className="h-4 w-4 text-stone-700" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : menuItems.length}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">Across all vendors</p>
                </Link>

                <Link
                    href="/dashboard/admin/menu"
                    className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:border-orange-300"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Pending Approvals
                        </span>
                        <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : pendingMenuItems.length}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">Awaiting admin review</p>
                </Link>

                <Link
                    href="/dashboard/admin/transactions"
                    className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:border-orange-300"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                            Transactions Volume
                        </span>
                        <Receipt className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-stone-900">
                        {loading ? "..." : `$${totalRevenue.toFixed(2)}`}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                        {loading ? "..." : `${transactions.length} records`}
                    </p>
                </Link>
            </div>

            {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-stone-900">
                        Pending Menu Approvals
                    </h2>
                    <Link
                        href="/dashboard/admin/menu"
                        className="text-xs font-semibold text-orange-600 hover:underline"
                    >
                        Manage All Menu Items →
                    </Link>
                </div>

                {loading ? (
                    <div className="mt-4 space-y-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-14 animate-pulse rounded-xl bg-stone-100"
                            />
                        ))}
                    </div>
                ) : pendingMenuItems.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-orange-200 p-8 text-center text-sm text-stone-600">
                        No pending menu items right now. Everything is up to date!
                    </p>
                ) : (
                    <div className="mt-4 divide-y divide-stone-100">
                        {pendingMenuItems.slice(0, 5).map((item) => {
                            const id = item._id || item.id;
                            return (
                                <div
                                    key={id}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-stone-900">
                                            {item.itemName || "Pizza Item"}
                                        </p>
                                        <p className="text-xs text-stone-500">
                                            Vendor: {item.vendorName || item.businessName || "Vendor"} •{" "}
                                            {item.category || "Pizza"}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-orange-600">
                                            ${Number(item.price ?? 0).toFixed(2)}
                                        </span>
                                        <Link
                                            href="/dashboard/admin/menu"
                                            className="rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                                        >
                                            Review
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}