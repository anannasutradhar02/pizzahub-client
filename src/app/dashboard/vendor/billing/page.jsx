"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
    CreditCard,
    Crown,
    CheckCircle2,
    XCircle,
    Sparkles,
    BadgeCheck,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import StripeCheckoutButton from "@/components/StripeCheckoutButton";
import { getAuthUser, setAuthSession, getAuthToken } from "@/lib/auth";

function VendorBillingContent() {
    const searchParams = useSearchParams();
    const handledRef = useRef("");

    const [user, setUser] = useState(null);
    const [confirmMessage, setConfirmMessage] = useState("");
    const [confirmError, setConfirmError] = useState("");

    const paymentStatus = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    useEffect(() => {
        function syncUser() {
            setUser(getAuthUser());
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
        if (paymentStatus !== "success") return;

        const key = `${paymentStatus}:${sessionId || "none"}`;
        if (handledRef.current === key) return;
        handledRef.current = key;

        const existing = getAuthUser() || {};
        const merged = {
            ...existing,
            subscriptionPlan: "premium",
            subscriptionTier: "premium",
            plan: "premium",
            isSubscribed: true,
        };

        const token = getAuthToken();
        if (typeof setAuthSession === "function") {
            setAuthSession({ user: merged, token });
        }

        setUser(merged);
        setConfirmError("");
        setConfirmMessage(
            "Payment completed! Your Premium plan is active on this dashboard."
        );

        if (typeof window !== "undefined") {
            window.history.replaceState({}, "", window.location.pathname);
        }
    }, [paymentStatus, sessionId]);

    const currentPlan = String(
        user?.subscriptionTier || user?.subscriptionPlan || user?.plan || "free"
    ).toLowerCase();
    const isPremium = currentPlan === "premium";

    return (
        <DashboardShell requiredRole="vendor">
            <section className="space-y-6 animate-fade-in-up">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                            <CreditCard className="h-6 w-6 text-orange-600" />
                            <span>Subscription &amp; Billing</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                            Manage your PizzaHub vendor plan and complete payments securely with
                            Stripe.
                        </p>
                    </div>

                    {isPremium && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-800">
                            <BadgeCheck className="h-4 w-4 text-amber-600" />
                            <span>Premium Vendor</span>
                        </span>
                    )}
                </div>

                {confirmMessage && (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-800">
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                        <span>{confirmMessage}</span>
                    </div>
                )}

                {confirmError && (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-medium text-rose-800">
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        <span>{confirmError}</span>
                    </div>
                )}

                {paymentStatus === "cancel" && (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm font-medium text-amber-900">
                        <XCircle className="h-5 w-5 shrink-0 text-amber-600" />
                        <span>
                            Payment was cancelled. You can try again whenever you are ready.
                        </span>
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                    <div className="card-hover-lift rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                                Free Plan
                            </h2>
                            {!isPremium && (
                                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                                    Current Plan
                                </span>
                            )}
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-stone-900 dark:text-white">
                            $0
                        </p>
                        <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
                            Basic menu listing for getting started
                        </p>
                        <ul className="mt-4 space-y-2 text-sm text-stone-700 dark:text-zinc-300">
                            <li>• Max 3 active menu items</li>
                            <li>• Basic vendor dashboard</li>
                            <li>• Customer order management</li>
                        </ul>
                    </div>

                    <div className="card-hover-lift rounded-2xl border-2 border-orange-200 bg-white p-6 shadow-sm dark:border-amber-500/40 dark:bg-zinc-900">
                        <div className="flex items-center justify-between">
                            <h2 className="flex items-center gap-1.5 text-lg font-bold text-stone-900 dark:text-white">
                                <Crown className="h-5 w-5 text-amber-500" />
                                <span>Premium Plan</span>
                            </h2>
                            {isPremium ? (
                                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                                    Active
                                </span>
                            ) : (
                                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                                    Recommended
                                </span>
                            )}
                        </div>
                        <p className="mt-2 text-3xl font-extrabold text-stone-900 dark:text-white">
                            $19{" "}
                            <span className="text-sm font-medium text-stone-500 dark:text-zinc-400">
                                / month
                            </span>
                        </p>
                        <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
                            Unlimited active items and promotional visibility
                        </p>
                        <ul className="mt-4 mb-6 space-y-2 text-sm text-stone-700 dark:text-zinc-300">
                            <li className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-orange-500" />
                                <span>Unlimited active menu items</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-orange-500" />
                                <span>Premium vendor badge</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-orange-500" />
                                <span>Featured menu placement on homepage</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-orange-500" />
                                <span>All Free plan features included</span>
                            </li>
                        </ul>

                        <div className="btn-press">
                            <StripeCheckoutButton
                                plan="premium"
                                amount={19}
                                label={
                                    isPremium
                                        ? "Manage / Renew Premium ($19)"
                                        : "Upgrade to Premium ($19)"
                                }
                            />
                        </div>
                    </div>
                </div>
            </section>
        </DashboardShell>
    );
}

export default function VendorBillingPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                    <div className="h-64 animate-pulse rounded-2xl border border-orange-100 bg-white" />
                </div>
            }
        >
            <VendorBillingContent />
        </Suspense>
    );
}