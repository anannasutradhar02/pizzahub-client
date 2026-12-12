"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Pizza,
    ShoppingCart,
    ClipboardList,
    UtensilsCrossed,
    CreditCard,
    PackageCheck,
    ShieldCheck,
    LogIn,
    LogOut,
} from "lucide-react";
import { getCartCount, getCartItems } from "@/lib/cart";
import { clearAuthSession, getAuthUser } from "@/lib/auth";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [cartCount, setCartCount] = useState(0);
    const [user, setUser] = useState(null);

    useEffect(() => {
        function syncState() {
            setCartCount(getCartCount(getCartItems()));
            setUser(getAuthUser());
        }

        syncState();
        window.addEventListener("pizzahub-cart-updated", syncState);
        window.addEventListener("pizzahub-auth-updated", syncState);
        window.addEventListener("storage", syncState);

        return () => {
            window.removeEventListener("pizzahub-cart-updated", syncState);
            window.removeEventListener("pizzahub-auth-updated", syncState);
            window.removeEventListener("storage", syncState);
        };
    }, []);

    function handleLogout() {
        clearAuthSession();
        router.push("/login");
    }

    const navItems = [
        { href: "/", label: "Menu", icon: UtensilsCrossed },
        ...(user?.role === "vendor"
            ? [
                { href: "/dashboard/vendor/menu", label: "My Menu", icon: Pizza },
                { href: "/dashboard/vendor/orders", label: "Vendor Orders", icon: PackageCheck },
                { href: "/dashboard/vendor/billing", label: "Billing", icon: CreditCard },
            ]
            : user?.role === "admin"
                ? [
                    { href: "/dashboard/admin", label: "Admin", icon: ShieldCheck },
                    { href: "/dashboard/vendor/orders", label: "All Orders", icon: PackageCheck },
                    { href: "/dashboard/vendor/billing", label: "Transactions", icon: CreditCard },
                ]
                : [
                    { href: "/cart", label: "Cart", icon: ShoppingCart, showCount: true },
                    { href: "/orders", label: "Orders", icon: ClipboardList },
                ]),
    ];

    return (
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
                <Link
                    href="/"
                    className="flex items-center gap-2 text-xl font-bold tracking-tight text-orange-600"
                >
                    <Pizza className="h-6 w-6" />
                    <span>PizzaHub</span>
                </Link>

                <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
                    {navItems.map(({ href, label, icon: Icon, showCount }) => {
                        const active = pathname === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${active
                                        ? "bg-orange-600 text-white"
                                        : "text-stone-700 hover:bg-orange-50 hover:text-orange-700"
                                    }`}
                            >
                                <Icon className="h-4 w-4" />
                                <span>{label}</span>
                                {showCount && cartCount > 0 && (
                                    <span
                                        className={`ml-0.5 rounded-full px-1.5 py-0.5 text-xs font-bold ${active
                                                ? "bg-white text-orange-600"
                                                : "bg-orange-100 text-orange-700"
                                            }`}
                                    >
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        );
                    })}

                    {user ? (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
                            title={`${user.email} (${user.role})`}
                        >
                            <LogOut className="h-4 w-4" />
                            <span>Logout</span>
                        </button>
                    ) : (
                        <Link
                            href="/login"
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${pathname === "/login"
                                    ? "bg-orange-600 text-white"
                                    : "border border-stone-200 text-stone-700 hover:bg-stone-50"
                                }`}
                        >
                            <LogIn className="h-4 w-4" />
                            <span>Login</span>
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
}