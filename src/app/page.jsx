"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ChefHat,
    Flame,
    LayoutDashboard,
    ShieldCheck,
    Store,
    UtensilsCrossed,
} from "lucide-react";
import { getAuthUser } from "@/lib/auth";

function getDashboardRoute(role) {
    const normalized = String(role || "customer").toLowerCase();
    if (normalized === "admin") return "/dashboard/admin";
    if (normalized === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

function getSecondaryAction(role) {
    const normalized = String(role || "customer").toLowerCase();
    if (normalized === "admin") {
        return {
            label: "Admin Panel",
            href: "/dashboard/admin",
            icon: ShieldCheck,
        };
    }
    if (normalized === "vendor") {
        return {
            label: "Manage Kitchen",
            href: "/dashboard/vendor",
            icon: Store,
        };
    }
    return {
        label: "My Orders",
        href: "/dashboard/customer",
        icon: LayoutDashboard,
    };
}

export default function HomePage() {
    const [user, setUser] = useState(null);
    const [popularItems, setPopularItems] = useState([]);
    const [loadingMenu, setLoadingMenu] = useState(true);

    useEffect(() => {
        function syncUser() {
            setUser(getAuthUser());
        }

        syncUser();
        window.addEventListener("pizzahub-auth-updated", syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("pizzahub-auth-updated", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    useEffect(() => {
        let active = true;

        async function loadPopularMenu() {
            try {
                const apiBase =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const res = await fetch(`${apiBase}/api/menu`, {
                    cache: "no-store",
                });

                if (!res.ok || !active) {
                    setLoadingMenu(false);
                    return;
                }

                const data = await res.json();
                const items = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.items)
                        ? data.items
                        : Array.isArray(data?.menu)
                            ? data.menu
                            : [];

                if (active) {
                    setPopularItems(items.slice(0, 3));
                }
            } catch {
                // Keep page usable even if menu endpoint is empty or offline
            } finally {
                if (active) {
                    setLoadingMenu(false);
                }
            }
        }

        loadPopularMenu();
        return () => {
            active = false;
        };
    }, []);

    const secondaryAction = user ? getSecondaryAction(user.role) : null;
    const SecondaryIcon = secondaryAction?.icon || LayoutDashboard;

    return (
        <main className="min-h-screen bg-stone-50 text-stone-900">
            {/* Hero Section */}
            <section className="border-b border-orange-100 bg-gradient-to-b from-orange-50/70 via-white to-stone-50">
                <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
                    <div className="space-y-5 lg:col-span-7">
                        <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-semibold text-orange-700">
                            <Flame className="h-3.5 w-3.5 text-orange-600" />
                            <span>Wood-Fired Flavor &amp; Local Kitchens</span>
                        </div>

                        <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
                            Order Fresh Pizzas or Grow Your{" "}
                            <span className="text-orange-600">Pizza Kitchen</span> on PizzaHub
                        </h1>

                        <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
                            Discover approved pizzas from trusted local vendors, place orders
                            with scheduled delivery dates, or manage your own pizza menu with
                            free and premium vendor plans.
                        </p>

                        {user && (
                            <div className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 shadow-xs">
                                <ChefHat className="h-4 w-4 text-orange-600" />
                                <span>
                                    Signed in as{" "}
                                    <strong className="font-semibold text-stone-900">
                                        {user.name || user.email}
                                    </strong>{" "}
                                    ({String(user.role || "customer").toUpperCase()})
                                </span>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href="/menu"
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
                            >
                                <span>Explore Menu</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>

                            {user && secondaryAction ? (
                                <Link
                                    href={secondaryAction.href}
                                    className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
                                >
                                    <SecondaryIcon className="h-4 w-4 text-orange-600" />
                                    <span>{secondaryAction.label}</span>
                                </Link>
                            ) : (
                                <Link
                                    href="/register"
                                    className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100"
                                >
                                    <span>Create Account</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Right Feature Card */}
                    <div className="lg:col-span-5">
                        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                            <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
                                Why PizzaHub
                            </p>
                            <h2 className="mt-1 text-xl font-bold text-stone-900">
                                Built for Customers, Vendors &amp; Admins
                            </h2>

                            <ul className="mt-5 space-y-4 text-sm text-stone-600">
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                                        <UtensilsCrossed className="h-3.5 w-3.5" />
                                    </span>
                                    <span>
                                        Browse verified menu items, schedule delivery dates, and
                                        track or cancel pending orders.
                                    </span>
                                </li>

                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                                        <Store className="h-3.5 w-3.5" />
                                    </span>
                                    <span>
                                        Start free with up to 5 menu items or upgrade to Premium
                                        for unlimited listings and order fulfillment.
                                    </span>
                                </li>

                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                    </span>
                                    <span>
                                        Admin review ensures every public menu item is approved and
                                        user roles stay properly managed.
                                    </span>
                                </li>
                            </ul>

                            {user && (
                                <div className="mt-6 border-t border-stone-100 pt-4">
                                    <Link
                                        href={getDashboardRoute(user.role)}
                                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline"
                                    >
                                        <span>Go to your workspace</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular on the Menu */}
            <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
                            Featured Selection
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-stone-900">
                            Popular on the Menu
                        </h2>
                    </div>

                    <Link
                        href="/menu"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline"
                    >
                        <span>View Full Menu</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {loadingMenu ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-white"
                            />
                        ))}
                    </div>
                ) : popularItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {popularItems.map((item, index) => (
                            <div
                                key={item._id || item.id || index}
                                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:shadow-md"
                            >
                                {item.image && (
                                    <img
                                        src={item.image}
                                        alt={item.name || "Pizza"}
                                        className="h-44 w-full object-cover"
                                    />
                                )}
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="text-lg font-bold text-stone-900">
                                            {item.name}
                                        </h3>
                                        {typeof item.price !== "undefined" && (
                                            <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-700">
                                                ${Number(item.price).toFixed(2)}
                                            </span>
                                        )}
                                    </div>
                                    {item.description && (
                                        <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                                            {item.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
                        <p className="text-sm text-stone-600">
                            Menu items will appear here once approved and published.
                        </p>
                        <Link
                            href="/menu"
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                            <span>Browse Menu</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                )}
            </section>
        </main>
    );
}