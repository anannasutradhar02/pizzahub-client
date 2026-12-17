"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserCog, CheckCircle2, AlertCircle, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthToken, getAuthUser, setAuthSession } from "@/lib/auth";

export default function ProfileSettingsPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [name, setName] = useState("");
    const [image, setImage] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const authUser = getAuthUser();
        if (!authUser) {
            router.replace("/login?redirect=/profile");
            return;
        }

        setUser(authUser);
        setName(authUser.name || "");
        setImage(authUser.image || "");
        setBusinessName(authUser.businessName || "");
    }, [router]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name.trim()) {
            setError("Full name is required.");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                name: name.trim(),
                image: image.trim(),
            };

            if (user?.role === "vendor") {
                payload.businessName = businessName.trim();
            }

            const data = await apiFetch("/api/auth/profile", {
                method: "PATCH",
                body: JSON.stringify(payload),
            });

            const updatedUser = {
                ...user,
                ...(data?.user || payload),
                role: user.role,
                subscriptionPlan: user.subscriptionPlan,
                subscriptionTier: user.subscriptionTier,
            };

            const token = getAuthToken();
            if (token) {
                setAuthSession(token, updatedUser);
            }
            if (typeof window !== "undefined") {
                window.localStorage.setItem("pizzahub_user", JSON.stringify(updatedUser));
                window.dispatchEvent(new Event("pizzahub-auth-updated"));
            }

            setUser(updatedUser);
            setSuccess("Profile settings updated successfully.");
        } catch (err) {
            setError(err.message || "Could not update profile settings.");
        } finally {
            setSaving(false);
        }
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-2xl space-y-4">
                <div className="h-10 w-48 animate-pulse rounded-xl bg-stone-200" />
                <div className="h-72 animate-pulse rounded-2xl border border-orange-100 bg-white" />
            </div>
        );
    }

    return (
        <section className="mx-auto max-w-2xl space-y-6">
            <div>
                <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight text-stone-900">
                    <UserCog className="h-7 w-7 text-orange-600" />
                    <span>Profile Settings</span>
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Update your personal details and profile image. Account role and
                    subscription plan cannot be self-modified.
                </p>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                {image ? (
                    <img
                        src={image}
                        alt={name || "Profile"}
                        className="h-16 w-16 rounded-full border border-orange-200 object-cover"
                    />
                ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-xl font-bold text-orange-700">
                        {(name || user.email || "U").charAt(0).toUpperCase()}
                    </div>
                )}

                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-bold text-stone-900">
                        {user.name || "PizzaHub User"}
                    </h2>
                    <p className="truncate text-sm text-stone-500">{user.email}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="rounded-full bg-orange-50 px-2.5 py-0.5 capitalize text-orange-700">
                            Role: {user.role || "customer"}
                        </span>
                        {user.role === "vendor" && (
                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 capitalize text-stone-700">
                                Plan: {user.subscriptionPlan || user.subscriptionTier || "free"}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700">
                        Profile Image URL (Optional)
                    </label>
                    <input
                        type="url"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        placeholder="https://i.ibb.co/..."
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                    />
                </div>

                {user.role === "vendor" && (
                    <div>
                        <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                            <Store className="h-4 w-4 text-orange-600" />
                            <span>Restaurant / Business Name</span>
                        </label>
                        <input
                            type="text"
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="Your pizza shop name"
                            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                )}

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
                    disabled={saving}
                    className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                >
                    {saving ? "Saving Changes..." : "Save Profile Changes"}
                </button>
            </form>
        </section>
    );
}