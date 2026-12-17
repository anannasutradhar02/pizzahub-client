"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    ShoppingBag,
    UtensilsCrossed,
    PlusCircle,
    ClipboardList,
    CreditCard,
    Users,
    CheckSquare,
    Receipt,
    UserCog,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import { clearAuthSession, getAuthUser } from "@/lib/auth";

const ROLE_LINKS = {
    customer: [
        { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/customer/orders", label: "My Orders", icon: ShoppingBag },
        { href: "/profile", label: "Profile Settings", icon: UserCog },
    ],
    vendor: [
        { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/vendor/menu", label: "My Menu Items", icon: UtensilsCrossed },
        { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: PlusCircle },
        { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ClipboardList },
        { href: "/dashboard/vendor/billing", label: "Subscription", icon: CreditCard },
        { href: "/profile", label: "Profile Settings", icon: UserCog },
    ],
    admin: [
        { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
        { href: "/dashboard/admin/menu", label: "Manage Menu Items", icon: CheckSquare },
        { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
        { href: "/profile", label: "Profile Settings", icon: UserCog },
    ],
};

function getHomeForRole(role) {
    if (role === "admin") return "/dashboard/admin";
    if (role === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
}

export default function DashboardLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [checked, setChecked] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        const authUser = getAuthUser();
        if (!authUser) {
            router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard/customer")}`);
            return;
        }

        const role = String(authUser.role || "customer").toLowerCase();

        if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
            router.replace(getHomeForRole(role));
            return;
        }
        if (pathname.startsWith("/dashboard/vendor") && role !== "vendor") {
            router.replace(getHomeForRole(role));
            return;
        }
        if (pathname.startsWith("/dashboard/customer") && role !== "customer") {
            router.replace(getHomeForRole(role));
            return;
        }

        setUser(authUser);
        setChecked(true);
    }, [pathname, router]);

    useEffect(() => {
        setSidebarOpen(false);
    }, [pathname]);

    function handleLogout() {
        clearAuthSession();
        router.push("/login");
    }

    if (!checked || !user) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
            </div>
        );
    }

    const role = String(user.role || "customer").toLowerCase();
    const links = ROLE_LINKS[role] || ROLE_LINKS.customer;

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-orange-100 bg-white px-4 py-3 lg:hidden">
                <div>
                    <p className="text-sm font-bold text-stone-900">
                        {user.name || "Dashboard"}
                    </p>
                    <p className="text-xs capitalize text-orange-600">{role} Panel</p>
                </div>
                <button
                    type="button"
                    onClick={() => setSidebarOpen((prev) => !prev)}
                    className="rounded-xl border border-stone-200 p-2 text-stone-700"
                    aria-label="Toggle dashboard sidebar"
                >
                    {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row">
                <aside
                    className={`w-full shrink-0 lg:block lg:w-64 ${sidebarOpen ? "block" : "hidden"
                        }`}
                >
                    <div className="sticky top-24 space-y-5 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
                        <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt={user.name || "User"}
                                    className="h-11 w-11 rounded-full border border-orange-200 object-cover"
                                />
                            ) : (
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-base font-bold text-orange-700">
                                    {(user.name || user.email || "U").charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-stone-900">
                                    {user.name || "PizzaHub User"}
                                </p>
                                <span className="inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-orange-700">
                                    {role}
                                </span>
                            </div>
                        </div>

                        <nav className="space-y-1">
                            {links.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive
                                                ? "bg-orange-600 text-white shadow-sm"
                                                : "text-stone-700 hover:bg-orange-50 hover:text-orange-700"
                                            }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="border-t border-stone-100 pt-3">
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                            >
                                <LogOut className="h-4 w-4 shrink-0" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </aside>

                <main className="min-w-0 flex-1">{children}</main>
            </div>
        </div>
    );
}