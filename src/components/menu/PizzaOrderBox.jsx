"use client";

import { useMemo, useState } from "react";
import { ShoppingBag, CheckCircle2, AlertCircle } from "lucide-react";
import { getPizzaSizeOptions, getUnitPriceForSize } from "@/lib/pizzaPricing";
import { apiFetch } from "@/lib/api";

function getTodayDateInput() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export default function PizzaOrderBox({ item, onOrdered }) {
    const sizeOptions = useMemo(() => getPizzaSizeOptions(item), [item]);
    const [selectedSize, setSelectedSize] = useState("medium");
    const [quantity, setQuantity] = useState(1);
    const [deliveryDate, setDeliveryDate] = useState(getTodayDateInput);
    const [deliveryAddress, setDeliveryAddress] = useState(item?.location || "");
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const unitPrice = getUnitPriceForSize(item, selectedSize);
    const totalAmount = Number((unitPrice * Math.max(1, quantity)).toFixed(2));

    async function handlePlaceOrder(e) {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            const payload = {
                itemId: item?._id || item?.id,
                menuItemId: item?._id || item?.id,
                itemName: item?.itemName || item?.name || "Artisan Pizza",
                size: selectedSize,
                unitPrice,
                quantity: Number(quantity),
                totalAmount,
                deliveryDate,
                deliveryAddress: deliveryAddress.trim(),
                notes: notes.trim(),
            };

            const res = await apiFetch("/api/orders", {
                method: "POST",
                body: JSON.stringify(payload),
            });

            setSuccess(
                `Order placed (${selectedSize.toUpperCase()} × ${quantity}) — $${totalAmount.toFixed(2)}`
            );
            onOrdered?.(res?.order || payload);
        } catch (err) {
            setError(err?.message || "Could not place order.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form
            onSubmit={handlePlaceOrder}
            className="space-y-5 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div>
                <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                    Choose Size
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                    {sizeOptions.map((opt) => {
                        const active = selectedSize === opt.key;
                        return (
                            <button
                                key={opt.key}
                                type="button"
                                onClick={() => setSelectedSize(opt.key)}
                                className={`rounded-xl border px-3 py-3 text-left transition ${active
                                        ? "border-orange-600 bg-orange-50 text-orange-950 dark:border-amber-400 dark:bg-amber-500/15 dark:text-white"
                                        : "border-stone-200 bg-white text-stone-700 hover:border-orange-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                                    }`}
                            >
                                <div className="text-xs font-extrabold uppercase">
                                    {opt.key}
                                </div>
                                <div className="mt-0.5 text-[11px] text-stone-500 dark:text-zinc-400">
                                    {opt.label.split(" ")[1] || ""}
                                </div>
                                <div className="mt-1.5 text-sm font-bold text-orange-600 dark:text-amber-400">
                                    ${opt.price.toFixed(2)}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase dark:text-zinc-300">
                        Quantity
                    </label>
                    <input
                        type="number"
                        min="1"
                        max="50"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                        className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase dark:text-zinc-300">
                        Scheduled Delivery Date
                    </label>
                    <input
                        type="date"
                        required
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-stone-700 uppercase dark:text-zinc-300">
                    Delivery Address
                </label>
                <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House, road, area in Dhaka..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
            </div>

            <div>
                <label className="block text-xs font-bold text-stone-700 uppercase dark:text-zinc-300">
                    Kitchen Notes
                </label>
                <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Extra chili flakes, crisp crust, gate code..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-orange-50/70 px-4 py-3 dark:bg-zinc-950">
                <div>
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                        Unit Price: ${unitPrice.toFixed(2)} ({selectedSize})
                    </p>
                    <p className="text-base font-extrabold text-stone-900 dark:text-white">
                        Estimated Total: ${totalAmount.toFixed(2)}
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                >
                    <ShoppingBag className="h-4 w-4" />
                    <span>{submitting ? "Ordering..." : "Place Order"}</span>
                </button>
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{success}</span>
                </div>
            )}
        </form>
    );
}