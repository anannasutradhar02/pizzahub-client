"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Flame, MapPin, ShoppingBag, Store } from "lucide-react";
import { getAuthToken, getAuthUser } from "@/lib/auth";
import { getPizzaSizeOptions, getUnitPriceForSize } from "@/lib/pizzaPricing";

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

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images[0]) return item.images[0];
    return item?.image || item?.imageUrl || item?.thumbnail || FALLBACK_PIZZA_IMG;
}

function getTodayDateString() {
    return new Date().toISOString().split("T")[0];
}

function clampQuantity(value) {
    const parsed = Number.parseInt(String(value ?? ""), 10);
    if (!Number.isFinite(parsed)) return 1;
    return Math.min(50, Math.max(1, parsed));
}

function MenuItemDetailsContent() {
    const params = useParams();
    const router = useRouter();
    const itemId = params?.id;
    const redirectTimerRef = useRef(null);

    const [currentUser, setCurrentUser] = useState(null);
    const [authChecked, setAuthChecked] = useState(false);
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isDuplicateConflict, setIsDuplicateConflict] = useState(false);
    const [selectedSize, setSelectedSize] = useState("medium");
    const [quantity, setQuantity] = useState(1);
    const [quantityInput, setQuantityInput] = useState("1");
    const [deliveryDate, setDeliveryDate] = useState(getTodayDateString());
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState("");

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const user = getAuthUser();
        setCurrentUser(user);
        setAuthChecked(true);

        if (!user) {
            const targetPath = `/menu/${itemId || ""}`;
            router.replace(`/login?redirect=${encodeURIComponent(targetPath)}`);
            return;
        }
        if (user?.address) {
            setDeliveryAddress((prev) => prev || String(user.address));
        }
    }, [itemId, router]);

    useEffect(() => {
        if (!authChecked || !currentUser || !itemId) return;
        let active = true;

        async function loadItem() {
            setLoading(true);
            try {
                const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
                    /\/+$/,
                    ""
                );
                const token = getAuthToken();
                const res = await fetch(`${apiBase}/api/menu/${itemId}`, {
                    cache: "no-store",
                    credentials: "include",
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                });

                if (!res.ok) {
                    if (active) setError("Could not load this pizza item.");
                    return;
                }

                const data = await res.json();
                const resolved = data?.item && typeof data.item === "object" ? data.item : data;
                if (active) {
                    setItem(resolved);
                    setError("");
                }
            } catch {
                if (active) setError("Menu API is currently unreachable.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadItem();
        return () => {
            active = false;
        };
    }, [authChecked, currentUser, itemId]);

    const sizeOptions = useMemo(() => getPizzaSizeOptions(item), [item]);
    const unitPrice = useMemo(() => getUnitPriceForSize(item, selectedSize), [item, selectedSize]);
    const totalPrice = Number((unitPrice * clampQuantity(quantity)).toFixed(2));
    const role = String(currentUser?.role || "").toLowerCase();
    const isOwnItem =
        role === "vendor" &&
        item &&
        (String(item.vendorId || "") === String(currentUser?.id || currentUser?._id || "") ||
            (currentUser?.email &&
                String(item.vendorEmail || "").toLowerCase() ===
                String(currentUser.email).toLowerCase()));
    const canOrder =
        role === "customer" &&
        !isOwnItem &&
        String(item?.status || "approved").toLowerCase() === "approved";

    function updateQuantity(nextVal) {
        const clamped = clampQuantity(nextVal);
        setQuantity(clamped);
        setQuantityInput(String(clamped));
    }

    async function handleOrderSubmit(e) {
        e.preventDefault();
        if (submitting || !canOrder) return;

        setSubmitting(true);
        setFeedback("");
        setError("");
        setIsDuplicateConflict(false);

        const token = getAuthToken();
        const resolvedAddress = deliveryAddress.trim();
        const resolvedDate = (deliveryDate || getTodayDateString()).trim();
        const finalQty = clampQuantity(quantityInput || quantity);
        setQuantity(finalQty);
        setQuantityInput(String(finalQty));

        if (!resolvedAddress) {
            setError("Please enter a delivery address.");
            setSubmitting(false);
            return;
        }

        try {
            const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
                /\/+$/,
                ""
            );
            const res = await fetch(`${apiBase}/api/orders`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    itemId: item?._id || item?.id || itemId,
                    size: selectedSize,
                    quantity: finalQty,
                    deliveryDate: resolvedDate,
                    deliveryAddress: resolvedAddress,
                    notes: message.trim(),
                    message: message.trim(),
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (res.status === 409) {
                    setIsDuplicateConflict(true);
                }
                setError(data?.message || `Could not place order (status ${res.status}).`);
                return;
            }

            setFeedback(`Order placed (${selectedSize.toUpperCase()} × ${finalQty}). Redirecting...`);
            redirectTimerRef.current = setTimeout(() => {
                router.push("/dashboard/customer/orders");
            }, 900);
        } catch (err) {
            setError(err?.message || "Order request failed.");
        } finally {
            setSubmitting(false);
        }
    }

    if (!authChecked || !currentUser || loading) {
        return (
            <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
                <div className="h-96 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            </main>
        );
    }

    if (error && !item) {
        return (
            <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <Flame className="mx-auto h-7 w-7 text-orange-600" />
                    <p className="mt-3 text-sm text-stone-600 dark:text-zinc-300">{error}</p>
                    <Link
                        href="/menu"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back to Menu</span>
                    </Link>
                </div>
            </main>
        );
    }

    const title = item?.itemName || item?.name || "Signature Pizza";

    return (
        <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <Link
                href="/menu"
                className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-stone-700 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-amber-400"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Browse Menu</span>
            </Link>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="h-80 w-full bg-zinc-900">
                        <img
                            src={getItemImage(item)}
                            alt={title}
                            onError={(e) => {
                                e.currentTarget.src = FALLBACK_PIZZA_IMG;
                            }}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="p-6">
                        <div className="flex items-start justify-between gap-3">
                            <h1 className="text-2xl font-extrabold text-stone-900 dark:text-white">{title}</h1>
                            <span className="rounded-xl bg-orange-50 px-3 py-1.5 text-base font-bold text-orange-700 dark:bg-amber-500/15 dark:text-amber-300">
                                ${unitPrice.toFixed(2)}
                            </span>
                        </div>
                        {item?.vendorName && (
                            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-zinc-400">
                                <Store className="h-4 w-4 text-orange-600" />
                                <span>{item.vendorName}</span>
                            </p>
                        )}
                        <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                            {item?.description || "Freshly prepared wood-fired pizza."}
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleOrderSubmit}
                    className="space-y-4 rounded-2xl border border-orange-100 bg-white p-6 lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-900"
                >
                    <h2 className="text-xl font-bold text-stone-900 dark:text-white">Order Details</h2>

                    {feedback && (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{feedback}</span>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                            <p>{error}</p>
                            {isDuplicateConflict && (
                                <Link
                                    href="/dashboard/customer/orders"
                                    className="mt-2 inline-block text-xs font-bold underline"
                                >
                                    View your existing orders
                                </Link>
                            )}
                        </div>
                    )}

                    {!canOrder && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                            {role === "admin"
                                ? "Admins cannot place customer orders."
                                : isOwnItem
                                    ? "Vendors cannot order their own items."
                                    : "Only approved items can be ordered by customers."}
                        </div>
                    )}

                    <div>
                        <p className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            Pizza Size
                        </p>
                        <div className="mt-1.5 grid grid-cols-3 gap-2.5">
                            {sizeOptions.map((opt) => {
                                const active = selectedSize === opt.key;
                                return (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => setSelectedSize(opt.key)}
                                        className={`rounded-xl border px-3 py-2.5 text-left transition ${active
                                            ? "border-orange-600 bg-orange-50 text-orange-950"
                                            : "border-stone-200 bg-[#fffaf5] text-stone-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                                            }`}
                                    >
                                        <div className="text-xs font-extrabold uppercase">{opt.key}</div>
                                        <div className="mt-1 text-sm font-bold text-orange-600">
                                            ${opt.price.toFixed(2)}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="order-quantity"
                            className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300"
                        >
                            Quantity
                        </label>
                        <div className="mt-1.5 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => updateQuantity(quantity - 1)}
                                disabled={quantity <= 1}
                                className="h-10 w-10 rounded-xl border border-stone-300 bg-white text-base font-bold text-stone-800 transition hover:border-orange-500 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                            >
                                -
                            </button>
                            <input
                                id="order-quantity"
                                type="number"
                                min={1}
                                max={50}
                                required
                                value={quantityInput}
                                onChange={(e) => {
                                    const raw = e.target.value;
                                    setQuantityInput(raw);
                                    const parsed = Number.parseInt(raw, 10);
                                    if (Number.isFinite(parsed) && parsed >= 1) {
                                        setQuantity(Math.min(50, parsed));
                                    }
                                }}
                                onBlur={() => updateQuantity(quantityInput)}
                                className="w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-center text-sm font-semibold outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                            />
                            <button
                                type="button"
                                onClick={() => updateQuantity(quantity + 1)}
                                disabled={quantity >= 50}
                                className="h-10 w-10 rounded-xl border border-stone-300 bg-white text-base font-bold text-stone-800 transition hover:border-orange-500 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            <Calendar className="h-3.5 w-3.5 text-orange-600" />
                            <span>Scheduled Delivery Date</span>
                        </label>
                        <input
                            type="date"
                            required
                            value={deliveryDate}
                            onChange={(e) => setDeliveryDate(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            <MapPin className="h-3.5 w-3.5 text-orange-600" />
                            <span>Delivery Address</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="House, road, area in Dhaka..."
                            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            Special Instructions
                        </label>
                        <textarea
                            rows={3}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Extra chili flakes, crisp crust, gate code..."
                            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div className="flex items-center justify-between border-t border-stone-100 pt-4 text-sm dark:border-zinc-800">
                        <span className="font-semibold text-stone-600 dark:text-zinc-300">
                            Estimated Total ({selectedSize.toUpperCase()} × {clampQuantity(quantity)})
                        </span>
                        <span className="text-xl font-extrabold text-orange-600">
                            ${totalPrice.toFixed(2)}
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || !canOrder}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        <span>{submitting ? "Placing Order..." : "Place Order"}</span>
                    </button>
                </form>
            </div>
        </main>
    );
}

function MenuItemDetailsFallback() {
    return (
        <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <div className="h-96 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
        </main>
    );
}

export default function MenuItemDetailsPage() {
    return (
        <Suspense fallback={<MenuItemDetailsFallback />}>
            <MenuItemDetailsContent />
        </Suspense>
    );
}