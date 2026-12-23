"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    PlusCircle,
    AlertCircle,
    CheckCircle2,
    ArrowLeft,
    Link2,
    Crown,
    BadgeCheck,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import ImgbbUploader from "@/components/ImgbbUploader";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

const CATEGORIES = [
    "Classic Pizzas",
    "Vegetarian Pizzas",
    "Meat Lovers",
    "Specialty / Gourmet Pizzas",
    "Sides & Appetizers",
    "Beverages & Desserts",
];

export default function VendorAddItemPage() {
    const router = useRouter();
    const redirectTimerRef = useRef(null);
    const [user, setUser] = useState(null);

    const [itemName, setItemName] = useState("");
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [price, setPrice] = useState("");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");
    const [images, setImages] = useState([]);
    const [fallbackImageUrl, setFallbackImageUrl] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [isAuthError, setIsAuthError] = useState(false);
    const [isPlanLimitError, setIsPlanLimitError] = useState(false);
    const [success, setSuccess] = useState("");

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        function syncUser() {
            const u = getAuthUser();
            setUser(u);
            if (u?.location) {
                setLocation((prev) => prev || u.location);
            }
        }

        syncUser();
        window.addEventListener("pizzahub-auth-updated", syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("pizzahub-auth-updated", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    const currentPlan = String(
        user?.subscriptionTier || user?.subscriptionPlan || user?.plan || "free"
    ).toLowerCase();
    const isPremium = currentPlan === "premium";

    function handleImagesChange(nextImages) {
        const cleaned = Array.isArray(nextImages)
            ? nextImages.filter(Boolean)
            : [];
        setImages(cleaned);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (submitting) return;

        setError("");
        setIsAuthError(false);
        setIsPlanLimitError(false);
        setSuccess("");

        const numericPrice = Number(price);
        if (
            !itemName.trim() ||
            !description.trim() ||
            Number.isNaN(numericPrice) ||
            numericPrice <= 0
        ) {
            setError(
                "Please enter a valid item name, description, and a price greater than 0."
            );
            return;
        }

        const manualUrl = fallbackImageUrl.trim();
        const finalImages =
            images.length > 0 ? images : manualUrl ? [manualUrl] : [];

        if (finalImages.length === 0) {
            setError("Please upload at least one pizza image via ImgBB or provide a URL.");
            return;
        }

        setSubmitting(true);
        try {
            await apiFetch("/api/menu", {
                method: "POST",
                clearOnUnauthorized: false,
                body: JSON.stringify({
                    itemName: itemName.trim(),
                    category,
                    price: numericPrice,
                    location: location.trim(),
                    description: description.trim(),
                    images: finalImages,
                    imageUrl: finalImages[0] || "",
                }),
            });

            setSuccess("Menu item submitted! Awaiting admin approval.");
            redirectTimerRef.current = setTimeout(() => {
                router.push("/dashboard/vendor/menu");
            }, 650);
        } catch (err) {
            const msg = err?.message || "Could not add menu item.";
            if (
                err?.status === 401 ||
                /invalid or expired token|unauthorized|jwt/i.test(msg)
            ) {
                setIsAuthError(true);
                setError(
                    "Your login session has expired or is invalid. Please log in again and retry."
                );
            } else if (
                err?.status === 403 &&
                /free plan|limit|upgrade to premium/i.test(msg)
            ) {
                setIsPlanLimitError(true);
                setError(msg);
            } else {
                setError(msg);
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <DashboardShell requiredRole="vendor">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <PlusCircle className="h-6 w-6 text-orange-600" />
                            <span>Add Menu Item</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Publish a new pizza listing. New items go to admin review before
                            appearing on the public menu.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {isPremium ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                                <BadgeCheck className="h-4 w-4 text-amber-600" />
                                <span>Premium Vendor</span>
                            </span>
                        ) : (
                            <Link
                                href="/dashboard/vendor/billing"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-stone-950 hover:bg-amber-400"
                            >
                                <Crown className="h-3.5 w-3.5" />
                                <span>Free Plan (Max 3) — Upgrade</span>
                            </Link>
                        )}

                        <Link
                            href="/dashboard/vendor/menu"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Back to My Menu</span>
                        </Link>
                    </div>
                </div>

                {!isPremium && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950">
                        <span>
                            Free plan allows up to <strong>3 active menu items</strong>. Upgrade
                            to Premium for unlimited items, a Premium badge, and homepage
                            featured placement.
                        </span>
                        <Link
                            href="/dashboard/vendor/billing"
                            className="rounded-lg bg-orange-600 px-3 py-1.5 font-semibold text-white hover:bg-orange-700"
                        >
                            Upgrade to Premium
                        </Link>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Pizza / Item Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                placeholder="e.g., Smoky BBQ Chicken Pizza"
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Category *
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                            >
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Price (USD) *
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.5"
                                required
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="14.99"
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-stone-700">
                                Kitchen / Delivery Area *
                            </label>
                            <input
                                type="text"
                                required
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g., Dhanmondi, Dhaka"
                                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                            />
                        </div>
                    </div>

                    <ImgbbUploader
                        images={images}
                        onChange={handleImagesChange}
                        maxFiles={5}
                        label="Pizza Images (Upload from Computer via ImgBB)"
                    />

                    <div>
                        <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                            <Link2 className="h-4 w-4 text-stone-500" />
                            <span>Fallback Image URL (if ImgBB is down)</span>
                        </label>
                        <input
                            type="url"
                            value={fallbackImageUrl}
                            onChange={(e) => setFallbackImageUrl(e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-stone-700">
                            Description &amp; Toppings *
                        </label>
                        <textarea
                            rows={3}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Hand-stretched sourdough crust, house tomato sauce, fresh mozzarella, and toppings..."
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                        />
                    </div>

                    {error && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                            <div className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                            {isAuthError && (
                                <Link
                                    href="/login"
                                    className="rounded-lg bg-red-700 px-3 py-1.5 text-white hover:bg-red-800"
                                >
                                    Login Again
                                </Link>
                            )}
                            {isPlanLimitError && (
                                <Link
                                    href="/dashboard/vendor/billing"
                                    className="rounded-lg bg-orange-600 px-3 py-1.5 text-white hover:bg-orange-700"
                                >
                                    Upgrade to Premium
                                </Link>
                            )}
                        </div>
                    )}

                    {success && (
                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{success}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <PlusCircle className="h-4 w-4" />
                        <span>{submitting ? "Saving Item..." : "Publish Menu Item"}</span>
                    </button>
                </form>
            </section>
        </DashboardShell>
    );
}