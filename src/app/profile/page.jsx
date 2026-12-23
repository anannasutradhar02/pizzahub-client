"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Save, ShieldCheck, User } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import {
    getAuthToken,
    getAuthUser,
    setAuthSession,
} from "@/lib/auth";

function ProfileSettingsForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("customer");
    const [avatar, setAvatar] = useState("");
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const current = getAuthUser();
        if (!current) return;
        setName(current.name || "");
        setEmail(current.email || "");
        setRole(current.role || "customer");
        setAvatar(current.avatar || current.profileImage || current.image || "");
        setAvatarFailed(false);
        setPhone(current.phone || "");
        setAddress(current.address || "");
    }, []);

    function syncSessionAndNavbar(userObj, token) {
        setAuthSession({ user: userObj, token: token || undefined });
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("pizzahub-auth-updated"));
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (saving) return;

        setSaving(true);
        setMessage("");
        setError("");

        const latestUser = getAuthUser() || {};
        const trimmedName = name.trim();
        const trimmedAvatar = avatar.trim();
        const trimmedPhone = phone.trim();
        const trimmedAddress = address.trim();

        const updatedUser = {
            ...latestUser,
            name: trimmedName || email,
            email: latestUser.email || email,
            role: latestUser.role || role,
            avatar: trimmedAvatar,
            profileImage: trimmedAvatar,
            phone: trimmedPhone,
            address: trimmedAddress,
        };

        const apiBase = (
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
        ).replace(/\/+$/, "");
        const token = getAuthToken();

        try {
            if (token) {
                const res = await fetch(`${apiBase}/api/users/profile`, {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        name: updatedUser.name,
                        avatar: trimmedAvatar,
                        phone: trimmedPhone,
                        address: trimmedAddress,
                    }),
                });

                const data = await res.json().catch(() => ({}));

                if (res.ok) {
                    const serverUser =
                        data?.user && typeof data.user === "object"
                            ? data.user
                            : data && typeof data === "object"
                                ? data
                                : {};
                    const mergedUser = {
                        ...updatedUser,
                        ...serverUser,
                        role: latestUser.role || serverUser.role || role,
                    };
                    syncSessionAndNavbar(mergedUser, token);
                    setMessage("Profile settings updated.");
                    return;
                }

                if (res.status === 401 || res.status === 403) {
                    setError(
                        data?.message || "Session expired or unauthorized. Please sign in again."
                    );
                    return;
                }
            }

            syncSessionAndNavbar(updatedUser, token);
            setMessage("Profile saved locally and synced with Navbar.");
        } catch {
            syncSessionAndNavbar(updatedUser, token);
            setMessage("API unreachable — profile saved locally.");
        } finally {
            setSaving(false);
        }
    }

    const showAvatar = Boolean(avatar.trim()) && !avatarFailed;

    return (
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
            <div className="mb-8">
                <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                    Account Preferences
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                    Profile Settings
                </h1>
                <p className="mt-2 text-sm text-stone-600 dark:text-zinc-300">
                    Update your display name, profile image URL, phone number, and default
                    delivery address.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="rounded-2xl border border-orange-100 bg-white p-6 md:col-span-4 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-col items-center text-center">
                        {showAvatar ? (
                            <img
                                src={avatar.trim()}
                                alt={name || "User avatar"}
                                onError={() => setAvatarFailed(true)}
                                className="h-24 w-24 rounded-full border-2 border-orange-200 object-cover dark:border-zinc-700"
                            />
                        ) : (
                            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-zinc-800 dark:text-amber-400">
                                <User className="h-10 w-10" />
                            </div>
                        )}

                        <h2 className="mt-4 text-lg font-bold text-stone-900 dark:text-white">
                            {name || "PizzaHub Member"}
                        </h2>
                        <p className="text-xs text-stone-500 dark:text-zinc-400">
                            {email || "No email on file"}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 uppercase dark:bg-amber-500/15 dark:text-amber-300">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>{role}</span>
                        </span>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-2xl border border-orange-100 bg-white p-6 md:col-span-8 dark:border-zinc-800 dark:bg-zinc-900"
                >
                    {message && (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{message}</span>
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-300">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            Full Name
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            Email Address
                        </label>
                        <input
                            type="email"
                            disabled
                            value={email}
                            className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-stone-200 bg-stone-100 px-4 py-2.5 text-sm text-stone-500 dark:border-zinc-800 dark:bg-zinc-800/70 dark:text-zinc-400"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                            Profile Image URL
                        </label>
                        <input
                            type="url"
                            value={avatar}
                            onChange={(e) => {
                                setAvatar(e.target.value);
                                setAvatarFailed(false);
                            }}
                            placeholder="https://example.com/avatar.jpg"
                            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+880 17..."
                                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wide text-stone-700 uppercase dark:text-zinc-300">
                                Default Delivery Address
                            </label>
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Street, Area, City"
                                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#fffaf5] px-4 py-2.5 text-sm text-stone-900 outline-none focus:border-orange-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                        >
                            <Save className="h-4 w-4" />
                            <span>{saving ? "Saving..." : "Save Changes"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function ProfilePage() {
    return (
        <RoleGuard>
            <ProfileSettingsForm />
        </RoleGuard>
    );
}