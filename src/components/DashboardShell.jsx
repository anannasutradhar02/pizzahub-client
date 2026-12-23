"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldAlert } from "lucide-react";
import { getAuthUser, getRoleDashboardPath } from "@/lib/auth";

function readFallbackUser() {
    if (typeof window === "undefined") return null;
    try {
        const raw =
            window.localStorage.getItem("pizzahub_user") ||
            window.localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export default function DashboardShell({ children, requiredRole }) {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);

        function syncAuth() {
            const resolved = getAuthUser() || readFallbackUser();
            setUser(resolved);
        }

        syncAuth();
        window.addEventListener("pizzahub-auth-updated", syncAuth);
        window.addEventListener("storage", syncAuth);

        return () => {
            window.removeEventListener("pizzahub-auth-updated", syncAuth);
            window.removeEventListener("storage", syncAuth);
        };
    }, []);

    useEffect(() => {
        if (!mounted) return;
        if (!user) {
            router.replace("/login");
            return;
        }
        if (requiredRole) {
            const actualRole = String(user?.role || "customer").toLowerCase();
            const expectedRole = String(requiredRole).toLowerCase();
            if (actualRole !== expectedRole) {
                router.replace(getRoleDashboardPath(actualRole));
            }
        }
    }, [mounted, user, requiredRole, router]);

    if (!mounted) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="h-64 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
                <div className="rounded-2xl border border-orange-100 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <h1 className="text-xl font-bold text-stone-900 dark:text-white">
                        Authentication Required
                    </h1>
                    <p className="mt-2 text-sm text-stone-600 dark:text-zinc-300">
                        Redirecting to Sign In...
                    </p>
                    <Link
                        href="/login"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <LogIn className="h-4 w-4" />
                        <span>Go to Login</span>
                    </Link>
                </div>
            </div>
        );
    }

    if (user?.blocked || user?.isBlocked) {
        return (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
                <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm dark:border-rose-900/50 dark:bg-zinc-900">
                    <ShieldAlert className="mx-auto h-8 w-8 text-rose-600" />
                    <h1 className="mt-3 text-xl font-bold text-stone-900 dark:text-white">
                        Account Restricted
                    </h1>
                    <p className="mt-2 text-sm text-stone-600 dark:text-zinc-300">
                        Your account is currently blocked. Contact PizzaHub support for help.
                    </p>
                </div>
            </div>
        );
    }

    const actualRole = String(user?.role || "customer").toLowerCase();
    const expectedRole = requiredRole
        ? String(requiredRole).toLowerCase()
        : actualRole;

    if (requiredRole && actualRole !== expectedRole) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="h-48 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            </div>
        );
    }

    return <div className="w-full">{children}</div>;
}