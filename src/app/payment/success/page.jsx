"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Receipt } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { getAuthToken, getAuthUser } from "@/lib/auth";

function PaymentSuccessContent() {
    const searchParams = useSearchParams();
    const sessionId =
        searchParams.get("session_id") ||
        searchParams.get("tran_id") ||
        searchParams.get("reference") ||
        "";
    const [verifying, setVerifying] = useState(Boolean(sessionId));
    const [statusNote, setStatusNote] = useState(
        "Your payment has been received and your PizzaHub order is confirmed."
    );

    useEffect(() => {
        if (!sessionId) {
            setVerifying(false);
            return;
        }

        let active = true;
        async function verifySession() {
            try {
                const apiBase =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const token = getAuthToken();
                const res = await fetch(
                    `${apiBase}/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
                    {
                        cache: "no-store",
                        headers: token ? { Authorization: `Bearer ${token}` } : {},
                    }
                );
                if (res.ok && active) {
                    setStatusNote(
                        "Payment verified with the server. Your kitchen and subscription status are updated."
                    );
                }
            } catch {
                // Keep confirmed message if verification endpoint is offline
            } finally {
                if (active) setVerifying(false);
            }
        }

        verifySession();
        return () => {
            active = false;
        };
    }, [sessionId]);

    const user = getAuthUser();
    const dashboardHref =
        user?.role === "vendor"
            ? "/dashboard/vendor/subscription"
            : user?.role === "admin"
                ? "/dashboard/admin/transactions"
                : "/dashboard/customer/orders";

    return (
        <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center px-4 py-14 sm:px-6">
            <div className="w-full rounded-2xl border border-emerald-200 bg-white p-8 text-center dark:border-emerald-900/50 dark:bg-zinc-900">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                </div>

                <p className="mt-5 text-xs font-bold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                    Payment Successful
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                    Thank You for Your Payment
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                    {verifying ? "Verifying payment session..." : statusNote}
                </p>

                {sessionId && (
                    <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-[#fffaf5] px-4 py-2 text-xs font-semibold text-stone-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                        <Receipt className="h-4 w-4 text-orange-600 dark:text-amber-400" />
                        <span>Reference: {sessionId}</span>
                    </div>
                )}

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        href={dashboardHref}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <span>Go to Dashboard</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        href="/menu"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <span>Browse Menu</span>
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default function PaymentSuccessPage() {
    return (
        <RoleGuard>
            <Suspense
                fallback={
                    <main className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
                        <div className="h-72 rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
                    </main>
                }
            >
                <PaymentSuccessContent />
            </Suspense>
        </RoleGuard>
    );
}