"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Search, Store } from "lucide-react";

const FALLBACK_PIZZA_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
            <rect width="800" height="600" fill="#451a03"/>
            <circle cx="400" cy="300" r="175" fill="#f59e0b" fill-opacity="0.3"/>
            <text x="400" y="295" text-anchor="middle" fill="#fff7ed" font-size="48" font-family="Arial, sans-serif" font-weight="700">PizzaHub</text>
            <text x="400" y="345" text-anchor="middle" fill="#fde68a" font-size="24" font-family="Arial, sans-serif">Artisan Pizza</text>
        </svg>`
    );

const PRIMARY_BTN_CLASS =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700";

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images[0]) return item.images[0];
    return item?.image || item?.imageUrl || item?.thumbnail || FALLBACK_PIZZA_IMG;
}

export default function MenuPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchMenu() {
            try {
                const apiBase =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const res = await fetch(`${apiBase}/api/menu`, {
                    cache: "no-store",
                });

                if (!res.ok) {
                    if (active) setError("Could not load menu items.");
                    return;
                }

                const data = await res.json();
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.items)
                        ? data.items
                        : Array.isArray(data?.menu)
                            ? data.menu
                            : [];

                if (active) {
                    setItems(list);
                    setError("");
                }
            } catch {
                if (active) {
                    setError("Menu API is currently unreachable.");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        fetchMenu();
        return () => {
            active = false;
        };
    }, []);

    const categories = useMemo(() => {
        const set = new Set(["all"]);
        for (const item of items) {
            if (item?.category) {
                set.add(String(item.category).toLowerCase());
            }
        }
        return Array.from(set);
    }, [items]);

    const filteredItems = useMemo(() => {
        const q = search.trim().toLowerCase();
        return items.filter((item) => {
            const itemCat = String(item?.category || "all").toLowerCase();
            const matchesCat = category === "all" || itemCat === category;
            const title = String(item?.itemName || item?.name || "").toLowerCase();
            const desc = String(item?.description || "").toLowerCase();
            const matchesSearch = !q || title.includes(q) || desc.includes(q);
            return matchesCat && matchesSearch;
        });
    }, [items, search, category]);

    return (
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                    <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                        Approved Kitchens
                    </p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                        Browse Menu
                    </h1>
                    <p className="mt-2 text-sm text-stone-600 dark:text-zinc-300">
                        Explore wood-fired and artisan pizzas from verified local vendors.
                    </p>
                </div>

                <div className="relative w-full md:w-72">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search pizzas..."
                        className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    />
                </div>
            </div>

            {categories.length > 1 && (
                <div className="mb-7 flex flex-wrap gap-2">
                    {categories.map((cat) => {
                        const active = category === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setCategory(cat)}
                                className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${active
                                        ? "bg-orange-600 text-white"
                                        : "border border-stone-300 bg-white text-stone-700 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                    }`}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div
                            key={n}
                            className="h-80 rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                        />
                    ))}
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <Flame className="mx-auto h-7 w-7 text-orange-600 dark:text-amber-400" />
                    <p className="mt-3 text-sm text-stone-600 dark:text-zinc-300">{error}</p>
                </div>
            ) : filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-300">
                        No matching pizzas found.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredItems.map((item, index) => {
                        const id = item?._id || item?.id || index;
                        const title = item?.itemName || item?.name || "Signature Pizza";
                        return (
                            <article
                                key={id}
                                className="flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="h-48 w-full shrink-0 overflow-hidden bg-zinc-900">
                                    <img
                                        src={getItemImage(item)}
                                        alt={title}
                                        onError={(e) => {
                                            e.currentTarget.src = FALLBACK_PIZZA_IMG;
                                        }}
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                <div className="flex flex-1 flex-col justify-between p-5">
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <h2 className="line-clamp-1 text-lg font-bold text-stone-900 dark:text-white">
                                                {title}
                                            </h2>
                                            {typeof item?.price !== "undefined" && (
                                                <span className="shrink-0 rounded-lg bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-700 dark:bg-amber-500/15 dark:text-amber-300">
                                                    ${Number(item.price).toFixed(2)}
                                                </span>
                                            )}
                                        </div>

                                        {item?.vendorName && (
                                            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-stone-500 dark:text-zinc-400">
                                                <Store className="h-3.5 w-3.5 text-orange-600 dark:text-amber-400" />
                                                <span>{item.vendorName}</span>
                                            </p>
                                        )}

                                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                                            {item?.description || "Freshly baked artisan pizza."}
                                        </p>
                                    </div>

                                    <div className="mt-5">
                                        <Link
                                            href={`/menu/${item?._id || item?.id || ""}`}
                                            className={`${PRIMARY_BTN_CLASS} w-full`}
                                        >
                                            <span>View Details &amp; Order</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}