"use client";

import { useState } from "react";
import { CreditCard, Loader2, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

export default function StripeCheckoutButton({
    plan = "premium",
    amount = 19,
    label = "Pay with Stripe",
    endpoint = "/api/payments/create-checkout-session",
    extraPayload = {},
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleCheckout() {
        if (loading) return;
        setError("");
        setLoading(true);

        try {
            const user = getAuthUser();
            const numericAmount = Number(amount);
            const safeAmount =
                Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 19;

            const res = await apiFetch(endpoint, {
                method: "POST",
                body: JSON.stringify({
                    plan,
                    amount: safeAmount,
                    email: user?.email || "",
                    userId: user?._id || user?.id || "",
                    ...extraPayload,
                }),
            });

            const checkoutUrl =
                res?.url ||
                res?.checkoutUrl ||
                res?.sessionUrl ||
                res?.session?.url ||
                res?.data?.url;

            if (!checkoutUrl) {
                throw new Error("Stripe checkout URL was not returned by server.");
            }

            window.location.href = checkoutUrl;
        } catch (err) {
            setError(err?.message || "Could not start Stripe checkout.");
            setLoading(false);
        }
    }

    return (
        <div className="space-y-2">
            <button
                type="button"
                disabled={loading}
                onClick={handleCheckout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
            >
                {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <CreditCard className="h-4 w-4" />
                )}
                <span>{loading ? "Redirecting to Stripe..." : label}</span>
            </button>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
}