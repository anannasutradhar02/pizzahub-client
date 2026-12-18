"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Pizza,
    LayoutDashboard,
    LogIn,
    LogOut,
    UserPlus,
    UtensilsCrossed,
} from "lucide-react";
import { clearAuthSession, getAuthUser } from "@/lib/auth";

function getDashboardHref(role) {
    const r = String(role || "customer").toLowerCase();
    if (r === "admin") return "/dashboard/admin";
    if (r === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

function getUserAvatarUrl(user) {
    if (!user || typeof user !== "object") return "";
    return (
        user.image ||
        user.picture ||
        user.photoURL ||
        user.avatar ||
        user.photo ||
        ""
    );
}

function getUserDisplayName(user) {
    if (!user || typeof user !== "object") return "User";
    if (user.name && String(user.name).trim()) return String(user.name).trim();
    if (user.email) return String(user.email).split("@")[0];
    return "User";
}

function getUserInitials(name) {
    const parts = String(name || "U")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function saveSessionFromPayload(data) {
    if (!data?.user || typeof window === "undefined") return;
    if (data.token) {
        window.localStorage.setItem("pizzahub_token", data.token);
        window.localStorage.setItem("token", data.token);
    }
    window.localStorage.setItem("pizzahub_user", JSON.stringify(data.user));
    window.localStorage.setItem("user", JSON.stringify(data.user));
    window.sessionStorage.removeItem("pizzahub_logged_out");
    window.dispatchEvent(new Event("pizzahub-auth-updated"));
}

function NavbarContent() {
    const pathname = usePathname();
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [imgError, setImgError] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        let active = true;
        const localUser = getAuthUser();
        setUser(localUser);
        setImgError(false);

        const explicitlyLoggedOut =
            typeof window !== "undefined" &&
            window.sessionStorage.getItem("pizzahub_logged_out") === "1";

        async function syncBetterAuthSession() {
            if (explicitlyLoggedOut) return;
            try {
                const apiBase =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const res = await fetch(`${apiBase}/api/auth/session-token`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                });

                if (!res.ok || !active) return;
                const data = await res.json().catch(() => null);
                if (data?.ok && data?.user && active) {
                    saveSessionFromPayload(data);
                    setUser(data.user);
                    setImgError(false);
                }
            } catch {
                // Ignore when there is no active session
            }
        }

        syncBetterAuthSession();

        function handleAuthUpdate() {
            if (active) {
                setUser(getAuthUser());
                setImgError(false);
            }
        }

        window.addEventListener("pizzahub-auth-updated", handleAuthUpdate);
        window.addEventListener("storage", handleAuthUpdate);

        return () => {
            active = false;
            window.removeEventListener("pizzahub-auth-updated", handleAuthUpdate);
            window.removeEventListener("storage", handleAuthUpdate);
        };
    }, [pathname]);

    async function handleLogout() {
        if (loggingOut) return;
        setLoggingOut(true);

        clearAuthSession();
        if (typeof window !== "undefined") {
            window.localStorage.removeItem("pizzahub_token");
            window.localStorage.removeItem("token");
            window.localStorage.removeItem("pizzahub_user");
            window.localStorage.removeItem("user");
            window.sessionStorage.removeItem("pizzahub_token");
            window.sessionStorage.removeItem("pizzahub_user");
            window.sessionStorage.setItem("pizzahub_logged_out", "1");
            window.dispatchEvent(new Event("pizzahub-auth-updated"));
        }
        setUser(null);

        try {
            const apiBase =
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
            await fetch(`${apiBase}/api/auth/sign-out`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            }).catch(() => null);
        } finally {
            setLoggingOut(false);
            router.push("/login");
            router.refresh();
        }
    }

    const dashboardHref = getDashboardHref(user?.role);
    const avatarUrl = getUserAvatarUrl(user);
    const displayName = getUserDisplayName(user);
    const initials = getUserInitials(displayName);
    const roleLabel = String(user?.role || "customer").toLowerCase();

    return (
        <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                <Link
                    href="/"
                    className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-stone-900"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
                        <Pizza className="h-5 w-5" />
                    </span>
                    <span>
                        Pizza<span className="text-orange-600">Hub</span>
                    </span>
                </Link>

                <nav className="flex items-center gap-2 sm:gap-3">
                    <Link
                        href="/menu"
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${pathname?.startsWith("/menu")
                                ? "bg-orange-50 text-orange-700"
                                : "text-stone-700 hover:bg-stone-100"
                            }`}
                    >
                        <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                        <span>Menu</span>
                    </Link>

                    {user ? (
                        <>
                            <Link
                                href={dashboardHref}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${pathname?.startsWith("/dashboard")
                                        ? "bg-orange-600 text-white"
                                        : "border border-orange-200 bg-orange-50/70 text-orange-700 hover:bg-orange-100"
                                    }`}
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                <span className="hidden md:inline">Dashboard</span>
                            </Link>

                            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5">
                                {avatarUrl && !imgError ? (
                                    <img
                                        src={avatarUrl}
                                        alt={displayName}
                                        referrerPolicy="no-referrer"
                                        onError={() => setImgError(true)}
                                        className="h-7 w-7 rounded-full object-cover ring-1 ring-orange-200"
                                    />
                                ) : (
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-600 text-xs font-bold text-white">
                                        {initials}
                                    </span>
                                )}
                                <div className="hidden leading-tight sm:block">
                                    <p className="max-w-[130px] truncate text-xs font-bold text-stone-900">
                                        {displayName}
                                    </p>
                                    <p className="text-[10px] font-medium capitalize text-stone-500">
                                        {roleLabel}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={loggingOut}
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-60"
                            >
                                <LogOut className="h-4 w-4" />
                                <span className="hidden sm:inline">
                                    {loggingOut ? "Logging out..." : "Logout"}
                                </span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
                            >
                                <LogIn className="h-4 w-4 text-orange-600" />
                                <span>Login</span>
                            </Link>

                            <Link
                                href="/register"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
                            >
                                <UserPlus className="h-4 w-4" />
                                <span>Register</span>
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default function Navbar() {
    return (
        <Suspense
            fallback={<header className="h-16 border-b border-orange-100 bg-white" />}
        >
            <NavbarContent />
        </Suspense>
    );
}