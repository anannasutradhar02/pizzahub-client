"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    PlusCircle,
    AlertCircle,
    CheckCircle2,
    Crown,
    ArrowLeft,
    Link2,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import ImgbbUploader from "@/components/ImgbbUploader";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

const CATEGORIES = [
    "Classic Pizza",
    "Wood-Fired",
    "Spicy & Meat",
    "Veggie & Cheese",
    "Specialty",
];

const MAX_FREE_ITEMS = 5;

export default function VendorAddItemPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [currentCount, setCurrentCount] = useState(0);
    const [loadingCount, setLoadingCount] = useState(true);

    const [itemName, setItemName] = useState("");
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [price, setPrice] = useState("");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");
    const [images, setImages] = useState([]);
    const [fallbackImageUrl, setFallbackImageUrl] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

    useEffect(() => {
        let active = true;

        async function fetchMyMenuCount() {
            setLoadingCount(true);
            try {
                const res = await apiFetch("/api/menu/my");
                const list = Array.isArray(res?.items)
                    ? res.items
                    : Array.isArray(res?.menuItems)
                        ? res.menuItems
                        : Array.isArray(res)
                            ? res
                            : [];
                if (active) setCurrentCount(list.length);
            } catch {
                if (active) setCurrentCount(0);
            } finally {
                if (active) setLoadingCount(false);
            }
        }

        fetchMyMenuCount();
        return () => {
            active = false;
        };
    }, []);

    const plan = String(
        user?.subscriptionTier || user?.subscriptionPlan || user?.plan || "free"
    ).toLowerCase();
    const isPremium = plan === "premium";
    const limitReached =
        !loadingCount && !isPremium && currentCount >= MAX_FREE_ITEMS;

    function handleImagesChange(nextImages) {
        const cleaned = Array.isArray(nextImages)
            ? nextImages.filter(Boolean)
            : [];
        setImages(cleaned);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (limitReached) {
            setError(
                `Free plan allows up to ${MAX_FREE_ITEMS} menu items. Upgrade to Premium to add more.`
            );
            return;
        }

        const numericPrice = Number(price);
        if (!itemName.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
            setError("Please enter a valid item name and a price greater than 0.");
            return;
        }

        const manualUrl = fallbackImageUrl.trim();
        const finalImages =
            images.length > 0 ? images : manualUrl ? [manualUrl] : [];

        setSubmitting(true);
        try {
            await apiFetch("/api/menu", {
                method: "POST",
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
            setTimeout(() => {
                router.push("/dashboard/vendor/menu");
            }, 650);
        } catch (err) {
            setError(err?.message || "Could not add menu item.");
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

                    <Link
                        href="/dashboard/vendor/menu"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to My Menu</span>
                    </Link>
                </div>

                {limitReached && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
                        <div className="flex items-start gap-3">
                            <Crown className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                            <div>
                                <p className="font-bold">
                                    Free plan item limit reached ({currentCount}/{MAX_FREE_ITEMS})
                                </p>
                                <p className="mt-0.5 text-xs text-amber-800">
                                    Upgrade to the Premium subscription plan to add unlimited pizza
                                    items.
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/dashboard/vendor/billing"
                            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                            Upgrade Plan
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
                                Kitchen / Delivery Area
                            </label>
                            <input
                                type="text"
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
                        label="Pizza Images (Upload from Computer)"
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
                            Description &amp; Toppings
                        </label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Hand-stretched sourdough crust, house tomato sauce, fresh mozzarella, and toppings..."
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                        />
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

                    <button
                        type="submit"
                        disabled={submitting || limitReached}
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