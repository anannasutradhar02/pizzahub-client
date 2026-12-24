"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Search,
    MapPin,
    Store,
    UtensilsCrossed,
    ArrowRight,
    AlertCircle,
    ArrowUpDown,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const CATEGORIES = [
    "All",
    "Classic Pizzas",
    "Vegetarian Pizzas",
    "Meat Lovers",
    "Specialty / Gourmet Pizzas",
    "Sides & Appetizers",
    "Beverages & Desserts",
];

const SORT_OPTIONS = [
    { value: "featured", label: "Featured" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "newest", label: "Newest First" },
];

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images.length > 0) {
        return item.images[0];
    }
    return item?.imageUrl || item?.image || "";
}

function getItemTitle(item) {
    return item?.itemName || item?.name || "Delicious Pizza";
}

function getVendorName(item) {
    return (
        item?.businessName ||
        item?.vendorName ||
        item?.vendor?.businessName ||
        item?.vendor?.name ||
        "PizzaHub Kitchen"
    );
}

function isPubliclyAvailable(item) {
    const status = String(item?.status || "approved").toLowerCase();
    const isApproved = status === "approved";
    const isActive = item?.isActive !== false;
    return isApproved && isActive;
}

export default function MenuPage() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [sortBy, setSortBy] = useState("featured");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        let active = true;

        async function loadMenu() {
            setLoading(true);
            setError("");
            try {
                const params = new URLSearchParams();
                params.set("limit", "50");
                if (debouncedSearch) params.set("search", debouncedSearch);
                if (selectedCategory !== "All") {
                    params.set("category", selectedCategory.toLowerCase());
                }
                if (sortBy && sortBy !== "featured") {
                    params.set("sort", sortBy);
                }

                const data = await apiFetch(`/api/menu?${params.toString()}`);
                const rawList = Array.isArray(data?.items)
                    ? data.items
                    : Array.isArray(data?.menuItems)
                        ? data.menuItems
                        : Array.isArray(data)
                            ? data
                            : [];

                if (active) {
                    setItems(rawList.filter(isPubliclyAvailable));
                }
            } catch (err) {
                if (active) {
                    setError(err?.message || "Could not load menu items.");
                    setItems([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadMenu();
        return () => {
            active = false;
        };
    }, [debouncedSearch, selectedCategory, sortBy]);

    return (
        <section className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        Fresh From The Oven
                    </span>
                    <h1 className="mt-1 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-stone-900">
                        <UtensilsCrossed className="h-7 w-7 text-orange-600" />
                        <span>Explore Pizza Menu</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Browse approved pizzas, sides, and beverages from verified vendors.
                    </p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-72">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search pizza, category, or description..."
                            className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-3 pl-9 text-sm outline-none focus:border-orange-500"
                        />
                    </div>

                    <div className="relative w-full sm:w-52">
                        <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <select
                            aria-label="Sort menu items"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-3 pl-9 text-sm font-medium text-stone-700 outline-none focus:border-orange-500"
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${selectedCategory === category
                                ? "bg-orange-600 text-white shadow-sm"
                                : "border border-stone-200 bg-white text-stone-700 hover:border-orange-300"
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div
                            key={n}
                            className="h-80 animate-pulse rounded-2xl border border-orange-100 bg-white"
                        />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="rounded-2xl border border-orange-100 bg-white p-12 text-center">
                    <p className="text-base font-bold text-stone-800">
                        No matching menu items found
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                        Try clearing your search or choosing a different category.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setSearch("");
                            setDebouncedSearch("");
                            setSelectedCategory("All");
                            setSortBy("featured");
                        }}
                        className="mt-4 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item, idx) => {
                        const id = item._id || item.id || idx;
                        const img = getItemImage(item);
                        const title = getItemTitle(item);
                        const vendorLabel = getVendorName(item);

                        return (
                            <article
                                key={id}
                                className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:border-orange-300"
                            >
                                <div>
                                    <div className="h-48 w-full overflow-hidden bg-orange-50">
                                        {img ? (
                                            <img
                                                src={img}
                                                alt={title}
                                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-xs text-stone-400">
                                                No Image Available
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2.5 p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
                                                {item.category || "Pizza"}
                                            </span>
                                            <span className="text-base font-extrabold text-stone-900">
                                                ${Number(item.price ?? 0).toFixed(2)}
                                            </span>
                                        </div>

                                        <h2 className="line-clamp-1 text-lg font-bold text-stone-900">
                                            {title}
                                        </h2>

                                        {item.description && (
                                            <p className="line-clamp-2 text-xs leading-relaxed text-stone-600">
                                                {item.description}
                                            </p>
                                        )}

                                        <div className="space-y-1 pt-1 text-xs text-stone-500">
                                            <p className="flex items-center gap-1.5">
                                                <Store className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                                                <span className="truncate">{vendorLabel}</span>
                                            </p>
                                            {item.location && (
                                                <p className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                                                    <span className="truncate">{item.location}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-stone-100 p-4">
                                    <Link
                                        href={`/menu/${id}`}
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                                    >
                                        <span>View Details &amp; Order</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}