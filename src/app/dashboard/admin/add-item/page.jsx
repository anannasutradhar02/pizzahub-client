"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    CheckCircle2,
    Link2,
    PlusCircle,
    AlertCircle,
} from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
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

function AdminAddItemContent() {
    const router = useRouter();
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
        const u = getAuthUser();
        if (u?.location) {
            setLocation((prev) => prev || String(u.location));
        }
    }, []);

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

        const numericPrice = Number(price);
        if (!itemName.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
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
                    description: description.trim() || "House specialty pizza.",
                    images: finalImages,
                    imageUrl: finalImages[0] || "",
                }),
            });

            setSuccess("Menu item created! You can approve it from Manage Menu Items.");
            setTimeout(() => {
                router.push("/dashboard/admin/menu");
            }, 700);
        } catch (err) {
            setError(err?.message || "Could not create menu item.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                        <PlusCircle className="h-6 w-6 text-orange-600" />
                        <span>Add Menu Item</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        Create a menu listing as admin. Items start as pending and can be
                        approved in Manage Menu Items.
                    </p>
                </div>

                <Link
                    href="/dashboard/admin/menu"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Manage Menu</span>
                </Link>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300">
                            Pizza / Item Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)}
                            placeholder="e.g., Smoky BBQ Chicken Pizza"
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300">
                            Category *
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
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
                        <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300">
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
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300">
                            Kitchen / Delivery Area
                        </label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g., Dhanmondi, Dhaka"
                            className="mt-1 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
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
                    <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700 dark:text-zinc-300">
                        <Link2 className="h-4 w-4 text-stone-500" />
                        <span>Fallback Image URL (if ImgBB is down)</span>
                    </label>
                    <input
                        type="url"
                        value={fallbackImageUrl}
                        onChange={(e) => setFallbackImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700 dark:text-zinc-300">
                        Description &amp; Toppings
                    </label>
                    <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Hand-stretched sourdough crust, house tomato sauce, fresh mozzarella, and toppings..."
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-3.5 py-2 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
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
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <PlusCircle className="h-4 w-4" />
                    <span>{submitting ? "Saving Item..." : "Publish Menu Item"}</span>
                </button>
            </form>
        </section>
    );
}

export default function AdminAddItemClient() {
    return (
        <RoleGuard allowedRoles={["admin"]}>
            <AdminAddItemContent />
        </RoleGuard>
    );
}