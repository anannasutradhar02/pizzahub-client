"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    MapPin,
    Store,
    Calendar,
    ShoppingBag,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

function MenuItemDetailsContent() {
    const params = useParams();
    const router = useRouter();
    const routeItemId = params?.id;

    const [item, setItem] = useState(null);
    const [selectedImageIdx, setSelectedImageIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [user, setUser] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [deliveryDate, setDeliveryDate] = useState("");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [orderError, setOrderError] = useState("");
    const [orderSuccess, setOrderSuccess] = useState("");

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
        if (!routeItemId) return;
        let active = true;

        async function loadItem() {
            setLoading(true);
            setError("");
            try {
                const data = await apiFetch(`/api/menu/${routeItemId}`);
                const resolved = data?.item || data?.menuItem || data;
                if (active) {
                    setItem(resolved || null);
                    setSelectedImageIdx(0);
                }
            } catch (err) {
                if (active) {
                    setError(err?.message || "Could not load menu item details.");
                    setItem(null);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadItem();
        return () => {
            active = false;
        };
    }, [routeItemId]);

    const images = useMemo(() => {
        if (!item) return [];
        if (Array.isArray(item.images) && item.images.length > 0) {
            return item.images.filter(Boolean);
        }
        const single = item.imageUrl || item.image;
        return single ? [single] : [];
    }, [item]);

    const unitPrice = Number(item?.price ?? 0);
    const qtyNum = Math.max(1, Number(quantity || 1));
    const totalPrice = (Number.isFinite(unitPrice) ? unitPrice : 0) * qtyNum;
    const todayStr = new Date().toISOString().split("T")[0];

    async function handlePlaceOrder(e) {
        e.preventDefault();
        setOrderError("");
        setOrderSuccess("");

        if (!user) {
            setOrderError("Please sign in as a customer to place an order.");
            return;
        }

        const resolvedItemId = String(
            item?._id || item?.id || routeItemId || ""
        ).trim();

        if (!resolvedItemId) {
            setOrderError("Valid itemId is required.");
            return;
        }

        if (!deliveryDate.trim() || !deliveryAddress.trim()) {
            setOrderError("Delivery date and delivery address are required.");
            return;
        }

        setSubmitting(true);
        try {
            await apiFetch("/api/orders", {
                method: "POST",
                body: JSON.stringify({
                    itemId: resolvedItemId,
                    menuItemId: resolvedItemId,
                    quantity: qtyNum,
                    deliveryDate: deliveryDate.trim(),
                    deliveryAddress: deliveryAddress.trim(),
                    message: message.trim(),
                }),
            });

            setOrderSuccess("Order placed successfully! Redirecting to My Orders...");
            setTimeout(() => {
                router.push("/dashboard/customer/orders");
            }, 700);
        } catch (err) {
            setOrderError(err?.message || "Could not place your order.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
            <div>
                <Link
                    href="/menu"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 hover:text-orange-600"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Menu</span>
                </Link>
            </div>

            {loading ? (
                <div className="grid gap-8 lg:grid-cols-2">
                    <div className="h-96 animate-pulse rounded-2xl border border-orange-100 bg-white" />
                    <div className="h-96 animate-pulse rounded-2xl border border-orange-100 bg-white" />
                </div>
            ) : error || !item ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
                    {error || "Menu item not found."}
                </div>
            ) : (
                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        <div className="h-80 w-full overflow-hidden rounded-2xl border border-orange-100 bg-orange-50 sm:h-96">
                            {images[selectedImageIdx] ? (
                                <img
                                    src={images[selectedImageIdx]}
                                    alt={item.itemName || item.name || "Pizza"}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-sm text-stone-400">
                                    No Image Available
                                </div>
                            )}
                        </div>

                        {images.length > 1 && (
                            <div className="flex flex-wrap gap-2.5">
                                {images.map((url, idx) => (
                                    <button
                                        key={`${url}-${idx}`}
                                        type="button"
                                        onClick={() => setSelectedImageIdx(idx)}
                                        className={`h-16 w-20 overflow-hidden rounded-xl border-2 transition ${selectedImageIdx === idx
                                                ? "border-orange-600"
                                                : "border-transparent opacity-70 hover:opacity-100"
                                            }`}
                                    >
                                        <img
                                            src={url}
                                            alt={`${item.itemName || item.name || "Pizza"} ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="space-y-3 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                                    {item.category || "Pizza"}
                                </span>
                                <span className="text-2xl font-extrabold text-stone-900">
                                    ${unitPrice.toFixed(2)}
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                                {item.itemName || item.name || "Pizza Item"}
                            </h1>

                            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-stone-600">
                                <span className="flex items-center gap-1.5">
                                    <Store className="h-4 w-4 text-orange-600" />
                                    {item.businessName ||
                                        item.vendorName ||
                                        item.vendor?.businessName ||
                                        "PizzaHub Kitchen"}
                                </span>
                                {item.location && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4 text-orange-600" />
                                        {item.location}
                                    </span>
                                )}
                            </div>

                            {item.description && (
                                <p className="pt-2 text-sm leading-relaxed text-stone-700">
                                    {item.description}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
                                <ShoppingBag className="h-5 w-5 text-orange-600" />
                                <span>Order This Item</span>
                            </h2>
                            <p className="mt-1 text-xs text-stone-500">
                                Provide your preferred delivery date and address. Your order will
                                start as <strong>pending</strong> for vendor confirmation.
                            </p>

                            {!user ? (
                                <div className="mt-5 space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                                    <p className="font-semibold">
                                        Sign in required to place an order
                                    </p>
                                    <p>
                                        Please log in with your customer account to submit an order.
                                    </p>
                                    <Link
                                        href="/login"
                                        className="inline-block rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
                                    >
                                        Go to Login
                                    </Link>
                                </div>
                            ) : (
                                <form onSubmit={handlePlaceOrder} className="mt-5 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-stone-700">
                                            Quantity
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            max={20}
                                            value={quantity}
                                            onChange={(e) =>
                                                setQuantity(Math.max(1, Number(e.target.value) || 1))
                                            }
                                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                                            <Calendar className="h-4 w-4 text-orange-600" />
                                            <span>Delivery Date *</span>
                                        </label>
                                        <input
                                            type="date"
                                            min={todayStr}
                                            required
                                            value={deliveryDate}
                                            onChange={(e) => setDeliveryDate(e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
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
                                            placeholder="House / road / area / city..."
                                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-stone-700">
                                            Special Instructions (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            placeholder="Extra chili flakes, call on arrival..."
                                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-bold text-stone-900">
                                        <span>Estimated Total</span>
                                        <span className="text-orange-700">
                                            ${totalPrice.toFixed(2)}
                                        </span>
                                    </div>

                                    {orderError && (
                                        <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                                            <AlertCircle className="h-4 w-4 shrink-0" />
                                            <span>{orderError}</span>
                                        </div>
                                    )}

                                    {orderSuccess && (
                                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                                            <span>{orderSuccess}</span>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                                    >
                                        {submitting ? "Placing Order..." : "Confirm Order"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default function MenuItemDetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                    <div className="h-96 animate-pulse rounded-2xl border border-orange-100 bg-white" />
                </div>
            }
        >
            <MenuItemDetailsContent />
        </Suspense>
    );
}