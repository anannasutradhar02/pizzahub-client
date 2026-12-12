"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, RefreshCw, ArrowLeft, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";

const MENU_STATUS_BADGE = {
    approved: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-800",
    rejected: "bg-red-100 text-red-800",
};

export default function AdminDashboardPage() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [statusFilter, setStatusFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState("");
    const [error, setError] = useState("");

    async function loadAdminData(filter = statusFilter) {
        setLoading(true);
        setError("");
        try {
            const menuPath = filter ? `/api/admin/menu?status=${filter}` : "/api/admin/menu";
            const [statsRes, usersRes, menuRes] = await Promise.all([
                apiFetch("/api/admin/stats"),
                apiFetch("/api/admin/users"),
                apiFetch(menuPath),
            ]);

            setStats(statsRes?.stats || null);
            setUsers(Array.isArray(usersRes?.users) ? usersRes.users : []);
            setMenuItems(Array.isArray(menuRes?.items) ? menuRes.items : []);
        } catch (err) {
            setError(err.message || "Could not load admin dashboard data.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAdminData();
    }, [statusFilter]);

    async function handleUserUpdate(userId, payload) {
        setBusyId(userId);
        setError("");
        try {
            const data = await apiFetch(`/api/admin/users/${userId}`, {
                method: "PATCH",
                body: JSON.stringify(payload),
            });
            if (data?.user) {
                setUsers((prev) =>
                    prev.map((u) => ((u._id || u.id) === userId ? data.user : u))
                );
            }
        } catch (err) {
            setError(err.message || "Failed to update user.");
        } finally {
            setBusyId("");
        }
    }

    async function handleMenuUpdate(itemId, payload) {
        setBusyId(itemId);
        setError("");
        try {
            const data = await apiFetch(`/api/admin/menu/${itemId}`, {
                method: "PATCH",
                body: JSON.stringify(payload),
            });
            if (data?.item) {
                setMenuItems((prev) =>
                    prev.map((m) => ((m._id || m.id) === itemId ? data.item : m))
                );
            }
            const statsRes = await apiFetch("/api/admin/stats");
            if (statsRes?.stats) setStats(statsRes.stats);
        } catch (err) {
            setError(err.message || "Failed to update menu item.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <section className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-stone-900">
                        <ShieldCheck className="h-7 w-7 text-orange-600" />
                        <span>Admin Dashboard</span>
                    </h1>
                    <p className="text-sm text-stone-600">
                        Platform analytics, menu moderation, and user role/access control.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => loadAdminData()}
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
                        <span>Public Menu</span>
                    </Link>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Platform Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {[
                    { label: "Total Users", value: stats?.totalUsers ?? "-" },
                    { label: "Vendors", value: stats?.totalVendors ?? "-" },
                    { label: "Menu Items", value: stats?.totalItems ?? "-" },
                    { label: "Pending Items", value: stats?.pendingItems ?? "-" },
                    { label: "Total Orders", value: stats?.totalOrders ?? "-" },
                    {
                        label: "Order Volume",
                        value:
                            stats?.orderVolume !== undefined
                                ? `$${Number(stats.orderVolume).toFixed(2)}`
                                : "-",
                    },
                ].map((card) => (
                    <div
                        key={card.label}
                        className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                        <p className="text-xs font-medium text-stone-500">{card.label}</p>
                        <p className="mt-1 text-2xl font-bold text-stone-900">{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Menu Moderation */}
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-stone-900">
                        Menu Moderation
                    </h2>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-orange-500"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                {loading ? (
                    <p className="text-sm text-stone-500">Loading menu items...</p>
                ) : menuItems.length === 0 ? (
                    <p className="text-sm text-stone-500">No menu items found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-stone-100 bg-stone-50 text-xs uppercase text-stone-500">
                                <tr>
                                    <th className="px-4 py-3">Item</th>
                                    <th className="px-4 py-3">Vendor</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Featured</th>
                                    <th className="px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {menuItems.map((item) => {
                                    const id = item._id || item.id;
                                    const status = String(item.status || "pending").toLowerCase();
                                    const badge =
                                        MENU_STATUS_BADGE[status] || "bg-stone-100 text-stone-800";

                                    return (
                                        <tr key={id}>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-stone-900">
                                                    {item.itemName}
                                                </p>
                                                <p className="text-xs capitalize text-stone-500">
                                                    {item.category}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-stone-600">
                                                {item.vendorEmail || item.vendorId || "-"}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-stone-900">
                                                ${Number(item.price ?? 0).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badge}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <button
                                                    type="button"
                                                    disabled={busyId === id}
                                                    onClick={() =>
                                                        handleMenuUpdate(id, { isFeatured: !item.isFeatured })
                                                    }
                                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${item.isFeatured
                                                            ? "border-amber-300 bg-amber-50 text-amber-800"
                                                            : "border-stone-200 text-stone-600 hover:bg-stone-50"
                                                        }`}
                                                >
                                                    <Star className="h-3.5 w-3.5" />
                                                    <span>{item.isFeatured ? "Featured" : "Feature"}</span>
                                                </button>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {status !== "approved" && (
                                                        <button
                                                            type="button"
                                                            disabled={busyId === id}
                                                            onClick={() =>
                                                                handleMenuUpdate(id, { status: "approved" })
                                                            }
                                                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                    {status !== "rejected" && (
                                                        <button
                                                            type="button"
                                                            disabled={busyId === id}
                                                            onClick={() =>
                                                                handleMenuUpdate(id, { status: "rejected" })
                                                            }
                                                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                                                        >
                                                            Reject
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* User Management */}
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-stone-900">User Management</h2>

                {loading ? (
                    <p className="text-sm text-stone-500">Loading users...</p>
                ) : users.length === 0 ? (
                    <p className="text-sm text-stone-500">No users found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-stone-100 bg-stone-50 text-xs uppercase text-stone-500">
                                <tr>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Tier</th>
                                    <th className="px-4 py-3">Access</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {users.map((u) => {
                                    const id = u._id || u.id;
                                    return (
                                        <tr key={id}>
                                            <td className="px-4 py-3 font-medium text-stone-900">
                                                {u.name || "-"}
                                            </td>
                                            <td className="px-4 py-3 text-stone-600">{u.email}</td>
                                            <td className="px-4 py-3">
                                                <select
                                                    disabled={busyId === id}
                                                    value={u.role || "customer"}
                                                    onChange={(e) =>
                                                        handleUserUpdate(id, { role: e.target.value })
                                                    }
                                                    className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium outline-none focus:border-orange-500"
                                                >
                                                    <option value="customer">customer</option>
                                                    <option value="vendor">vendor</option>
                                                    <option value="admin">admin</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-3 capitalize text-stone-600">
                                                {u.subscriptionTier || "free"}
                                            </td>
                                            <td className="px-4 py-3">
                                                <button
                                                    type="button"
                                                    disabled={busyId === id}
                                                    onClick={() =>
                                                        handleUserUpdate(id, { isBlocked: !u.isBlocked })
                                                    }
                                                    className={`rounded-lg px-3 py-1 text-xs font-semibold ${u.isBlocked
                                                            ? "bg-red-100 text-red-700 hover:bg-red-200"
                                                            : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                                                        }`}
                                                >
                                                    {u.isBlocked ? "Unblock" : "Block"}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}