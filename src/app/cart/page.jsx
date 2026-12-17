"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Trash2,
    Plus,
    Minus,
    ShoppingBag,
    CreditCard,
    Banknote,
    ArrowLeft,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";
import {
    clearCart,
    getCartItems,
    removeFromCart,
    updateCartQuantity,
} from "@/lib/cart";

export default function CartPage() {
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [user, setUser] = useState(null);
    const [deliveryDate, setDeliveryDate] = useState("");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [notes, setNotes] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const authUser = getAuthUser();
        if (authUser?.role === "admin") {
            router.replace("/dashboard/admin");
            return;
        }
        if (authUser?.role === "vendor") {
            router.replace("/dashboard/vendor/menu");
            return;
        }

        setUser(authUser);
        setItems(getCartItems());

        const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0];
        setDeliveryDate(tomorrow);

        function syncCart() {
            setItems(getCartItems());
        }
        window.addEventListener("pizzahub-cart-updated", syncCart);
        return () => window.removeEventListener("pizzahub-cart-updated", syncCart);
    }, [router]);

    const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
    );

    function handleQtyChange(id, nextQty) {
        if (nextQty <= 0) {
            setItems(removeFromCart(id));
            return;
        }
        setItems(updateCartQuantity(id, nextQty));
    }

    function handleRemove(id) {
        setItems(removeFromCart(id));
    }

    async function handleCheckout(e) {
        e.preventDefault();
        setError("");

        if (!user) {
            router.push("/login");
            return;
        }

        if (user.role !== "customer") {
            setError("Only customer accounts can place orders.");
            return;
        }

        if (items.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        if (!deliveryDate || !deliveryAddress.trim()) {
            setError("Please enter delivery date and delivery address.");
            return;
        }

        setSubmitting(true);
        try {
            for (const item of items) {
                const menuItemId = item._id || item.id;
                await apiFetch("/api/orders", {
                    method: "POST",
                    body: JSON.stringify({
                        menuItemId,
                        quantity: Number(item.quantity || 1),
                        deliveryDate,
                        deliveryAddress: deliveryAddress.trim(),
                        notes: notes.trim(),
                        paymentMethod,
                    }),
                });
            }

            clearCart();
            setItems([]);
            router.push("/orders");
        } catch (err) {
            setError(err.message || "Could not place order.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Your Cart & Checkout
                    </h1>
                    <p className="text-sm text-stone-600">
                        Select delivery details and payment method to submit your order.
                    </p>
                </div>
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Menu</span>
                </Link>
            </div>

            {items.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
                    <ShoppingBag className="mx-auto h-10 w-10 text-stone-400" />
                    <p className="mt-3 text-base font-medium text-stone-700">
                        Your cart is currently empty.
                    </p>
                    <Link
                        href="/"
                        className="mt-4 inline-block rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        Browse Approved Pizzas
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-3 lg:col-span-2">
                        {items.map((item) => {
                            const id = item._id || item.id;
                            const qty = Number(item.quantity || 1);
                            const price = Number(item.price || 0);

                            return (
                                <div
                                    key={id}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                                >
                                    <div>
                                        <h2 className="font-semibold text-stone-900">
                                            {item.itemName || "Pizza Item"}
                                        </h2>
                                        <p className="text-xs text-stone-500">
                                            ${price.toFixed(2)} each
                                            {item.location ? ` • ${item.location}` : ""}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center rounded-xl border border-stone-200">
                                            <button
                                                type="button"
                                                onClick={() => handleQtyChange(id, qty - 1)}
                                                className="p-2 text-stone-700 hover:bg-stone-50"
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="px-3 text-sm font-semibold">{qty}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleQtyChange(id, qty + 1)}
                                                className="p-2 text-stone-700 hover:bg-stone-50"
                                                aria-label="Increase quantity"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        <span className="w-20 text-right font-bold text-stone-900">
                                            ${(price * qty).toFixed(2)}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => handleRemove(id)}
                                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                            aria-label="Remove item"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <form
                        onSubmit={handleCheckout}
                        className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5"
                    >
                        <h2 className="text-lg font-semibold text-stone-900">
                            Delivery & Payment
                        </h2>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Delivery Date *
                            </label>
                            <input
                                type="date"
                                required
                                value={deliveryDate}
                                onChange={(e) => setDeliveryDate(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Delivery Address *
                            </label>
                            <textarea
                                rows={2}
                                required
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                placeholder="House, road, area, city..."
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Payment Method *
                            </label>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("cash_on_delivery")}
                                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${paymentMethod === "cash_on_delivery"
                                            ? "border-orange-600 bg-orange-50 text-orange-700"
                                            : "border-stone-200 text-stone-700 hover:bg-stone-50"
                                        }`}
                                >
                                    <Banknote className="h-4 w-4" />
                                    <span>Cash on Delivery</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("card_stripe")}
                                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${paymentMethod === "card_stripe"
                                            ? "border-orange-600 bg-orange-50 text-orange-700"
                                            : "border-stone-200 text-stone-700 hover:bg-stone-50"
                                        }`}
                                >
                                    <CreditCard className="h-4 w-4" />
                                    <span>Card / Stripe</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Order Notes
                            </label>
                            <input
                                type="text"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Extra chili flakes, call on arrival..."
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div className="border-t border-stone-100 pt-3 text-sm">
                            <div className="flex items-center justify-between font-bold text-stone-900">
                                <span>Total</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                        </div>

                        {error && (
                            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                        >
                            {submitting ? "Placing Order..." : "Place Order"}
                        </button>
                    </form>
                </div>
            )}
        </section>
    );
}