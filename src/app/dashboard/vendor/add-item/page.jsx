"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    PlusCircle,
    Crown,
    AlertCircle,
    CheckCircle2,
    Plus,
    Trash2,
} from "lucide-react";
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

const FREE_PLAN_LIMIT = 5;

export default function AddMenuItemPage() {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [existingCount, setExistingCount] = useState(0);
    const [loadingMeta, setLoadingMeta] = useState(true);

    const [itemName, setItemName] = useState("");
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [location, setLocation] = useState("");
    const [imageUrls, setImageUrls] = useState([""]);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const authUser = getAuthUser();
        setUser(authUser);

        let active = true;
        async function loadVendorItemsCount() {
            setLoadingMeta(true);
            try {
                const res = await apiFetch("/api/menu/my");
                const list = Array.isArray(res?.items)
                    ? res.items
                    : Array.isArray(res?.menuItems)
                        ? res.menuItems
                        : Array.isArray(res)
                            ? res
                            : [];
                if (active) setExistingCount(list.length);
            } catch {
                if (active) setExistingCount(0);
            } finally {
                if (active) setLoadingMeta(false);
            }
        }

        loadVendorItemsCount();
        return () => {
            active = false;
        };
    }, []);

    const isPremium = useMemo(() => {
        const plan = String(
            user?.subscriptionPlan ||
            user?.subscriptionTier ||
            user?.plan ||
            "free"
        ).toLowerCase();
        return (
            plan === "premium" ||
            plan === "pro" ||
            Boolean(user?.isPremium) ||
            Boolean(user?.hasPremium)
        );
    }, [user]);

    const limitReached = !isPremium && existingCount >= FREE_PLAN_LIMIT;

    function handleImageChange(index, value) {
        setImageUrls((prev) =>
            prev.map((url, idx) => (idx === index ? value : url))
        );
    }

    function addImageField() {
        setImageUrls((prev) => [...prev, ""]);
    }

    function removeImageField(index) {
        setImageUrls((prev) =>
            prev.length === 1 ? [""] : prev.filter((_, idx) => idx !== index)
        );
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (limitReached) {
            setError(
                `Free plan allows up to ${FREE_PLAN_LIMIT} menu items. Upgrade to Premium for unlimited items.`
            );
            return;
        }

        const numericPrice = Number(price);
        if (!itemName.trim() || !description.trim() || !location.trim()) {
            setError("Item name, description, and location are required.");
            return;
        }
        if (Number.isNaN(numericPrice) || numericPrice <= 0) {
            setError("Please enter a valid price greater than 0.");
            return;
        }

        const cleanedImages = imageUrls
            .map((u) => u.trim())
            .filter(Boolean);

        if (cleanedImages.length === 0) {
            setError("Please provide at least one valid image URL.");
            return;
        }

        setSubmitting(true);
        try {
            await apiFetch("/api/menu", {
                method: "POST",
                body: JSON.stringify({
                    itemName: itemName.trim(),
                    category,
                    description: description.trim(),
                    price: numericPrice,
                    location: location.trim(),
                    images: cleanedImages,
                    imageUrl: cleanedImages[0],
                }),
            });

            setSuccess("Menu item submitted with pending approval status!");
            setTimeout(() => {
                router.push("/dashboard/vendor/menu");
            }, 600);
        } catch (err) {
            setError(err.message || "Could not add menu item.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="mx-auto max-w-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <PlusCircle className="h-6 w-6 text-orange-600" />
                        <span>Add Menu Item</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        New items are saved as <strong>pending</strong> until approved by an
                        admin.
                    </p>
                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                    {loadingMeta
                        ? "Checking plan..."
                        : isPremium
                            ? "Premium Plan (Unlimited)"
                            : `Free Plan (${existingCount}/${FREE_PLAN_LIMIT} used)`}
                </span>
            </div>

            {limitReached && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
                    <div className="flex items-start gap-3">
                        <Crown className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                        <div className="space-y-2">
                            <h2 className="text-sm font-bold">
                                Free Plan Menu Limit Reached ({FREE_PLAN_LIMIT}/{FREE_PLAN_LIMIT})
                            </h2>
                            <p className="text-xs leading-relaxed text-amber-900">
                                You have reached the maximum of {FREE_PLAN_LIMIT} menu items on
                                the Free plan. Upgrade to Premium to add unlimited pizzas and
                                menu items.
                            </p>
                            <Link
                                href="/dashboard/vendor/billing"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-700"
                            >
                                <Crown className="h-3.5 w-3.5" />
                                <span>Upgrade to Premium</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Item Name *
                    </label>
                    <input
                        type="text"
                        required
                        disabled={limitReached}
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="e.g. Wood-Fired Margherita Pizza"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500 disabled:bg-stone-100"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium text-stone-700">
                            Category *
                        </label>
                        <select
                            disabled={limitReached}
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-orange-500 disabled:bg-stone-100"
                        >
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-stone-700">
                            Price (USD) *
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.5"
                            required
                            disabled={limitReached}
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="14.99"
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500 disabled:bg-stone-100"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Location *
                    </label>
                    <input
                        type="text"
                        required
                        disabled={limitReached}
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Gulshan, Dhaka"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500 disabled:bg-stone-100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Description *
                    </label>
                    <textarea
                        rows={3}
                        required
                        disabled={limitReached}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe crust, sauce, cheese, toppings, or size..."
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500 disabled:bg-stone-100"
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-stone-700">
                            Image URLs *
                        </label>
                        <button
                            type="button"
                            disabled={limitReached}
                            onClick={addImageField}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline disabled:opacity-50"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add Another Image</span>
                        </button>
                    </div>

                    <div className="space-y-2">
                        {imageUrls.map((url, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <input
                                    type="url"
                                    required={idx === 0}
                                    disabled={limitReached}
                                    value={url}
                                    onChange={(e) => handleImageChange(idx, e.target.value)}
                                    placeholder="https://images.unsplash.com/..."
                                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500 disabled:bg-stone-100"
                                />
                                {imageUrls.length > 1 && (
                                    <button
                                        type="button"
                                        disabled={limitReached}
                                        onClick={() => removeImageField(idx)}
                                        className="rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50"
                                        aria-label="Remove image URL"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{success}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting || limitReached}
                    className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                >
                    {submitting ? "Submitting Item..." : "Create Menu Item"}
                </button>
            </form>
        </section>
    );
}