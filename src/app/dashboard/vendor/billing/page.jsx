"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CreditCard, RefreshCw, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

function BillingContent() {
    const searchParams = useSearchParams();
    const statusParam = searchParams.get("status");

    const [user, setUser] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [error, setError] = useState("");

    async function loadTransactions() {
        setLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/billing/transactions");
            setTransactions(Array.isArray(data?.transactions) ? data.transactions : []);
        } catch (err) {
            setError(err.message || "Could not load billing transactions.");
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        setUser(getAuthUser());
        loadTransactions();
    }, []);

    async function handleUpgrade() {
        setCheckoutLoading(true);
        setError("");
        try {
            const data = await apiFetch("/api/billing/create-checkout-session", {
                method: "POST",
            });
            if (data?.url) {
                window.location.href = data.url;
            } else {
                setError("Checkout URL was not returned by server.");
            }
        } catch (err) {
            setError(err.message || "Could not start Stripe checkout.");
        } finally {
            setCheckoutLoading(false);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Vendor Billing
                    </h1>
                    <p className="text-sm text-stone-600">
                        Manage Premium subscription via Stripe and review payment history.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={loadTransactions}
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
                        <span>Menu</span>
                    </Link>
                </div>
            </div>

            {statusParam === "success" && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    Checkout completed. Webhook updates may take a few seconds to reflect in your tier.
                </div>
            )}

            {statusParam === "cancelled" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Checkout was cancelled. No charge was made.
                </div>
            )}

            <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                        Current Tier: {user?.subscriptionTier || "free"}
                    </p>
                    <h2 className="text-xl font-bold text-stone-900">
                        PizzaHub Vendor Premium
                    </h2>
                    <p className="text-sm text-stone-600">
                        Priority visibility and subscription billing through Stripe Checkout.
                    </p>
                </div>

                {user?.role === "vendor" && (
                    <button
                        type="button"
                        disabled={checkoutLoading}
                        onClick={handleUpgrade}
                        className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                    >
                        <CreditCard className="h-4 w-4" />
                        <span>{checkoutLoading ? "Redirecting..." : "Upgrade to Premium"}</span>
                    </button>
                )}
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <div className="border-b border-stone-100 px-5 py-3.5">
                    <h3 className="font-semibold text-stone-900">Transaction History</h3>
                </div>

                {loading ? (
                    <div className="p-6 text-sm text-stone-500">Loading transactions...</div>
                ) : transactions.length === 0 ? (
                    <div className="p-6 text-sm text-stone-500">No transactions found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-stone-100 bg-stone-50 text-xs uppercase text-stone-500">
                                <tr>
                                    <th className="px-5 py-3">Plan</th>
                                    <th className="px-5 py-3">Vendor</th>
                                    <th className="px-5 py-3">Amount</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {transactions.map((tx) => (
                                    <tr key={tx._id || tx.stripeSessionId}>
                                        <td className="px-5 py-3 font-medium capitalize text-stone-900">
                                            {tx.plan || "premium"}
                                        </td>
                                        <td className="px-5 py-3 text-stone-600">
                                            {tx.vendorEmail || tx.vendorId || "-"}
                                        </td>
                                        <td className="px-5 py-3 font-semibold text-stone-900">
                                            {String(tx.currency || "usd").toUpperCase()}{" "}
                                            {Number(tx.amount ?? 0).toFixed(2)}
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                {tx.status || "paid"}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-stone-500">
                                            {tx.createdAt
                                                ? new Date(tx.createdAt).toLocaleDateString()
                                                : "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

export default function VendorBillingPage() {
    return (
        <Suspense
            fallback={
                <div className="h-48 animate-pulse rounded-2xl border border-stone-200 bg-white" />
            }
        >
            <BillingContent />
        </Suspense>
    );
}