"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ChefHat,
    Clock,
    Flame,
    LayoutDashboard,
    ShieldCheck,
    Sparkles,
    Star,
    Store,
    Truck,
    UtensilsCrossed,
} from "lucide-react";
import { getAuthUser } from "@/lib/auth";

const HERO_IMAGE =
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1600&q=80";

const FALLBACK_PIZZA_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
            <rect width="800" height="600" fill="#451a03"/>
            <circle cx="400" cy="300" r="175" fill="#f59e0b" fill-opacity="0.3"/>
            <text x="400" y="295" text-anchor="middle" fill="#fff7ed" font-size="48" font-family="Arial, sans-serif" font-weight="700">PizzaHub</text>
            <text x="400" y="345" text-anchor="middle" fill="#fde68a" font-size="24" font-family="Arial, sans-serif">Wood-Fired Pizza</text>
        </svg>`
    );

const SECTION_HEADING_CLASS =
    "mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-white";
const PRIMARY_BTN_CLASS =
    "group inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-orange-700 hover:shadow-md hover:shadow-orange-600/25 active:translate-y-0 active:scale-[0.98]";
const SECONDARY_BTN_CLASS =
    "group inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-orange-300 hover:bg-orange-50/70 hover:shadow-md active:translate-y-0 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-amber-500/40 dark:hover:bg-zinc-800";
const CARD_INTERACTIVE_CLASS =
    "transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.015] hover:border-orange-300 hover:shadow-xl hover:shadow-orange-950/5 active:translate-y-0 active:scale-[0.99] dark:hover:border-amber-500/40 dark:hover:shadow-black/30";

function getDashboardRoute(role) {
    const normalized = String(role || "customer").toLowerCase();
    if (normalized === "admin") return "/dashboard/admin";
    if (normalized === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

function getSecondaryAction(role) {
    const normalized = String(role || "customer").toLowerCase();
    if (normalized === "admin") {
        return { label: "Admin Panel", href: "/dashboard/admin", icon: ShieldCheck };
    }
    if (normalized === "vendor") {
        return { label: "Manage Kitchen", href: "/dashboard/vendor", icon: Store };
    }
    return { label: "My Orders", href: "/dashboard/customer", icon: LayoutDashboard };
}

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images[0]) return item.images[0];
    return item?.image || item?.imageUrl || item?.thumbnail || FALLBACK_PIZZA_IMG;
}

export default function HomePage() {
    const [user, setUser] = useState(null);
    const [popularItems, setPopularItems] = useState([]);
    const [loadingMenu, setLoadingMenu] = useState(true);
    const [currentYear, setCurrentYear] = useState("");

    useEffect(() => {
        setCurrentYear(String(new Date().getFullYear()));
    }, []);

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
                const res = await fetch(`${apiBase}/api/menu`, { cache: "no-store" });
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
                if (active) setPopularItems(items.slice(0, 3));
            } catch {
                // Keep page usable if API is offline
            } finally {
                if (active) setLoadingMenu(false);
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
        <div className="min-h-screen bg-[#fffaf5] text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
            <main>
                {/* Hero Banner with Overlay */}
                <section className="group/hero relative overflow-hidden border-b border-orange-200/60 bg-zinc-950 text-white dark:border-zinc-800">
                    <img
                        src={HERO_IMAGE}
                        alt="Fresh wood-fired pizza"
                        className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-700 ease-out group-hover/hero:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-rose-950/75 to-amber-950/60" />

                    <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
                        <div className="space-y-5 lg:col-span-7">
                            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-black/40 px-3.5 py-1 text-xs font-semibold text-amber-200 transition-transform duration-200 hover:scale-[1.03]">
                                <Flame className="h-3.5 w-3.5 text-amber-400" />
                                <span>Wood-Fired Flavor &amp; Local Kitchens</span>
                            </div>

                            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                                Order Fresh Pizzas or Grow Your{" "}
                                <span className="text-amber-400">Pizza Kitchen</span> on PizzaHub
                            </h1>

                            <p className="max-w-2xl text-base leading-relaxed text-stone-200 sm:text-lg">
                                Discover approved pizzas from trusted local vendors, place orders
                                with scheduled delivery dates, or manage your kitchen menu.
                            </p>

                            {user && (
                                <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-xs font-medium text-amber-100">
                                    <ChefHat className="h-4 w-4 text-amber-300" />
                                    <span>
                                        Signed in as{" "}
                                        <strong>{user.name || user.email}</strong> (
                                        {String(user.role || "customer").toUpperCase()})
                                    </span>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Link href="/menu" className={PRIMARY_BTN_CLASS}>
                                    <span>Explore Menu</span>
                                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                                </Link>

                                {user && secondaryAction ? (
                                    <Link href={secondaryAction.href} className={SECONDARY_BTN_CLASS}>
                                        <SecondaryIcon className="h-4 w-4 text-orange-600 transition-transform duration-200 group-hover:scale-110 dark:text-amber-400" />
                                        <span>{secondaryAction.label}</span>
                                    </Link>
                                ) : (
                                    <Link href="/register" className={SECONDARY_BTN_CLASS}>
                                        <span>Create Account</span>
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="h-full rounded-2xl border border-white/15 bg-zinc-950/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/35 hover:shadow-xl hover:shadow-black/40">
                                <p className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                                    Why PizzaHub
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-white">
                                    Built for Customers, Vendors &amp; Admins
                                </h2>
                                <ul className="mt-4 space-y-3.5 text-sm text-stone-200">
                                    <li className="flex items-start gap-3">
                                        <UtensilsCrossed className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                                        <span>
                                            Verified menus, scheduled delivery dates, and live order
                                            tracking.
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Store className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                                        <span>
                                            Free plan up to 5 items or Premium for unlimited listings.
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                                        <span>
                                            Admin approval keeps every public listing safe and
                                            accurate.
                                        </span>
                                    </li>
                                </ul>
                                {user && (
                                    <div className="mt-5 border-t border-white/10 pt-4">
                                        <Link
                                            href={getDashboardRoute(user.role)}
                                            className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 transition hover:underline"
                                        >
                                            <span>Go to your workspace</span>
                                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats */}
                <section className="border-b border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
                        <div className={`rounded-xl border border-orange-100 bg-[#fffaf5] p-4 dark:border-zinc-800 dark:bg-zinc-950 ${CARD_INTERACTIVE_CLASS}`}>
                            <p className="text-2xl font-extrabold text-orange-600 dark:text-amber-400">
                                25 min
                            </p>
                            <p className="mt-1 text-xs font-medium text-stone-600 dark:text-zinc-400">
                                Avg. Hot Delivery
                            </p>
                        </div>
                        <div className={`rounded-xl border border-orange-100 bg-[#fffaf5] p-4 dark:border-zinc-800 dark:bg-zinc-950 ${CARD_INTERACTIVE_CLASS}`}>
                            <p className="text-2xl font-extrabold text-orange-600 dark:text-amber-400">
                                100%
                            </p>
                            <p className="mt-1 text-xs font-medium text-stone-600 dark:text-zinc-400">
                                Reviewed Kitchens
                            </p>
                        </div>
                        <div className={`rounded-xl border border-orange-100 bg-[#fffaf5] p-4 dark:border-zinc-800 dark:bg-zinc-950 ${CARD_INTERACTIVE_CLASS}`}>
                            <p className="text-2xl font-extrabold text-orange-600 dark:text-amber-400">
                                4.9★
                            </p>
                            <p className="mt-1 text-xs font-medium text-stone-600 dark:text-zinc-400">
                                Customer Rating
                            </p>
                        </div>
                        <div className={`rounded-xl border border-orange-100 bg-[#fffaf5] p-4 dark:border-zinc-800 dark:bg-zinc-950 ${CARD_INTERACTIVE_CLASS}`}>
                            <p className="text-2xl font-extrabold text-orange-600 dark:text-amber-400">
                                2 Plans
                            </p>
                            <p className="mt-1 text-xs font-medium text-stone-600 dark:text-zinc-400">
                                Free &amp; Premium
                            </p>
                        </div>
                    </div>
                </section>

                {/* Popular on the Menu */}
                <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                    <div className="mb-7 flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                                Featured Selection
                            </p>
                            <h2 className={SECTION_HEADING_CLASS}>Popular on the Menu</h2>
                        </div>
                        <Link
                            href="/menu"
                            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 transition hover:underline dark:text-amber-400"
                        >
                            <span>View Full Menu</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                    </div>

                    {loadingMenu ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {[1, 2, 3].map((n) => (
                                <div
                                    key={n}
                                    className="h-80 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                                />
                            ))}
                        </div>
                    ) : popularItems.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {popularItems.map((item, index) => (
                                <Link
                                    key={item._id || item.id || index}
                                    href={`/menu/${item._id || item.id || ""}`}
                                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white ${CARD_INTERACTIVE_CLASS} dark:border-zinc-800 dark:bg-zinc-900`}
                                >
                                    <div className="h-48 w-full shrink-0 overflow-hidden bg-zinc-900">
                                        <img
                                            src={getItemImage(item)}
                                            alt={item.itemName || item.name || "Pizza"}
                                            onError={(e) => {
                                                e.currentTarget.src = FALLBACK_PIZZA_IMG;
                                            }}
                                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                                        />
                                    </div>
                                    <div className="flex flex-1 flex-col justify-between p-5">
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="line-clamp-1 text-lg font-bold transition-colors group-hover:text-orange-600 dark:group-hover:text-amber-400">
                                                    {item.itemName || item.name || "Signature Pizza"}
                                                </h3>
                                                {typeof item.price !== "undefined" && (
                                                    <span className="shrink-0 rounded-lg bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-700 transition-transform duration-200 group-hover:scale-105 dark:bg-amber-500/15 dark:text-amber-300">
                                                        ${Number(item.price).toFixed(2)}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                                                {item.description || "Freshly baked artisan pizza."}
                                            </p>
                                        </div>
                                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 dark:text-amber-400">
                                            <span>View Details</span>
                                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                            <p className="text-sm text-stone-600 dark:text-zinc-300">
                                Menu items will appear here once approved and published.
                            </p>
                            <Link href="/menu" className={`${PRIMARY_BTN_CLASS} mt-4`}>
                                <span>Browse Menu</span>
                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </Link>
                        </div>
                    )}
                </section>

                {/* How It Works */}
                <section className="border-y border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
                    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                        <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                            Simple Process
                        </p>
                        <h2 className={SECTION_HEADING_CLASS}>How PizzaHub Works</h2>

                        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                            <div className={`group flex h-full flex-col rounded-2xl border border-orange-100 bg-[#fffaf5] p-6 dark:border-zinc-800 dark:bg-zinc-900 ${CARD_INTERACTIVE_CLASS}`}>
                                <Sparkles className="h-6 w-6 text-orange-600 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6 dark:text-amber-400" />
                                <h3 className="mt-4 text-lg font-bold">1. Pick Your Crust</h3>
                                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                                    Explore verified pizzas from local kitchens and compare prices.
                                </p>
                            </div>
                            <div className={`group flex h-full flex-col rounded-2xl border border-orange-100 bg-[#fffaf5] p-6 dark:border-zinc-800 dark:bg-zinc-900 ${CARD_INTERACTIVE_CLASS}`}>
                                <Clock className="h-6 w-6 text-orange-600 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6 dark:text-amber-400" />
                                <h3 className="mt-4 text-lg font-bold">2. Schedule Delivery</h3>
                                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                                    Choose instant dispatch or a scheduled delivery window.
                                </p>
                            </div>
                            <div className={`group flex h-full flex-col rounded-2xl border border-orange-100 bg-[#fffaf5] p-6 dark:border-zinc-800 dark:bg-zinc-900 ${CARD_INTERACTIVE_CLASS}`}>
                                <Truck className="h-6 w-6 text-orange-600 transition-transform duration-200 group-hover:scale-110 group-hover:translate-x-0.5 dark:text-amber-400" />
                                <h3 className="mt-4 text-lg font-bold">3. Track &amp; Enjoy</h3>
                                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                                    Follow order status updates and manage pending requests easily.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Reviews & Vendor CTA */}
                <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
                    <div className="mb-7">
                        <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                            Community &amp; Kitchens
                        </p>
                        <h2 className={SECTION_HEADING_CLASS}>Trusted by Diners &amp; Vendors</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                            <div className={`flex h-full flex-col justify-between rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 ${CARD_INTERACTIVE_CLASS}`}>
                                <div>
                                    <div className="flex gap-1 text-amber-400">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className="h-4 w-4 fill-current" />
                                        ))}
                                    </div>
                                    <p className="mt-3 text-sm leading-relaxed text-stone-700 dark:text-zinc-300">
                                        “Crust arrived crisp and steaming on a scheduled Friday
                                        dinner order.”
                                    </p>
                                </div>
                                <p className="mt-4 text-xs font-semibold text-stone-500 dark:text-zinc-400">
                                    Nadia R. — Customer
                                </p>
                            </div>

                            <div className={`flex h-full flex-col justify-between rounded-2xl border border-orange-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 ${CARD_INTERACTIVE_CLASS}`}>
                                <div>
                                    <div className="flex gap-1 text-amber-400">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className="h-4 w-4 fill-current" />
                                        ))}
                                    </div>
                                    <p className="mt-3 text-sm leading-relaxed text-stone-700 dark:text-zinc-300">
                                        “Managing menu approvals and daily orders in one dashboard
                                        saved our kitchen hours.”
                                    </p>
                                </div>
                                <p className="mt-4 text-xs font-semibold text-stone-500 dark:text-zinc-400">
                                    Tariq H. — Vendor Partner
                                </p>
                            </div>
                        </div>

                        <div className="group flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-rose-600 via-orange-600 to-amber-500 p-7 text-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-xl hover:shadow-orange-600/25 lg:col-span-5">
                            <div>
                                <p className="text-xs font-bold tracking-wider text-amber-100 uppercase">
                                    For Pizza Kitchens
                                </p>
                                <h3 className="mt-2 text-2xl font-extrabold">
                                    Ready to list your pizzas?
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-orange-50">
                                    Start with the Free plan or upgrade to Premium for unlimited
                                    items and priority fulfillment.
                                </p>
                            </div>
                            <div className="mt-6">
                                <Link href="/register" className={SECONDARY_BTN_CLASS}>
                                    <span>Join as Vendor</span>
                                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-stone-200 bg-zinc-950 text-stone-300 dark:border-zinc-800">
                <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2 text-xl font-extrabold text-white">
                            <Flame className="h-5 w-5 text-amber-400" />
                            <span>PizzaHub</span>
                        </div>
                        <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-400">
                            Fresh artisan pizzas, scheduled delivery windows, and multi-role
                            kitchen management.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/40 hover:text-white">
                            <svg
                                viewBox="0 0 24 24"
                                className="h-3.5 w-3.5 fill-current"
                                aria-hidden="true"
                            >
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                            <span>Follow @pizzahub</span>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                            Explore
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>
                                <Link href="/menu" className="transition hover:translate-x-0.5 hover:text-amber-300">
                                    Full Menu
                                </Link>
                            </li>
                            <li>
                                <Link href="/register" className="transition hover:translate-x-0.5 hover:text-amber-300">
                                    Create Account
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/customer" className="transition hover:translate-x-0.5 hover:text-amber-300">
                                    Customer Dashboard
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                            Kitchens
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>
                                <Link href="/dashboard/vendor" className="transition hover:translate-x-0.5 hover:text-amber-300">
                                    Vendor Workspace
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/admin" className="transition hover:translate-x-0.5 hover:text-amber-300">
                                    Admin Review
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-zinc-800 px-4 py-4 text-center text-xs text-stone-500">
                    © {currentYear || "2026"} PizzaHub. All rights reserved.
                </div>
            </footer>
        </div>
    );
}