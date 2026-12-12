"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pizza, ShoppingCart, ClipboardList, UtensilsCrossed } from "lucide-react";
import { getCartCount, getCartItems } from "@/lib/cart";

const navItems = [
    { href: "/", label: "Menu", icon: UtensilsCrossed },
    { href: "/cart", label: "Cart", icon: ShoppingCart, showCount: true },
    { href: "/orders", label: "Orders", icon: ClipboardList },
];

export default function Navbar() {
    const pathname = usePathname();
    const [cartCount, setCartCount] = useState(0);

    useEffect(() => {
        function syncCount() {
            setCartCount(getCartCount(getCartItems()));
        }

        syncCount();
        window.addEventListener("pizzahub-cart-updated", syncCount);
        window.addEventListener("storage", syncCount);

        return () => {
            window.removeEventListener("pizzahub-cart-updated", syncCount);
            window.removeEventListener("storage", syncCount);
        };
    }, []);

    return (
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                <Link
                    href="/"
                    className="flex items-center gap-2 text-xl font-bold tracking-tight text-orange-600"
                >
                    <Pizza className="h-6 w-6" />
                    <span>PizzaHub</span>
                </Link>

                <nav className="flex items-center gap-1 sm:gap-2">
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
                </nav>
            </div>
        </header>
    );
}