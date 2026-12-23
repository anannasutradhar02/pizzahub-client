"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import {
    getAuthUser,
    getDashboardPathByRole,
    normalizeRole,
} from "@/lib/auth";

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

export default function RoleGuard({
    allowedRoles = [],
    redirectTo = "/login",
    children,
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [status, setStatus] = useState("checking"); // checking | allowed | denied | blocked
    const [userRole, setUserRole] = useState(null);

    const allowedRolesKey = useMemo(
        () =>
            Array.isArray(allowedRoles)
                ? allowedRoles.map((r) => normalizeRole(r)).filter(Boolean).join(",")
                : "",
        [allowedRoles]
    );

    useEffect(() => {
        const normalizedAllowed = allowedRolesKey
            ? allowedRolesKey.split(",").filter(Boolean)
            : [];

        function verifyAccess() {
            setStatus("checking");
            const user = getAuthUser() || readFallbackUser();

            if (!user) {
                setUserRole(null);
                setStatus("denied");
                const currentPath = pathname || "/";
                if (currentPath !== redirectTo) {
                    const nextParam = encodeURIComponent(currentPath);
                    const target = redirectTo.includes("?")
                        ? redirectTo
                        : `${redirectTo}?next=${nextParam}`;
                    router.replace(target);
                }
                return;
            }

            if (user?.blocked || user?.isBlocked) {
                setUserRole(normalizeRole(user.role));
                setStatus("blocked");
                return;
            }

            const normalizedUserRole = normalizeRole(user.role);
            setUserRole(normalizedUserRole);

            if (normalizedAllowed.length === 0) {
                setStatus("allowed");
                return;
            }

            if (normalizedAllowed.includes(normalizedUserRole)) {
                setStatus("allowed");
                return;
            }

            setStatus("denied");
            const dashboardTarget = getDashboardPathByRole(normalizedUserRole);
            if (dashboardTarget && pathname !== dashboardTarget) {
                router.replace(dashboardTarget);
            }
        }

        verifyAccess();
        window.addEventListener("pizzahub-auth-updated", verifyAccess);
        window.addEventListener("storage", verifyAccess);

        return () => {
            window.removeEventListener("pizzahub-auth-updated", verifyAccess);
            window.removeEventListener("storage", verifyAccess);
        };
    }, [allowedRolesKey, pathname, redirectTo, router]);

    if (status === "checking") {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center px-4 py-12">
                <div className="w-full max-w-md rounded-2xl border border-orange-100 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-orange-600 border-t-transparent" />
                    <p className="mt-3 text-sm font-semibold text-stone-700 dark:text-zinc-300">
                        Verifying access permissions...
                    </p>
                </div>
            </div>
        );
    }

    if (status === "blocked") {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center px-4 py-12">
                <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center dark:border-rose-900/50 dark:bg-zinc-900">
                    <ShieldAlert className="mx-auto h-8 w-8 text-rose-600 dark:text-rose-400" />
                    <h2 className="mt-3 text-lg font-bold text-stone-900 dark:text-white">
                        Account Restricted
                    </h2>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        Your account is currently blocked. Contact PizzaHub support for help.
                    </p>
                </div>
            </div>
        );
    }

    if (status === "denied") {
        return (
            <div className="mx-auto flex min-h-[50vh] max-w-6xl items-center justify-center px-4 py-12">
                <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center dark:border-rose-900/50 dark:bg-zinc-900">
                    <ShieldAlert className="mx-auto h-8 w-8 text-rose-600 dark:text-rose-400" />
                    <h2 className="mt-3 text-lg font-bold text-stone-900 dark:text-white">
                        Access Restricted
                    </h2>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        Redirecting you to your authorized workspace
                        {userRole ? ` (${userRole})` : ""}...
                    </p>
                </div>
            </div>
        );
    }

    return children;
}