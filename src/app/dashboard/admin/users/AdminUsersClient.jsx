"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Ban,
    CheckCircle2,
    Shield,
    Users,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

function isUserBlocked(user) {
    return Boolean(
        user?.blocked ||
        user?.isBlocked ||
        String(user?.status || "").toLowerCase() === "blocked"
    );
}

function AdminUsersContent() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [updatingId, setUpdatingId] = useState("");

    const currentUser = typeof window !== "undefined" ? getAuthUser() : null;
    const currentUserId = String(currentUser?._id || currentUser?.id || "");
    const currentUserEmail = String(currentUser?.email || "").toLowerCase();

    async function loadUsers(activeRef) {
        setLoading(true);
        setError("");
        try {
            const res = await apiFetch("/api/admin/users", {
                cache: "no-store",
                clearOnUnauthorized: false,
            });
            const list = Array.isArray(res?.users)
                ? res.users
                : Array.isArray(res)
                    ? res
                    : [];
            if (!activeRef || activeRef.current) {
                setUsers(list);
            }
        } catch (err) {
            if (!activeRef || activeRef.current) {
                setError(err?.message || "Could not load users.");
            }
        } finally {
            if (!activeRef || activeRef.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        const activeRef = { current: true };
        loadUsers(activeRef);
        return () => {
            activeRef.current = false;
        };
    }, []);

    function isSelfAccount(user) {
        const targetId = String(user?._id || user?.id || "");
        const targetEmail = String(user?.email || "").toLowerCase();
        return (
            (currentUserId && targetId && currentUserId === targetId) ||
            (currentUserEmail && targetEmail && currentUserEmail === targetEmail)
        );
    }

    async function handleRoleChange(user, nextRole) {
        const userId = String(user?._id || user?.id || "");
        if (!userId) return;

        if (isSelfAccount(user) && nextRole !== "admin") {
            setError("You cannot demote your own admin account.");
            return;
        }

        setUpdatingId(userId);
        setError("");
        setNotice("");

        try {
            await apiFetch(`/api/admin/users/${userId}/role`, {
                method: "PATCH",
                body: JSON.stringify({ role: nextRole }),
            });
            setUsers((prev) =>
                prev.map((item) =>
                    String(item?._id || item?.id || "") === userId
                        ? { ...item, role: nextRole }
                        : item
                )
            );
            setNotice(`Updated role for ${user?.email || user?.name || "user"} to ${nextRole}.`);
        } catch (err) {
            setError(err?.message || "Could not update user role.");
        } finally {
            setUpdatingId("");
        }
    }

    async function handleToggleBlock(user) {
        const userId = String(user?._id || user?.id || "");
        if (!userId) return;

        if (isSelfAccount(user)) {
            setError("You cannot block your own admin account.");
            return;
        }

        const nextBlocked = !isUserBlocked(user);
        setUpdatingId(userId);
        setError("");
        setNotice("");

        try {
            try {
                await apiFetch(`/api/admin/users/${userId}/status`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        blocked: nextBlocked,
                        status: nextBlocked ? "blocked" : "active",
                    }),
                });
            } catch {
                await apiFetch(`/api/admin/users/${userId}/block`, {
                    method: "PATCH",
                    body: JSON.stringify({ blocked: nextBlocked }),
                });
            }

            setUsers((prev) =>
                prev.map((item) =>
                    String(item?._id || item?.id || "") === userId
                        ? {
                            ...item,
                            blocked: nextBlocked,
                            isBlocked: nextBlocked,
                            status: nextBlocked ? "blocked" : "active",
                        }
                        : item
                )
            );
            setNotice(
                `${nextBlocked ? "Blocked" : "Unblocked"} ${user?.email || user?.name || "user"}.`
            );
        } catch (err) {
            setError(err?.message || "Could not update account status.");
        } finally {
            setUpdatingId("");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                        <Users className="h-6 w-6 text-orange-600" />
                        <span>Manage Users</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        View registered accounts, manage roles, and enforce account status guards.
                    </p>
                </div>

                <Link
                    href="/dashboard/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Admin Overview</span>
                </Link>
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
                <div className="h-48 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            ) : users.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    No users found.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <table className="min-w-full divide-y divide-stone-200 text-left text-sm dark:divide-zinc-800">
                        <thead className="bg-orange-50/60 text-xs font-bold text-stone-600 uppercase dark:bg-zinc-950 dark:text-zinc-400">
                            <tr>
                                <th className="px-5 py-3.5">User</th>
                                <th className="px-5 py-3.5">Email</th>
                                <th className="px-5 py-3.5">Role</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5">Change Role</th>
                                <th className="px-5 py-3.5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-zinc-800">
                            {users.map((u, idx) => {
                                const id = String(u?._id || u?.id || idx);
                                const role = String(u?.role || "customer").toLowerCase();
                                const blocked = isUserBlocked(u);
                                const isSelf = isSelfAccount(u);
                                const isBusy = updatingId === id;

                                return (
                                    <tr key={id}>
                                        <td className="px-5 py-3.5 font-semibold text-stone-900 dark:text-white">
                                            {u?.name || "Unnamed User"}
                                            {isSelf && (
                                                <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600 uppercase dark:bg-zinc-800 dark:text-zinc-300">
                                                    You
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-stone-600 dark:text-zinc-300">
                                            {u?.email || "-"}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700 uppercase dark:bg-amber-500/15 dark:text-amber-300">
                                                <Shield className="h-3 w-3" />
                                                {role}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold uppercase ${blocked
                                                        ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                                    }`}
                                            >
                                                {blocked ? (
                                                    <>
                                                        <Ban className="h-3 w-3" />
                                                        Blocked
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Active
                                                    </>
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <select
                                                value={role}
                                                disabled={isBusy || isSelf}
                                                onChange={(e) => handleRoleChange(u, e.target.value)}
                                                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 outline-none focus:border-orange-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                            >
                                                <option value="customer">customer</option>
                                                <option value="vendor">vendor</option>
                                                <option value="admin">admin</option>
                                            </select>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <button
                                                type="button"
                                                disabled={isBusy || isSelf}
                                                onClick={() => handleToggleBlock(u)}
                                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${blocked
                                                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                                        : "bg-rose-600 text-white hover:bg-rose-700"
                                                    }`}
                                            >
                                                {blocked ? "Unblock" : "Block"}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default function AdminUsersClient() {
    return (
        <DashboardShell requiredRole="admin">
            <AdminUsersContent />
        </DashboardShell>
    );
}