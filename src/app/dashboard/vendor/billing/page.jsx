"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Crown,
    Check,
    Sparkles,
    UtensilsCrossed,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthToken, getAuthUser, setAuthSession } from "@/lib/auth";

const FREE_LIMIT = 5;

export default function VendorBillingPage() {
    const [user, setUser] = useState(null);
    const [menuCount, setMenuCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const authUser = getAuthUser();
        setUser(authUser);

        let active = true;
        async function loadUsage() {
            setLoading(true);
            try {
                const res = await apiFetch("/api/menu/my");
                const list = Array.isArray(res?.items)
                    ? res.items
                    : Array.isArray(res?.menuItems)
                        ? res.menuItems
                        : Array.isArray(res)
                            ? res
                            : [];
                if (active) setMenuCount(list.length);
            } catch {
                if (active) setMenuCount(0);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadUsage();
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

    async function handleUpgrade() {
        setError("");
        setMessage("");
        setUpgrading(true);

        try {
            let data = null;
            try {
                data = await apiFetch("/api/subscriptions/upgrade", {
                    method: "POST",
                    body: JSON.stringify({ plan: "premium" }),
                });
            } catch {
                data = await apiFetch("/api/vendors/subscription", {
                    method: "PATCH",
                    body: JSON.stringify({ subscriptionPlan: "premium" }),
                });
            }

            const updatedUser = {
                ...(user || {}),
                ...(data?.user || {}),
                subscriptionPlan: "premium",
                subscriptionTier: "premium",
                isPremium: true,
            };

            const token = getAuthToken();
            if (token) {
                setAuthSession(token, updatedUser);
            } else if (typeof window !== "undefined") {
                window.localStorage.setItem("pizzahub_user", JSON.stringify(updatedUser));
                window.dispatchEvent(new Event("pizzahub-auth-updated"));
            }

            setUser(updatedUser);
            setMessage("Congratulations! Your vendor account is now on Premium.");
        } catch (err) {
            setError(
                err.message ||
                "Could not complete subscription upgrade. Please check your backend endpoint."
            );
        } finally {
            setUpgrading(false);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        Vendor Subscription & Billing
                    </span>
                    <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                        <Crown className="h-6 w-6 text-amber-500" />
                        <span>
                            Current Plan: {isPremium ? "Premium" : "Free"}
                        </span>
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        {isPremium
                            ? "You have unlimited menu listings and priority vendor visibility."
                            : `Free vendors can list up to ${FREE_LIMIT} menu items. Upgrade to Premium for unlimited items.`}
                    </p>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-orange-50/60 px-4 py-3 text-right">
                    <p className="flex items-center justify-end gap-1.5 text-xs font-semibold text-stone-600">
                        <UtensilsCrossed className="h-3.5 w-3.5 text-orange-600" />
                        <span>Menu Item Usage</span>
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-stone-900">
                        {loading
                            ? "..."
                            : isPremium
                                ? `${menuCount} / Unlimited`
                                : `${menuCount} / ${FREE_LIMIT}`}
                    </p>
                </div>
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

            <div className="grid gap-6 md:grid-cols-2">
                <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-stone-900">Free Plan</h2>
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                                $0 / month
                            </span>
                        </div>

                        <ul className="space-y-2.5 text-sm text-stone-600">
                            <li className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-emerald-600" />
                                <span>Up to {FREE_LIMIT} menu items</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-emerald-600" />
                                <span>Accept or cancel customer orders</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-emerald-600" />
                                <span>Admin menu approval workflow</span>
                            </li>
                        </ul>
                    </div>

                    <div className="mt-6">
                        <button
                            type="button"
                            disabled
                            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-sm font-semibold text-stone-500"
                        >
                            {isPremium ? "Included in Account" : "Current Active Plan"}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border-2 border-orange-500 bg-white p-6 shadow-sm">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-xl font-bold text-stone-900">
                                <Sparkles className="h-5 w-5 text-orange-600" />
                                <span>Premium Plan</span>
                            </h2>
                            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                                $19 / month
                            </span>
                        </div>

                        <ul className="space-y-2.5 text-sm text-stone-700">
                            <li className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-orange-600" />
                                <span>
                                    <strong>Unlimited</strong> menu items
                                </span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-orange-600" />
                                <span>Full order management & status tracking</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Check className="h-4 w-4 text-orange-600" />
                                <span>Best for growing pizza kitchens</span>
                            </li>
                        </ul>
                    </div>

                    <div className="mt-6">
                        {isPremium ? (
                            <button
                                type="button"
                                disabled
                                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white"
                            >
                                Premium Plan Active
                            </button>
                        ) : (
                            <button
                                type="button"
                                disabled={upgrading}
                                onClick={handleUpgrade}
                                className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
                            >
                                {upgrading ? "Upgrading..." : "Upgrade to Premium"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}