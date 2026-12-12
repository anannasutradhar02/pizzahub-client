"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import PizzaCard from "@/components/PizzaCard";

const CART_STORAGE_KEY = "pizzahub_cart";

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
        const id = pizza._id || pizza.id || pizza.name;
        const current = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
        const existing = current.find((item) => item.id === id);

        const updated = existing
            ? current.map((item) =>
                item.id === id ? { ...item, qty: item.qty + 1 } : item
            )
            : [
                ...current,
                {
                    id,
                    name: pizza.name,
                    price: Number(pizza.price ?? 0),
                    image: pizza.image || "",
                    qty: 1,
                },
            ];

        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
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
}