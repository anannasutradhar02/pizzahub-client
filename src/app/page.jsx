"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Flame,
    ArrowRight,
    ShoppingBag,
    Store,
    ShieldCheck,
    MapPin,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images.length > 0) {
        return item.images[0];
    }
    return item?.imageUrl || item?.image || "";
}

function isApprovedActive(item) {
    const status = String(item?.status || "approved").toLowerCase();
    return status === "approved" && item?.isActive !== false;
}

export default function HomePage() {
    const [featuredItems, setFeaturedItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadFeatured() {
            setLoading(true);
            try {
                const data = await apiFetch("/api/menu");
                const rawList = Array.isArray(data?.items)
                    ? data.items
                    : Array.isArray(data?.menuItems)
                        ? data.menuItems
                        : Array.isArray(data)
                            ? data
                            : [];

                if (active) {
                    setFeaturedItems(rawList.filter(isApprovedActive).slice(0, 3));
                }
            } catch {
                if (active) setFeaturedItems([]);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadFeatured();
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="space-y-16 pb-16">
            <section className="border-b border-orange-100 bg-gradient-to-b from-orange-50/90 to-white">
                <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:py-20">
                    <div className="max-w-2xl space-y-5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3.5 py-1 text-xs font-bold text-orange-700">
                            <Flame className="h-3.5 w-3.5" />
                            <span>Wood-Fired Flavor & Local Kitchens</span>
                        </span>

                        <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
                            Order Fresh Pizzas or Grow Your{" "}
                            <span className="text-orange-600">Pizza Kitchen</span> on PizzaHub
                        </h1>

                        <p className="text-base leading-relaxed text-stone-600">
                            Discover approved pizzas from trusted local vendors, place orders
                            with scheduled delivery, or manage your own pizza menu with free
                            and premium vendor plans.
                        </p>

                        <div className="flex flex-wrap gap-3 pt-1">
                            <Link
                                href="/menu"
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
                            >
                                <span>Explore Menu</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>

                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:border-orange-300 hover:bg-orange-50/50"
                            >
                                <span>Create Account</span>
                            </Link>
                        </div>
                    </div>

                    <div className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
                        <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                            Why PizzaHub
                        </p>
                        <h2 className="mt-1 text-xl font-bold text-stone-900">
                            Built for Customers, Vendors & Admins
                        </h2>
                        <ul className="mt-4 space-y-3.5 text-sm text-stone-600">
                            <li className="flex items-start gap-3">
                                <ShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                                <span>
                                    Browse verified menu items, schedule delivery dates, and
                                    track or cancel pending orders.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Store className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                                <span>
                                    Start free with up to 5 menu items or upgrade to Premium for
                                    unlimited listings and order fulfillment.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                                <span>
                                    Admin review ensures every public menu item is approved and
                                    user roles stay properly managed.
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                            Featured Selection
                        </span>
                        <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            Popular on the Menu
                        </h2>
                    </div>

                    <Link
                        href="/menu"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:underline"
                    >
                        <span>View Full Menu</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-72 animate-pulse rounded-2xl border border-orange-100 bg-white"
                            />
                        ))}
                    </div>
                ) : featuredItems.length === 0 ? (
                    <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
                        <p className="text-base font-semibold text-stone-800">
                            Approved pizzas will appear here as vendors publish their menus
                        </p>
                        <Link
                            href="/menu"
                            className="mt-4 inline-block rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                            Go to Menu Page
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredItems.map((item) => {
                            const id = item._id || item.id;
                            const img = getItemImage(item);

                            return (
                                <article
                                    key={id}
                                    className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm"
                                >
                                    <div>
                                        <div className="h-44 w-full overflow-hidden bg-orange-50">
                                            {img ? (
                                                <img
                                                    src={img}
                                                    alt={item.itemName || "Pizza"}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-xs text-stone-400">
                                                    No Image
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2 p-5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
                                                    {item.category || "Pizza"}
                                                </span>
                                                <span className="text-base font-extrabold text-stone-900">
                                                    ${Number(item.price ?? 0).toFixed(2)}
                                                </span>
                                            </div>

                                            <h3 className="line-clamp-1 text-lg font-bold text-stone-900">
                                                {item.itemName || "Pizza Item"}
                                            </h3>

                                            {item.location && (
                                                <p className="flex items-center gap-1 text-xs text-stone-500">
                                                    <MapPin className="h-3.5 w-3.5 text-orange-600" />
                                                    <span className="truncate">{item.location}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="border-t border-stone-100 p-4">
                                        <Link
                                            href={`/menu/${id}`}
                                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-600"
                                        >
                                            <span>Order Now</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}