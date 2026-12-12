"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { addPizzaToCart } from "@/lib/cart";
import PizzaCard from "@/components/PizzaCard";

const FALLBACK_PIZZAS = [
    {
        _id: "fallback-1",
        name: "Margherita Classic",
        price: 10.99,
        description: "San Marzano tomato sauce, fresh mozzarella, sweet basil, olive oil.",
    },
    {
        _id: "fallback-2",
        name: "Pepperoni Feast",
        price: 13.99,
        description: "Crispy pepperoni cups, melted mozzarella, oregano crust.",
    },
    {
        _id: "fallback-3",
        name: "Garden Veggie",
        price: 12.49,
        description: "Roasted bell peppers, red onions, mushrooms, black olives.",
    },
];

export default function HomePage() {
    const [pizzas, setPizzas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    useEffect(() => {
        let active = true;

        async function loadPizzas() {
            try {
                const data = await apiFetch("/api/pizzas");
                const list = Array.isArray(data) ? data : data?.pizzas ?? [];
                if (active) {
                    setPizzas(list.length > 0 ? list : FALLBACK_PIZZAS);
                }
            } catch (err) {
                if (active) {
                    setError(err.message || "Could not load menu from server.");
                    setPizzas(FALLBACK_PIZZAS);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadPizzas();
        return () => {
            active = false;
        };
    }, []);

    function handleAddToCart(pizza) {
        addPizzaToCart(pizza);
        setToast(`${pizza.name} added to cart`);
        setTimeout(() => setToast(""), 2000);
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Fresh Pizza Menu
                    </h1>
                    <p className="text-sm text-stone-600">
                        Hand-stretched dough, baked hot to order.
                    </p>
                </div>

                {toast && (
                    <div className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm">
                        {toast}
                    </div>
                )}
            </div>

            {error && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Showing sample menu ({error})
                </div>
            )}

            {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-white"
                        />
                    ))}
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {pizzas.map((pizza) => (
                        <PizzaCard
                            key={pizza._id || pizza.id || pizza.name}
                            pizza={pizza}
                            onAddToCart={handleAddToCart}
                        />
                    ))}
                </div>
            )}
        </section>
    );
} "use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { addPizzaToCart } from "@/lib/cart";
import PizzaCard from "@/components/PizzaCard";

const FALLBACK_MENU = [
    {
        _id: "fallback-1",
        itemName: "Margherita Classic",
        price: 10.99,
        category: "classic",
        location: "Dhaka",
        description: "San Marzano tomato sauce, fresh mozzarella, sweet basil, olive oil.",
        isFeatured: true,
    },
    {
        _id: "fallback-2",
        itemName: "Pepperoni Feast",
        price: 13.99,
        category: "meat",
        location: "Dhaka",
        description: "Crispy pepperoni cups, melted mozzarella, oregano crust.",
        isFeatured: true,
    },
    {
        _id: "fallback-3",
        itemName: "Garden Veggie",
        price: 12.49,
        category: "veggie",
        location: "Dhaka",
        description: "Roasted bell peppers, red onions, mushrooms, black olives.",
        isFeatured: false,
    },
];

export default function HomePage() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [sort, setSort] = useState("featured");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    useEffect(() => {
        let active = true;

        async function loadMenu() {
            setLoading(true);
            setError("");

            try {
                const params = new URLSearchParams({ limit: "12" });
                if (category !== "all") params.set("category", category);
                if (search.trim()) params.set("search", search.trim());
                if (sort !== "featured") params.set("sort", sort);

                const data = await apiFetch(`/api/menu?${params.toString()}`);
                const list = Array.isArray(data?.items) ? data.items : [];

                if (active) {
                    setItems(list.length > 0 ? list : FALLBACK_MENU);
                }
            } catch (err) {
                if (active) {
                    setError(err.message || "Could not load menu from server.");
                    setItems(FALLBACK_MENU);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadMenu();
        return () => {
            active = false;
        };
    }, [category, search, sort]);

    function handleAddToCart(item) {
        addPizzaToCart({
            ...item,
            name: item.itemName || item.name,
            image: item.imageUrl || item.image || "",
        });
        setToast(`${item.itemName || item.name} added to cart`);
        setTimeout(() => setToast(""), 2000);
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Fresh Pizza Menu
                    </h1>
                    <p className="text-sm text-stone-600">
                        Approved items from `/api/menu` with search, filter, and sort.
                    </p>
                </div>

                {toast && (
                    <div className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm">
                        {toast}
                    </div>
                )}
            </div>

            <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-3">
                <label className="relative block">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search pizzas..."
                        className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
                    />
                </label>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                >
                    <option value="all">All Categories</option>
                    <option value="classic">Classic</option>
                    <option value="meat">Meat</option>
                    <option value="veggie">Veggie</option>
                </select>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                </select>
            </div>

            {error && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Showing sample menu ({error})
                </div>
            )}

            {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-white"
                        />
                    ))}
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <PizzaCard
                            key={item._id || item.id || item.itemName}
                            pizza={{
                                ...item,
                                name: item.itemName || item.name,
                                image: item.imageUrl || item.image || "",
                            }}
                            onAddToCart={handleAddToCart}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}