"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ChevronDown,
    Flame,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    Settings,
    Sun,
    User,
    X,
} from "lucide-react";
import { clearAuthSession, getAuthUser, setAuthSession } from "@/lib/auth";

function getApiBase() {
    const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    return String(raw).trim().replace(/\/+$/, "");
}

function getDashboardHref(role) {
    const normalized = String(role || "customer").toLowerCase();
    if (normalized === "admin") return "/dashboard/admin";
    if (normalized === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

function getRoleLinks(role) {
    const normalized = String(role || "customer").toLowerCase();
    if (normalized === "admin") {
        return [
            { href: "/dashboard/admin", label: "Overview" },
            { href: "/dashboard/admin/users", label: "Manage Users" },
            { href: "/dashboard/admin/menu", label: "Manage Menu Items" },
            { href: "/dashboard/admin/transactions", label: "Transactions" },
        ];
    }
    if (normalized === "vendor") {
        return [
            { href: "/dashboard/vendor", label: "Overview" },
            { href: "/dashboard/vendor/menu", label: "My Menu Items" },
            { href: "/dashboard/vendor/add", label: "Add Menu Item" },
            { href: "/dashboard/vendor/orders", label: "Customer Orders" },
            { href: "/dashboard/vendor/subscription", label: "Subscription" },
        ];
    }
    return [
        { href: "/dashboard/customer", label: "Overview" },
        { href: "/dashboard/customer/orders", label: "My Orders" },
    ];
}

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const dropdownRef = useRef(null);

    const [user, setUser] = useState(null);
    const [isDark, setIsDark] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;

        function syncAll() {
            const nextUser = getAuthUser();
            setUser(nextUser);
            setAvatarFailed(false);
            const darkNow =
                document.documentElement.classList.contains("dark") ||
                localStorage.getItem("pizzahub-theme") === "dark";
            setIsDark(darkNow);
        }

        async function syncBetterAuthSession() {
            if (window.sessionStorage.getItem("pizzahub_logged_out") === "1") {
                return;
            }
            try {
                const apiBase = getApiBase();
                const res = await fetch(`${apiBase}/api/auth/get-session`, {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                });
                if (!res.ok) return;

                const data = await res.json().catch(() => null);
                const sessionUser = data?.user || data?.session?.user || null;
                const sessionToken =
                    data?.session?.token || data?.token || "";

                if (!sessionUser || cancelled) return;

                const urlParams = new URLSearchParams(window.location.search);
                const pendingRole =
                    urlParams.get("role") ||
                    window.sessionStorage.getItem("pizzahub_pending_role") ||
                    "";

                const mergedUser = {
                    ...sessionUser,
                    role:
                        sessionUser.role ||
                        (pendingRole === "vendor" || pendingRole === "customer"
                            ? pendingRole
                            : "customer"),
                };

                window.sessionStorage.removeItem("pizzahub_pending_role");
                setAuthSession({
                    user: mergedUser,
                    ...(sessionToken ? { token: sessionToken } : {}),
                });
            } catch {
                // Ignore cross-domain/network session sync errors
            }
        }

        syncAll();
        syncBetterAuthSession();

        window.addEventListener("pizzahub-auth-updated", syncAll);
        window.addEventListener("pizzahub-theme-change", syncAll);
        window.addEventListener("storage", syncAll);

        return () => {
            cancelled = true;
            window.removeEventListener("pizzahub-auth-updated", syncAll);
            window.removeEventListener("pizzahub-theme-change", syncAll);
            window.removeEventListener("storage", syncAll);
        };
    }, [pathname]);

    useEffect(() => {
        setProfileOpen(false);
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        }
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                setProfileOpen(false);
                setMobileOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    function handleToggleTheme() {
        const nextDark = !isDark;
        const root = document.documentElement;
        root.classList.toggle("dark", nextDark);
        root.setAttribute("data-theme", nextDark ? "dark" : "light");
        root.style.colorScheme = nextDark ? "dark" : "light";
        try {
            localStorage.setItem("pizzahub-theme", nextDark ? "dark" : "light");
        } catch { }
        window.dispatchEvent(
            new CustomEvent("pizzahub-theme-change", {
                detail: { theme: nextDark ? "dark" : "light" },
            })
        );
        setIsDark(nextDark);
    }

    async function handleLogout() {
        try {
            const apiBase = getApiBase();
            await fetch(`${apiBase}/api/auth/sign-out`, {
                method: "POST",
                credentials: "include",
            }).catch(() => null);
        } catch { }

        clearAuthSession();
        window.dispatchEvent(new Event("pizzahub-auth-updated"));
        setUser(null);
        setProfileOpen(false);
        setMobileOpen(false);
        router.push("/login");
        router.refresh();
    }

    const baseLinks = [
        { href: "/", label: "Home" },
        { href: "/menu", label: "Browse Menu" },
    ];

    const roleLinks = user ? getRoleLinks(user.role) : [];
    const displayName = user?.name || user?.email || "User";
    const rawAvatar = user?.avatar || user?.profileImage || user?.image || "";
    const avatarUrl = !avatarFailed ? rawAvatar : "";

    const navItems = user
        ? [...baseLinks, ...roleLinks.slice(0, 2)]
        : baseLinks;

    return (
        <header className="sticky top-0 z-40 border-b border-orange-200/80 bg-[#fffaf5]/85 backdrop-blur-md transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-950/85">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                <Link
                    href="/"
                    className="group flex items-center gap-2 text-xl font-extrabold tracking-tight text-stone-900 transition-colors dark:text-white"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-105 group-hover:bg-orange-600 group-hover:text-white dark:bg-amber-400/15 dark:text-amber-400 dark:group-hover:bg-amber-400 dark:group-hover:text-zinc-950">
                        <Flame className="h-5 w-5" />
                    </span>
                    <span className="transition-colors group-hover:text-orange-600 dark:group-hover:text-amber-400">
                        PizzaHub
                    </span>
                </Link>

                <nav className="hidden items-center gap-6 md:flex">
                    {navItems.map((item) => {
                        const active = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`group relative py-1 text-sm font-semibold transition-colors duration-200 ${active
                                        ? "text-orange-600 dark:text-amber-400"
                                        : "text-stone-700 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-amber-300"
                                    }`}
                            >
                                <span>{item.label}</span>
                                <span
                                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-orange-600 transition-all duration-300 dark:bg-amber-400 ${active
                                            ? "w-full opacity-100"
                                            : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                        }`}
                                />
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-2.5 md:flex">
                    <button
                        type="button"
                        onClick={handleToggleTheme}
                        aria-label="Toggle color theme"
                        className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:border-orange-300 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-amber-400/50 dark:hover:bg-zinc-800"
                    >
                        {isDark ? (
                            <>
                                <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
                                <span>Light</span>
                            </>
                        ) : (
                            <>
                                <Moon className="h-4 w-4 text-orange-600 transition-transform duration-300 hover:-rotate-12" />
                                <span>Dark</span>
                            </>
                        )}
                    </button>

                    {user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                aria-expanded={profileOpen}
                                onClick={() => setProfileOpen((v) => !v)}
                                className="btn-press inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:border-orange-300 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                            >
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt={displayName}
                                        onError={() => setAvatarFailed(true)}
                                        className="h-6 w-6 rounded-full object-cover ring-1 ring-orange-200 dark:ring-zinc-700"
                                    />
                                ) : (
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-600 text-white">
                                        <User className="h-3.5 w-3.5" />
                                    </span>
                                )}
                                <span className="max-w-28 truncate">{displayName}</span>
                                <ChevronDown
                                    className={`h-3.5 w-3.5 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {profileOpen && (
                                <div className="animate-fade-in-up absolute right-0 mt-2 w-56 rounded-2xl border border-orange-100 bg-white p-2 shadow-xl shadow-stone-900/10 dark:border-zinc-800 dark:bg-zinc-900">
                                    <div className="border-b border-stone-100 px-3 py-2 dark:border-zinc-800">
                                        <p className="truncate text-xs font-bold text-stone-900 dark:text-white">
                                            {displayName}
                                        </p>
                                        <p className="text-[11px] font-medium text-orange-600 uppercase dark:text-amber-400">
                                            {user.role || "customer"}
                                        </p>
                                    </div>

                                    <Link
                                        href={getDashboardHref(user.role)}
                                        onClick={() => setProfileOpen(false)}
                                        className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-stone-700 transition hover:translate-x-0.5 hover:bg-orange-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                    >
                                        <LayoutDashboard className="h-4 w-4 text-orange-600 dark:text-amber-400" />
                                        <span>Dashboard</span>
                                    </Link>

                                    <Link
                                        href="/profile"
                                        onClick={() => setProfileOpen(false)}
                                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-stone-700 transition hover:translate-x-0.5 hover:bg-orange-50 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                    >
                                        <Settings className="h-4 w-4 text-orange-600 dark:text-amber-400" />
                                        <span>Profile Settings</span>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:translate-x-0.5 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-zinc-800"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="btn-press rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:border-orange-300 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/register"
                                className="btn-press rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-orange-700 hover:shadow-md hover:shadow-orange-600/25"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMobileOpen((v) => !v)}
                    aria-label="Toggle menu"
                    className="btn-press inline-flex items-center justify-center rounded-xl border border-stone-300 p-2 text-stone-800 hover:bg-orange-50 md:hidden dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {mobileOpen && (
                <div className="animate-fade-in-up border-t border-orange-100 bg-[#fffaf5]/95 px-4 py-4 backdrop-blur-md md:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
                    <div className="flex flex-col gap-3">
                        {baseLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg px-2 py-1 text-sm font-semibold text-stone-800 transition hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-200 dark:hover:bg-zinc-900 dark:hover:text-amber-400"
                            >
                                {item.label}
                            </Link>
                        ))}

                        {user &&
                            roleLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="rounded-lg px-2 py-1 text-sm font-semibold text-stone-700 transition hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-amber-400"
                                >
                                    {item.label}
                                </Link>
                            ))}

                        {user && (
                            <Link
                                href="/profile"
                                onClick={() => setMobileOpen(false)}
                                className="rounded-lg px-2 py-1 text-sm font-semibold text-stone-700 transition hover:bg-orange-50 hover:text-orange-600 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-amber-400"
                            >
                                Profile Settings
                            </Link>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={handleToggleTheme}
                                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                            >
                                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                                <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
                            </button>

                            {user ? (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="btn-press rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
                                >
                                    Logout
                                </button>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileOpen(false)}
                                        className="btn-press rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileOpen(false)}
                                        className="btn-press rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
                                    >
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}