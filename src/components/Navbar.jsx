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

function NavbarContent() {
    const pathname = usePathname();
    const router = useRouter();

    const [user, setUser] = useState(null);

    useEffect(() => {
        setUser(getAuthUser());

        function handleAuthUpdate() {
            setUser(getAuthUser());
        }

        window.addEventListener("pizzahub-auth-updated", handleAuthUpdate);
        window.addEventListener("storage", handleAuthUpdate);

        return () => {
            window.removeEventListener("pizzahub-auth-updated", handleAuthUpdate);
            window.removeEventListener("storage", handleAuthUpdate);
        };
    }, [pathname]);

    function handleLogout() {
        clearAuthSession();
        setUser(null);
        router.push("/login");
        router.refresh();
    }

    const dashboardHref = getDashboardHref(user?.role);

    return (
        <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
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
                                <span>Dashboard</span>
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
                            >
                                <LogOut className="h-4 w-4" />
                                <span className="hidden sm:inline">Logout</span>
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