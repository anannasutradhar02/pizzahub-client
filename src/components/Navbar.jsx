"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pizza, ShoppingBag, ClipboardList } from "lucide-react";

const navItems = [
    { href: "/", label: "Menu", icon: Pizza },
    { href: "/cart", label: "Cart", icon: ShoppingBag },
    { href: "/orders", label: "Orders", icon: ClipboardList },
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                <Link href="/" className="flex items-center gap-2 text-lg font-bold text-orange-600">
                    <Pizza className="h-6 w-6" />
                    <span>PizzaHub</span>
                </Link>

                <nav className="flex items-center gap-1 sm:gap-2">
                    {navItems.map(({ href, label, icon: Icon }) => {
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
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}