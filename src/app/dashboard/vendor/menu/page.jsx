"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    UtensilsCrossed,
    PlusCircle,
    Pencil,
    Trash2,
    MapPin,
    AlertCircle,
    CheckCircle2,
    X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const CATEGORIES = [
    "Classic Pizzas",
    "Vegetarian Pizzas",
    "Meat Lovers",
    "Specialty / Gourmet Pizzas",
    "Sides & Appetizers",
    "Beverages & Desserts",
];

function getApprovalBadge(status) {
    const s = String(status || "pending").toLowerCase();
    if (s === "approved") {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (s === "rejected") {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
}

function getItemImage(item) {
    if (Array.isArray(item?.images) && item.images.length > 0) {
        return item.images[0];
    }
    return item?.imageUrl || item?.image || "";
}

export default function VendorMenuPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [editingItem, setEditingItem] = useState(null);
    const [editName, setEditName] = useState("");
    const [editCategory, setEditCategory] = useState(CATEGORIES[0]);
    const [editPrice, setEditPrice] = useState("");
    const [editLocation, setEditLocation] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const [busyId, setBusyId] = useState("");

    async function loadMyItems() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/menu/my");
            const list = Array.isArray(data?.items)
                ? data.items
                : Array.isArray(data?.menuItems)
                    ? data.menuItems
                    : Array.isArray(data)
                        ? data
                        : [];
            setItems(list);
        } catch (err) {
            setError(err.message || "Could not load your menu items.");
            setItems([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMyItems();
    }, []);

    function openEditModal(item) {
        setEditingItem(item);
        setEditName(item.itemName || "");
        setEditCategory(item.category || CATEGORIES[0]);
        setEditPrice(String(item.price ?? ""));
        setEditLocation(item.location || "");
        setEditDescription(item.description || "");
        setError("");
        setMessage("");
    }

    async function handleSaveEdit(e) {
        e.preventDefault();
        if (!editingItem) return;

        const id = editingItem._id || editingItem.id;
        const numericPrice = Number(editPrice);

        if (
            !editName.trim() ||
            !editLocation.trim() ||
            Number.isNaN(numericPrice) ||
            numericPrice <= 0
        ) {
            setError("Please provide valid item name, location, and price.");
            return;
        }

        setSavingEdit(true);
        setError("");
        setMessage("");
        try {
            const updatedPayload = {
                itemName: editName.trim(),
                category: editCategory,
                price: numericPrice,
                location: editLocation.trim(),
                description: editDescription.trim(),
            };

            await apiFetch(`/api/menu/${id}`, {
                method: "PATCH",
                body: JSON.stringify(updatedPayload),
            });

            setItems((prev) =>
                prev.map((item) =>
                    (item._id || item.id) === id ? { ...item, ...updatedPayload } : item
                )
            );
            setMessage("Menu item updated successfully.");
            setEditingItem(null);
        } catch (err) {
            setError(err.message || "Could not update menu item.");
        } finally {
            setSavingEdit(false);
        }
    }

    async function handleToggleActive(item) {
        const id = item._id || item.id;
        const nextActive = item.isActive === false ? true : false;

        setBusyId(id);
        setError("");
        setMessage("");
        try {
            await apiFetch(`/api/menu/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ isActive: nextActive }),
            });

            setItems((prev) =>
                prev.map((row) =>
                    (row._id || row.id) === id ? { ...row, isActive: nextActive } : row
                )
            );
            setMessage(`Item marked as ${nextActive ? "Active" : "Inactive"}.`);
        } catch (err) {
            setError(err.message || "Could not change active status.");
        } finally {
            setBusyId("");
        }
    }

    async function handleDelete(item) {
        const id = item._id || item.id;
        setBusyId(id);
        setError("");
        setMessage("");
        try {
            await apiFetch(`/api/menu/${id}`, {
                method: "DELETE",
            });

            setItems((prev) => prev.filter((row) => (row._id || row.id) !== id));
            setMessage("Menu item deleted successfully.");
        } catch (err) {
            setError(err.message || "Could not delete menu item.");
        } finally {
            setBusyId("");
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <UtensilsCrossed className="h-6 w-6 text-orange-600" />
                        <span>My Menu Items</span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Edit item details, toggle active/inactive availability, or remove
                        items.
                    </p>
                </div>

                <Link
                    href="/dashboard/vendor/add-item"
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                    <PlusCircle className="h-4 w-4" />
                    <span>Add Menu Item</span>
                </Link>
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {message && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{message}</span>
                </div>
            )}

            {loading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-72 animate-pulse rounded-2xl border border-orange-100 bg-white"
                        />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
                    <p className="text-base font-semibold text-stone-800">
                        You haven&apos;t added any menu items yet
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                        Create your first pizza listing so customers can discover and order
                        it after approval.
                    </p>
                    <Link
                        href="/dashboard/vendor/add-item"
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                        <PlusCircle className="h-4 w-4" />
                        <span>Add First Item</span>
                    </Link>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => {
                        const id = item._id || item.id;
                        const img = getItemImage(item);
                        const approval = String(item.status || "pending").toLowerCase();
                        const isActive = item.isActive !== false;

                        return (
                            <article
                                key={id}
                                className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm"
                            >
                                <div>
                                    <div className="h-40 w-full overflow-hidden bg-orange-50">
                                        {img ? (
                                            <img
                                                src={img}
                                                alt={item.itemName || "Menu Item"}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-xs text-stone-400">
                                                No Image
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2 p-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getApprovalBadge(
                                                    approval
                                                )}`}
                                            >
                                                {approval}
                                            </span>
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${isActive
                                                        ? "bg-stone-100 text-stone-800"
                                                        : "bg-stone-200 text-stone-600"
                                                    }`}
                                            >
                                                {isActive ? "Active" : "Inactive"}
                                            </span>
                                        </div>

                                        <div className="flex items-start justify-between gap-2">
                                            <h2 className="line-clamp-1 text-base font-bold text-stone-900">
                                                {item.itemName || "Pizza Item"}
                                            </h2>
                                            <span className="shrink-0 text-sm font-extrabold text-orange-600">
                                                ${Number(item.price ?? 0).toFixed(2)}
                                            </span>
                                        </div>

                                        <p className="text-xs text-stone-500">
                                            {item.category || "Pizza"}
                                        </p>

                                        {item.location && (
                                            <p className="flex items-center gap-1 text-xs text-stone-600">
                                                <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                                                <span className="truncate">{item.location}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 p-3.5">
                                    <button
                                        type="button"
                                        disabled={busyId === id}
                                        onClick={() => openEditModal(item)}
                                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        <span>Edit</span>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busyId === id}
                                        onClick={() => handleToggleActive(item)}
                                        className="inline-flex flex-1 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 disabled:opacity-50"
                                    >
                                        {busyId === id
                                            ? "..."
                                            : isActive
                                                ? "Deactivate"
                                                : "Activate"}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busyId === id}
                                        onClick={() => handleDelete(item)}
                                        className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100 disabled:opacity-50"
                                        aria-label="Delete menu item"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {editingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-lg rounded-2xl border border-orange-100 bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                            <h2 className="text-lg font-bold text-stone-900">
                                Edit Menu Item
                            </h2>
                            <button
                                type="button"
                                onClick={() => setEditingItem(null)}
                                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-stone-700">
                                    Item Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-semibold text-stone-700">
                                        Category *
                                    </label>
                                    <select
                                        value={editCategory}
                                        onChange={(e) => setEditCategory(e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
                                    >
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-stone-700">
                                        Price (USD) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.5"
                                        required
                                        value={editPrice}
                                        onChange={(e) => setEditPrice(e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-stone-700">
                                    Location *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editLocation}
                                    onChange={(e) => setEditLocation(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-stone-700">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                    className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingEdit}
                                    className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                                >
                                    {savingEdit ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}