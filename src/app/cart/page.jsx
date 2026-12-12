"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";

const CART_STORAGE_KEY = "pizzahub_cart";

export default function CartPage() {
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [customerName, setCustomerName] = useState("");
    const [address, setAddress] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
        setItems(saved);
    }, []);

    function syncItems(next) {
        setItems(next);
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    }

    function updateQty(id, delta) {
        const next = items
            .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
            .filter((item) => item.qty > 0);
        syncItems(next);
    }

    function removeItem(id) {
        syncItems(items.filter((item) => item.id !== id));
    }

    const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
        0
    );
    const deliveryFee = items.length > 0 ? 2.5 : 0;
    const total = subtotal + deliveryFee;

    async function handleCheckout(e) {
        e.preventDefault();
        if (items.length === 0) return;

        setSubmitting(true);
        setMessage("");

        try {
            await apiFetch("/api/orders", {
                method: "POST",
                body: JSON.stringify({
                    customerName,
                    address,
                    items,
                    total,
                }),
            });
            syncItems([]);
            router.push("/orders");
        } catch (err) {
            setMessage(err.message || "Could not place order. Check backend server.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Your Cart
                    </h1>
                    <p className="text-sm text-stone-600">
                        Review items and enter delivery details.
                    </p>
                </div>

                <Link
                    href="/"
                    className="flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Menu</span>
                </Link>
            </div>

            {items.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                    <ShoppingBag className="mx-auto h-10 w-10 text-stone-400" />
                    <p className="mt-3 text-base font-medium text-stone-700">
                        Your cart is empty.
                    </p>
                    <Link
                        href="/"
                        className="mt-4 inline-block rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        Browse Pizzas
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-3 lg:col-span-2">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                            >
                                <div>
                                    <h2 className="font-semibold text-stone-900">{item.name}</h2>
                                    <p className="text-sm text-stone-500">
                                        ${Number(item.price).toFixed(2)} each
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => updateQty(item.id, -1)}
                                        className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-50"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </button>
                                    <span className="w-6 text-center text-sm font-semibold">
                                        {item.qty}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => updateQty(item.id, 1)}
                                        className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-50"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeItem(item.id)}
                                        className="ml-1 rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                                        aria-label="Remove item"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <form
                        onSubmit={handleCheckout}
                        className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 h-fit"
                    >
                        <h2 className="text-lg font-semibold text-stone-900">Checkout</h2>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Your Name
                            </label>
                            <input
                                type="text"
                                required
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Ananna"
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Delivery Address
                            </label>
                            <textarea
                                required
                                rows={3}
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="House, road, area..."
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div className="space-y-1.5 border-t border-stone-100 pt-3 text-sm">
                            <div className="flex justify-between text-stone-600">
                                <span>Subtotal</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-stone-600">
                                <span>Delivery</span>
                                <span>${deliveryFee.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-base font-bold text-stone-900">
                                <span>Total</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                        </div>

                        {message && (
                            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                        >
                            {submitting ? "Placing Order..." : "Place Order"}
                        </button>
                    </form>
                </div>
            )}
        </section>
    );
}