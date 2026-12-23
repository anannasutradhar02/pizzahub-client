"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw, XCircle } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { getAuthUser } from "@/lib/auth";

function PaymentCancelContent() {
    const user = getAuthUser();
    const retryHref =
        user?.role === "vendor" ? "/dashboard/vendor/subscription" : "/menu";

    return (
        <main className="mx-auto flex min-h-[65vh] max-w-2xl items-center px-4 py-14 sm:px-6">
            <div className="w-full rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-900/50 dark:bg-zinc-900">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                    <XCircle className="h-8 w-8" />
                </div>

                <p className="mt-5 text-xs font-bold tracking-wider text-rose-600 uppercase dark:text-rose-400">
                    Payment Cancelled
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                    Checkout Was Not Completed
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                    No charge was made. You can return to your order or subscription plan
                    whenever you are ready.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        href={retryHref}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <RotateCcw className="h-4 w-4" />
                        <span>Try Again</span>
                    </Link>
                    <Link
                        href="/menu"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Browse Menu</span>
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default function PaymentCancelPage() {
    return (
        <RoleGuard>
            <PaymentCancelContent />
        </RoleGuard>
    );
}