"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Receipt,
    Search,
    DollarSign,
    CheckCircle2,
    Clock,
    AlertCircle,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

const PAID_STATUSES = new Set(["paid", "completed", "succeeded", "complete"]);
const PENDING_STATUSES = new Set(["pending", "processing", "unpaid", "open"]);
const EXCLUDED_REVENUE_STATUSES = new Set([
    "failed",
    "cancelled",
    "canceled",
    "refunded",
]);

function getTxBadge(status) {
    const s = String(status || "paid").toLowerCase();
    if (PAID_STATUSES.has(s)) {
        return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }
    if (EXCLUDED_REVENUE_STATUSES.has(s)) {
        return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200";
}

function formatDate(val) {
    if (!val) return "Recent";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function getTxAmount(tx) {
    const candidates = [
        tx?.amount,
        tx?.totalAmount,
        tx?.totalPrice,
        tx?.total,
        tx?.price,
    ];
    for (const raw of candidates) {
        if (raw === undefined || raw === null || raw === "") continue;
        const val = Number(raw);
        if (Number.isFinite(val) && val > 0) return val;
    }
    if (typeof tx?.amount_total === "number" && Number.isFinite(tx.amount_total)) {
        return tx.amount_total / 100;
    }
    return 0;
}

function extractTransactions(data) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== "object") return [];
    if (Array.isArray(data.transactions)) return data.transactions;
    if (Array.isArray(data.items)) return data.items;
    if (Array.isArray(data.payments)) return data.payments;
    if (data.data && typeof data.data === "object") {
        if (Array.isArray(data.data.transactions)) return data.data.transactions;
        if (Array.isArray(data.data.items)) return data.data.items;
        if (Array.isArray(data.data.payments)) return data.data.payments;
    }
    return [];
}

export default function AdminTransactionsPage() {
    const [transactions, setTransactions] = useState([]);
    const [serverSummary, setServerSummary] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadTransactions() {
            setLoading(true);
            setError("");
            try {
                let data;
                try {
                    data = await apiFetch("/api/admin/transactions");
                } catch {
                    data = await apiFetch("/api/transactions");
                }
                const list = extractTransactions(data);
                if (active) {
                    setTransactions(list);
                    setServerSummary(
                        data?.summary && typeof data.summary === "object"
                            ? data.summary
                            : null
                    );
                }
            } catch (err) {
                if (active) {
                    setError(err?.message || "Could not load transactions.");
                    setTransactions([]);
                    setServerSummary(null);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadTransactions();
        return () => {
            active = false;
        };
    }, []);

    const filteredTransactions = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return transactions;
        return transactions.filter((tx) => {
            const id = String(
                tx?._id ||
                tx?.id ||
                tx?.transactionId ||
                tx?.stripeSessionId ||
                tx?.sessionId ||
                ""
            ).toLowerCase();
            const user = String(
                tx?.userName ||
                tx?.vendorName ||
                tx?.userEmail ||
                tx?.vendorEmail ||
                tx?.email ||
                ""
            ).toLowerCase();
            const plan = String(
                tx?.plan || tx?.subscriptionPlan || tx?.type || ""
            ).toLowerCase();
            return id.includes(q) || user.includes(q) || plan.includes(q);
        });
    }, [transactions, search]);

    const summary = useMemo(() => {
        let totalAmount = 0;
        let paidCount = 0;
        let pendingCount = 0;

        transactions.forEach((tx) => {
            const st = String(
                tx?.status || tx?.paymentStatus || tx?.payment_status || "paid"
            ).toLowerCase();
            const amt = getTxAmount(tx);

            if (PAID_STATUSES.has(st)) {
                totalAmount += amt;
                paidCount += 1;
            } else if (PENDING_STATUSES.has(st)) {
                pendingCount += 1;
            }
        });

        return {
            totalAmount:
                typeof serverSummary?.revenue === "number"
                    ? serverSummary.revenue
                    : totalAmount,
            count:
                typeof serverSummary?.totalTransactions === "number"
                    ? serverSummary.totalTransactions
                    : transactions.length,
            paidCount:
                typeof serverSummary?.paidTransactions === "number"
                    ? serverSummary.paidTransactions
                    : paidCount,
            pendingCount:
                typeof serverSummary?.pendingTransactions === "number"
                    ? serverSummary.pendingTransactions
                    : pendingCount,
        };
    }, [transactions, serverSummary]);

    return (
        <DashboardShell requiredRole="admin">
            <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                            <Receipt className="h-6 w-6 text-orange-600" />
                            <span>Transactions</span>
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Track vendor subscription payments and platform billing records.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search user, plan, or ID..."
                            className="w-full rounded-xl border border-stone-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Total Revenue
                            </span>
                            <DollarSign className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : `$${summary.totalAmount.toFixed(2)}`}
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                            Across {loading ? "..." : summary.count} transactions
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Completed / Paid
                            </span>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : summary.paidCount}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase text-stone-500">
                                Pending
                            </span>
                            <Clock className="h-4 w-4 text-amber-600" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-stone-900">
                            {loading ? "..." : summary.pendingCount}
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-16 animate-pulse rounded-2xl border border-orange-100 bg-white"
                            />
                        ))}
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-stone-600">
                        No transactions found.
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-stone-100 text-left text-sm">
                            <thead className="bg-orange-50/50 text-xs font-semibold uppercase text-stone-600">
                                <tr>
                                    <th className="px-4 py-3.5">Reference</th>
                                    <th className="px-4 py-3.5">User / Vendor</th>
                                    <th className="px-4 py-3.5">Plan / Type</th>
                                    <th className="px-4 py-3.5">Date</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {filteredTransactions.map((tx, idx) => {
                                    const id =
                                        tx?._id ||
                                        tx?.id ||
                                        tx?.transactionId ||
                                        tx?.stripeSessionId ||
                                        tx?.sessionId ||
                                        idx;
                                    const rowKey = `${String(id)}-${idx}`;
                                    const refStr = String(id);
                                    const userLabel =
                                        tx?.userName ||
                                        tx?.vendorName ||
                                        tx?.userEmail ||
                                        tx?.vendorEmail ||
                                        tx?.email ||
                                        "User";
                                    const planLabel =
                                        tx?.plan ||
                                        tx?.subscriptionPlan ||
                                        tx?.type ||
                                        "Subscription";
                                    const status = String(
                                        tx?.status ||
                                        tx?.paymentStatus ||
                                        tx?.payment_status ||
                                        "paid"
                                    ).toLowerCase();
                                    const amount = getTxAmount(tx);

                                    return (
                                        <tr key={rowKey} className="hover:bg-stone-50/70">
                                            <td className="px-4 py-3.5 font-mono text-xs text-stone-600">
                                                #{refStr.slice(-8)}
                                            </td>
                                            <td className="px-4 py-3.5 font-semibold text-stone-900">
                                                {userLabel}
                                            </td>
                                            <td className="px-4 py-3.5 capitalize text-stone-700">
                                                {planLabel}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs text-stone-500">
                                                {formatDate(tx?.createdAt || tx?.date || tx?.paidAt)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getTxBadge(
                                                        status
                                                    )}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-extrabold text-stone-900">
                                                ${amount.toFixed(2)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </DashboardShell>
    );
}