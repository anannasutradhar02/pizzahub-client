"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    PlusCircle,
    Settings,
    Crown,
    BadgeCheck,
    Sparkles,
} from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import { getAuthToken, getAuthUser } from "@/lib/auth";

const VALID_TABS = new Set(["overview", "menu", "add", "orders", "subscription"]);
const ACCEPTED_STATUSES = new Set([
    "accepted",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "out for delivery",
    "delivered",
    "completed",
]);

function VendorDashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const rawTab = searchParams.get("tab") || "overview";
    const activeTab = VALID_TABS.has(rawTab) ? rawTab : "overview";

    const [user, setUser] = useState(null);
    const [menuItems, setMenuItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");

    useEffect(() => {
        if (activeTab === "add") {
            router.replace("/dashboard/vendor/add-item");
        }
    }, [activeTab, router]);

    useEffect(() => {
        function syncUser() {
            setUser(getAuthUser());
        }
        syncUser();
        window.addEventListener("pizzahub-auth-updated", syncUser);
        window.addEventListener("storage", syncUser);

        if (activeTab === "add") {
            return () => {
                window.removeEventListener("pizzahub-auth-updated", syncUser);
                window.removeEventListener("storage", syncUser);
            };
        }

        let active = true;

        async function loadVendorData() {
            setLoading(true);
            setFetchError("");

            const apiBase = (
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
            ).replace(/\/+$/, "");
            const token = getAuthToken();
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            try {
                const fetchFirstOk = async (urls) => {
                    for (const url of urls) {
                        try {
                            const res = await fetch(url, {
                                cache: "no-store",
                                credentials: "include",
                                headers,
                            });
                            if (res.ok) return await res.json();
                        } catch {
                            // try next endpoint
                        }
                    }
                    return null;
                };

                const [menuData, ordersData] = await Promise.all([
                    fetchFirstOk([
                        `${apiBase}/api/menu/my`,
                        `${apiBase}/api/menu/vendor/mine`,
                        `${apiBase}/api/vendor/menu`,
                    ]),
                    fetchFirstOk([
                        `${apiBase}/api/orders/vendor`,
                        `${apiBase}/api/vendor/orders`,
                    ]),
                ]);

                if (!active) return;

                if (menuData) {
                    const list = Array.isArray(menuData)
                        ? menuData
                        : Array.isArray(menuData?.items)
                            ? menuData.items
                            : [];
                    setMenuItems(list);
                }

                if (ordersData) {
                    const list = Array.isArray(ordersData)
                        ? ordersData
                        : Array.isArray(ordersData?.orders)
                            ? ordersData.orders
                            : [];
                    setOrders(list);
                }

                if (!menuData && !ordersData) {
                    setFetchError("Could not sync vendor metrics right now.");
                }
            } catch {
                if (active) setFetchError("Vendor API is currently unreachable.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadVendorData();
        return () => {
            active = false;
            window.removeEventListener("pizzahub-auth-updated", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, [activeTab]);

    function setTab(nextTab) {
        if (nextTab === "add") {
            router.push("/dashboard/vendor/add-item");
            return;
        }
        if (nextTab === "subscription") {
            router.push("/dashboard/vendor/billing");
            return;
        }
        const target =
            nextTab === "overview"
                ? "/dashboard/vendor"
                : `/dashboard/vendor?tab=${nextTab}`;
        router.replace(target, { scroll: false });
    }

    const currentPlan = String(
        user?.subscriptionTier || user?.subscriptionPlan || user?.plan || "free"
    ).toLowerCase();
    const isPremium = currentPlan === "premium";

    const activeMenuCount = menuItems.filter(
        (item) =>
            item?.isActive !== false &&
            String(item?.status || "").toLowerCase() !== "rejected"
    ).length;

    const pendingOrdersCount = orders.filter(
        (o) => String(o?.status || "").toLowerCase() === "pending"
    ).length;

    const acceptedOrdersCount = orders.filter((o) =>
        ACCEPTED_STATUSES.has(String(o?.status || "").trim().toLowerCase())
    ).length;

    const headingByTab = {
        overview: `${user?.name || "Pizza Kitchen"} Dashboard`,
        menu: "My Menu Items",
        add: "Add Menu Item",
        orders: "Customer Orders",
        subscription: "Subscription Plan",
    };

    return (
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-orange-100 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-amber-400">
                            Vendor Workspace
                        </p>
                        {isPremium ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                <BadgeCheck className="h-3.5 w-3.5 text-amber-600" />
                                <span>Premium Vendor</span>
                            </span>
                        ) : (
                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                                Free Plan (Max 3 active)
                            </span>
                        )}
                    </div>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                        {headingByTab[activeTab]}
                    </h1>
                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-300">
                        Manage menu items, incoming customer orders, and kitchen subscription.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href="/dashboard/vendor/add-item"
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <PlusCircle className="h-4 w-4" />
                        <span>Add Menu Item</span>
                    </Link>
                    <Link
                        href="/dashboard/vendor/billing"
                        className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
                    >
                        <Crown className="h-4 w-4 text-amber-600" />
                        <span>{isPremium ? "Premium Active" : "Upgrade to Premium"}</span>
                    </Link>
                    <Link
                        href="/profile"
                        className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <Settings className="h-4 w-4" />
                        <span>Profile Settings</span>
                    </Link>
                </div>
            </div>

            {fetchError && (
                <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
                    {fetchError}
                </div>
            )}

            {activeTab === "overview" && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
                    <button
                        type="button"
                        onClick={() => setTab("menu")}
                        className="rounded-2xl border border-orange-100 bg-white p-5 text-left transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <p className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Total Menu Items
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-stone-900 dark:text-white">
                            {loading ? "..." : menuItems.length}
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab("menu")}
                        className="rounded-2xl border border-orange-100 bg-white p-5 text-left transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <p className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Active Menu Items
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-orange-600 dark:text-amber-400">
                            {loading
                                ? "..."
                                : isPremium
                                    ? activeMenuCount
                                    : `${activeMenuCount} / 3`}
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab("orders")}
                        className="rounded-2xl border border-orange-100 bg-white p-5 text-left transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <p className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Pending Orders
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                            {loading ? "..." : pendingOrdersCount}
                        </p>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTab("orders")}
                        className="rounded-2xl border border-orange-100 bg-white p-5 text-left transition hover:border-orange-300 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <p className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Accepted Orders
                        </p>
                        <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                            {loading ? "..." : acceptedOrdersCount}
                        </p>
                    </button>

                    <Link
                        href="/dashboard/vendor/billing"
                        className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-left transition hover:border-amber-400 dark:border-amber-500/30 dark:bg-zinc-900"
                    >
                        <p className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Current Plan
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 text-2xl font-extrabold text-stone-900 capitalize dark:text-white">
                            {isPremium && <Crown className="h-5 w-5 text-amber-500" />}
                            <span>{isPremium ? "Premium" : "Free"}</span>
                        </p>
                    </Link>
                </div>
            )}

            {activeTab === "menu" && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {loading ? (
                        <div className="col-span-full h-36 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
                    ) : menuItems.length === 0 ? (
                        <div className="col-span-full rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                            No menu items listed yet. Click Add Menu Item to create one.
                        </div>
                    ) : (
                        menuItems.map((item, idx) => (
                            <article
                                key={item?._id || item?.id || idx}
                                className="flex h-full flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <h2 className="text-lg font-bold text-stone-900 dark:text-white">
                                            {item?.itemName || item?.name || "Pizza"}
                                        </h2>
                                        <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-700 dark:bg-amber-500/15 dark:text-amber-300">
                                            ${Number(item?.price || 0).toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                                            {item?.category || "Classic"}
                                        </span>
                                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700 uppercase">
                                            {item?.status || "pending"}
                                        </span>
                                        {item?.isActive === false && (
                                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 uppercase">
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 line-clamp-2 text-sm text-stone-600 dark:text-zinc-300">
                                        {item?.description || "Freshly prepared kitchen item."}
                                    </p>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            )}

            {activeTab === "orders" && (
                <div className="space-y-3">
                    {loading ? (
                        <div className="h-32 animate-pulse rounded-2xl border border-orange-100 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
                    ) : orders.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-sm text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                            No customer orders yet.
                        </div>
                    ) : (
                        orders.map((order, idx) => (
                            <div
                                key={order?._id || order?.id || idx}
                                className="flex flex-col justify-between gap-3 rounded-2xl border border-orange-100 bg-white p-5 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div>
                                    <p className="font-bold text-stone-900 dark:text-white">
                                        {order?.itemName || "Pizza"} × {order?.quantity || 1}
                                    </p>
                                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                                        {order?.customerEmail || "Customer"}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700 uppercase dark:bg-amber-500/15 dark:text-amber-300">
                                        {order?.status || "pending"}
                                    </span>
                                    <span className="font-extrabold text-stone-900 dark:text-white">
                                        ${Number(
                                            order?.totalAmount ?? order?.totalPrice ?? order?.price ?? 0
                                        ).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {activeTab === "subscription" && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <p className="text-xs font-bold text-stone-500 uppercase dark:text-zinc-400">
                            Free Plan
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-stone-900 dark:text-white">
                            $0 / month
                        </h2>
                        <ul className="mt-3 space-y-1.5 text-sm text-stone-600 dark:text-zinc-300">
                            <li>• Max 3 active menu items</li>
                            <li>• Basic vendor dashboard</li>
                            <li>• Customer order management</li>
                        </ul>
                    </div>
                    <div className="rounded-2xl border-2 border-orange-300 bg-white p-6 dark:border-amber-500/50 dark:bg-zinc-900">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase dark:text-amber-400">
                            <Crown className="h-4 w-4" />
                            <span>Premium Plan</span>
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-stone-900 dark:text-white">
                            $19 / month
                        </h2>
                        <ul className="mt-3 space-y-1.5 text-sm text-stone-600 dark:text-zinc-300">
                            <li className="flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                                <span>Unlimited active menu items</span>
                            </li>
                            <li className="flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                                <span>Premium vendor badge</span>
                            </li>
                            <li className="flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                                <span>Featured placement on homepage</span>
                            </li>
                        </ul>
                        <Link
                            href="/dashboard/vendor/billing"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                            <Crown className="h-4 w-4" />
                            <span>
                                {isPremium ? "Manage Premium Plan" : "Upgrade to Premium"}
                            </span>
                        </Link>
                    </div>
                </div>
            )}
        </main>
    );
}

export default function VendorDashboardClient() {
    return (
        <RoleGuard allowedRoles={["vendor"]}>
            <VendorDashboardContent />
        </RoleGuard>
    );
}