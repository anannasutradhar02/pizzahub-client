"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Users,
    Search,
    Crown,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

const ROLES = ["customer", "vendor", "admin"];

function getRoleBadge(role) {
    const r = String(role || "customer").toLowerCase();
    if (r === "admin") {
        return "bg-purple-50 text-purple-700 ring-1 ring-purple-200";
    }
    if (r === "vendor") {
        return "bg-orange-50 text-orange-700 ring-1 ring-orange-200";
    }
    return "bg-stone-100 text-stone-700 ring-1 ring-stone-200";
}

function getPlan(user) {
    const raw = String(
        user?.subscriptionPlan ||
        user?.subscriptionTier ||
        user?.plan ||
        "free"
    ).toLowerCase();
    if (raw === "premium" || raw === "pro" || user?.isPremium) {
        return "premium";
    }
    return "free";
}

export default function AdminManageUsersPage() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busyId, setBusyId] = useState("");

    async function loadUsers() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/admin/users");
            const list = Array.isArray(data?.users)
                ? data.users
                : Array.isArray(data)
                    ? data
                    : [];
            setUsers(list);
        } catch (err) {
            setError(err?.message || "Could not load users list.");
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter((u) => {
            const name = String(u?.name || "").toLowerCase();
            const email = String(u?.email || "").toLowerCase();
            const role = String(u?.role || "").toLowerCase();
            return name.includes(q) || email.includes(q) || role.includes(q);
        });
    }, [users, search]);

    async function handleRoleChange(userId, nextRole) {
        if (!userId) return;
        setError("");
        setMessage("");
        setBusyId(userId);
        try {
            await apiFetch(`/api/admin/users/${userId}/role`, {
                method: "PATCH",
                body: JSON.stringify({ role: nextRole }),
            });

            setUsers((prev) =>
                prev.map((u) =>
                    (u._id || u.id) === userId ? { ...u, role: nextRole } : u
                )
            );
            setMessage(`User role updated to ${nextRole}.`);
        } catch (err) {
            setError(err?.message || "Could not update user role.");
        } finally {
            setBusyId("");
        }
    }

    async function handleToggleSubscription(user) {
        const id = user._id || user.id;
        if (!id) return;
        const currentPlan = getPlan(user);
        const nextPlan = currentPlan === "premium" ? "free" : "premium";

        setError("");
        setMessage("");
        setBusyId(id);
        try {
            await apiFetch(`/api/admin/users/${id}/subscription`, {
                method: "PATCH",
                body: JSON.stringify({
                    subscriptionPlan: nextPlan,
                    subscriptionTier: nextPlan,
                    isPremium: nextPlan === "premium",
                }),
            });

            setUsers((prev) =>
                prev.map((u) =>
                    (u._id || u.id) === id
                        ? {
                            ...u,
                            subscriptionPlan: nextPlan,
                            subscriptionTier: nextPlan,
                            isPremium: nextPlan === "premium",
                        }
                        : u
                )
            );
            setMessage(`Subscription updated to ${nextPlan}.`);
        } catch (err) {
            setError(err?.message || "Could not update subscription plan.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <DashboardShell requiredRole="admin">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <Users className="h-6 w-6 text-orange-600" />
                            <span>Manage Users</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Update user roles or toggle vendor subscription plans between Free
                            and Premium.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, email, or role..."
                            className="w-full rounded-xl border border-stone-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-orange-500"
                        />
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
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="h-16 animate-pulse rounded-2xl border border-orange-100 bg-white"
                            />
                        ))}
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-stone-600">
                        No users matched your search.
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-stone-100 text-left text-sm">
                            <thead className="bg-orange-50/50 text-xs font-semibold uppercase text-stone-600">
                                <tr>
                                    <th className="px-4 py-3.5">User</th>
                                    <th className="px-4 py-3.5">Role</th>
                                    <th className="px-4 py-3.5">Subscription</th>
                                    <th className="px-4 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {filteredUsers.map((u, idx) => {
                                    const id = u._id || u.id || idx;
                                    const role = String(u.role || "customer").toLowerCase();
                                    const plan = getPlan(u);
                                    const userId = u._id || u.id;

                                    return (
                                        <tr key={id} className="hover:bg-stone-50/70">
                                            <td className="px-4 py-3.5">
                                                <p className="font-bold text-stone-900">
                                                    {u.name || "Unnamed User"}
                                                </p>
                                                <p className="text-xs text-stone-500">{u.email}</p>
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getRoleBadge(
                                                        role
                                                    )}`}
                                                >
                                                    {role}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${plan === "premium"
                                                            ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                                                            : "bg-stone-100 text-stone-600"
                                                        }`}
                                                >
                                                    {plan === "premium" && (
                                                        <Crown className="h-3 w-3 text-amber-600" />
                                                    )}
                                                    <span>{plan}</span>
                                                </span>
                                            </td>

                                            <td className="px-4 py-3.5 text-right">
                                                <div className="flex flex-wrap items-center justify-end gap-2">
                                                    <select
                                                        disabled={busyId === userId}
                                                        value={role}
                                                        onChange={(e) =>
                                                            handleRoleChange(userId, e.target.value)
                                                        }
                                                        className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-stone-800 outline-none focus:border-orange-500 disabled:opacity-50"
                                                    >
                                                        {ROLES.map((r) => (
                                                            <option key={r} value={r}>
                                                                {r}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <button
                                                        type="button"
                                                        disabled={busyId === userId}
                                                        onClick={() => handleToggleSubscription(u)}
                                                        className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50"
                                                    >
                                                        {busyId === userId
                                                            ? "..."
                                                            : plan === "premium"
                                                                ? "Set Free"
                                                                : "Set Premium"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </DashboardShell>
    );
}