"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Trash2, RefreshCw, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";

const STATUS_BADGE = {
    approved: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-800",
    rejected: "bg-red-100 text-red-800",
};

export default function VendorMenuPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [itemName, setItemName] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("classic");
    const [location, setLocation] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [description, setDescription] = useState("");

    async function loadMyMenu() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/menu/vendor/mine");
            setItems(Array.isArray(data?.items) ? data.items : []);
        } catch (err) {
            setError(err.message || "Could not load your menu items.");
            setItems([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMyMenu();
    }, []);

    async function handleCreate(e) {
        e.preventDefault();
        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            const data = await apiFetch("/api/menu", {
                method: "POST",
                body: JSON.stringify({
                    itemName: itemName.trim(),
                    price: Number(price),
                    category,
                    location: location.trim(),
                    imageUrl: imageUrl.trim(),
                    description: description.trim(),
                }),
            });

            if (data?.item) {
                setItems((prev) => [data.item, ...prev]);
            } else {
                await loadMyMenu();
            }

            setItemName("");
            setPrice("");
            setLocation("");
            setImageUrl("");
            setDescription("");
            setSuccess("Menu item submitted with pending status for admin approval.");
        } catch (err) {
            setError(err.message || "Could not create menu item.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(id) {
        setError("");
        try {
            await apiFetch(`/api/menu/${id}`, { method: "DELETE" });
            setItems((prev) => prev.filter((item) => (item._id || item.id) !== id));
        } catch (err) {
            setError(err.message || "Could not delete menu item.");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Vendor Menu Management
                    </h1>
                    <p className="text-sm text-stone-600">
                        Create new pizzas (submitted as pending) and manage your existing items.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={loadMyMenu}
                        className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>Refresh</span>
                    </button>
                    <Link
                        href="/"
                        className="flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Public Menu</span>
                    </Link>
                </div>
            </div>

            <form
                onSubmit={handleCreate}
                className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:grid-cols-2"
            >
                <h2 className="text-lg font-semibold text-stone-900 sm:col-span-2">
                    Add New Menu Item
                </h2>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Item Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="BBQ Chicken Supreme"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Price (USD) *
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="14.99"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Category *
                    </label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    >
                        <option value="classic">Classic</option>
                        <option value="meat">Meat</option>
                        <option value="veggie">Veggie</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Location
                    </label>
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Dhaka"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-stone-700">
                        Image URL
                    </label>
                    <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://example.com/pizza.jpg"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-stone-700">
                        Description *
                    </label>
                    <textarea
                        rows={2}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Toppings, crust style, and ingredients..."
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                {error && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700 sm:col-span-2">
                        {success}
                    </p>
                )}

                <div className="sm:col-span-2">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                    >
                        <PlusCircle className="h-4 w-4" />
                        <span>{submitting ? "Submitting..." : "Add Menu Item"}</span>
                    </button>
                </div>
            </form>

            <div className="space-y-3">
                <h2 className="text-lg font-semibold text-stone-900">Your Menu Items</h2>

                {loading ? (
                    <div className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white" />
                ) : items.length === 0 ? (
                    <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
                        You haven&apos;t added any menu items yet.
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((item) => {
                            const id = item._id || item.id;
                            const status = String(item.status || "pending").toLowerCase();
                            const badge = STATUS_BADGE[status] || "bg-stone-100 text-stone-800";

                            return (
                                <article
                                    key={id}
                                    className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold text-stone-900">
                                                {item.itemName}
                                            </h3>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badge}`}
                                            >
                                                {status}
                                            </span>
                                        </div>
                                        <p className="text-xs uppercase text-stone-500">
                                            {item.category} {item.location ? `• ${item.location}` : ""}
                                        </p>
                                        <p className="text-sm text-stone-600">{item.description}</p>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                                        <span className="font-bold text-orange-600">
                                            ${Number(item.price ?? 0).toFixed(2)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(id)}
                                            className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}