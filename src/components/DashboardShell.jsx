"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    UtensilsCrossed,
    ShoppingBag,
    Store,
    PlusCircle,
    ClipboardList,
    Crown,
    ShieldCheck,
    Users,
    CheckSquare,
    Receipt,
    LogOut,
    LogIn,
} from "lucide-react";
import {
    clearAuthSession,
    getAuthUser,
    getRoleDashboardPath,
} from "@/lib/auth";

const ROLE_NAV = {
    customer: [
        { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
        { label: "My Orders", href: "/dashboard/customer/orders", icon: ShoppingBag },
        { label: "Browse Menu", href: "/menu", icon: UtensilsCrossed },
    ],
    vendor: [
        { label: "Overview", href: "/dashboard/vendor", icon: Store },
        { label: "Add Menu Item", href: "/dashboard/vendor/add-item", icon: PlusCircle },
        { label: "My Menu", href: "/dashboard/vendor/menu", icon: UtensilsCrossed },
        { label: "Orders", href: "/dashboard/vendor/orders", icon: ClipboardList },
        { label: "Billing & Plan", href: "/dashboard/vendor/billing", icon: Crown },
    ],
    admin: [
        { label: "Overview", href: "/dashboard/admin", icon: ShieldCheck },
        { label: "Users", href: "/dashboard/admin/users", icon: Users },
        { label: "Menu Review", href: "/dashboard/admin/menu", icon: CheckSquare },
        { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
    ],
};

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
    const pathname = usePathname();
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

    function handleLogout() {
        clearAuthSession();
        if (typeof window !== "undefined") {
            window.localStorage.removeItem("pizzahub_user");
            window.localStorage.removeItem("user");
            window.localStorage.removeItem("pizzahub_token");
            window.localStorage.removeItem("token");
            window.sessionStorage.setItem("pizzahub_logged_out", "1");
            window.dispatchEvent(new Event("pizzahub-auth-updated"));
        }
        setUser(null);
        router.replace("/login");
        router.refresh();
    }

    if (!mounted) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="h-64 animate-pulse rounded-2xl border border-orange-100 bg-white" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
                <div className="rounded-2xl border border-orange-100 bg-white p-8 shadow-sm">
                    <h1 className="text-xl font-bold text-stone-900">
                        Authentication Required
                    </h1>
                    <p className="mt-2 text-sm text-stone-600">
                        Please sign in to access your PizzaHub dashboard.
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

    const actualRole = String(user?.role || "customer").toLowerCase();
    const expectedRole = requiredRole
        ? String(requiredRole).toLowerCase()
        : actualRole;

    if (requiredRole && actualRole !== expectedRole) {
        const correctPath = getRoleDashboardPath(actualRole);
        return (
            <div className="mx-auto max-w-xl px-4 py-14 text-center">
                <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
                    <h1 className="text-xl font-bold text-stone-900">
                        Role Access Mismatch
                    </h1>
                    <p className="mt-2 text-sm text-stone-600">
                        You are signed in as <strong>{actualRole}</strong>, which does not
                        have access to the <strong>{expectedRole}</strong> view.
                    </p>
                    <Link
                        href={correctPath}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <span>Go to {actualRole} Dashboard</span>
                    </Link>
                </div>
            </div>
        );
    }

    const navItems = ROLE_NAV[actualRole] || ROLE_NAV.customer;

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside className="lg:col-span-3">
                    <div className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
                        <div className="border-b border-stone-100 pb-3.5">
                            <p className="text-sm font-bold text-stone-900">
                                {user?.name || "PizzaHub User"}
                            </p>
                            <p className="truncate text-xs text-stone-500">{user?.email}</p>
                            <span className="mt-2 inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-orange-700">
                                {actualRole}
                            </span>
                        </div>

                        <nav className="mt-3 space-y-1">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive
                                                ? "bg-orange-600 text-white"
                                                : "text-stone-700 hover:bg-orange-50 hover:text-orange-700"
                                            }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="mt-4 border-t border-stone-100 pt-3">
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
                            >
                                <LogOut className="h-4 w-4 text-stone-500" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </aside>

                <div className="lg:col-span-9">{children}</div>
            </div>
        </div>
    );
}