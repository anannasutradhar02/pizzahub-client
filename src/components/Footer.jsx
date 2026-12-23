import Link from "next/link";
import { Pizza, Mail, Phone, MapPin } from "lucide-react";

function XLogo({ className = "h-4 w-4" }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className={className}
        >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="mt-16 border-t border-orange-100 bg-stone-950 text-stone-300">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-3">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-white"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
                                <Pizza className="h-5 w-5" />
                            </span>
                            <span>
                                Pizza<span className="text-orange-500">Hub</span>
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-stone-400">
                            Freshly baked artisan pizzas from verified local vendors, delivered
                            straight to your doorstep.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                            Quick Links
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>
                                <Link href="/" className="transition hover:text-orange-400">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/menu" className="transition hover:text-orange-400">
                                    Browse Menu
                                </Link>
                            </li>
                            <li>
                                <Link href="/login" className="transition hover:text-orange-400">
                                    Sign In
                                </Link>
                            </li>
                            <li>
                                <Link href="/register" className="transition hover:text-orange-400">
                                    Sign Up
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                            Contact Info
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm text-stone-400">
                            <li className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
                                <span>Gulshan Ave, Dhaka, Bangladesh</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="h-4 w-4 shrink-0 text-orange-500" />
                                <a
                                    href="tel:+8801700000000"
                                    className="transition hover:text-orange-400"
                                >
                                    +880 1700-000000
                                </a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail className="h-4 w-4 shrink-0 text-orange-500" />
                                <a
                                    href="mailto:support@pizzahub.app"
                                    className="transition hover:text-orange-400"
                                >
                                    support@pizzahub.app
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                            Follow Us
                        </h3>
                        <p className="mt-3 text-sm text-stone-400">
                            Stay updated on new pizza drops and vendor specials.
                        </p>
                        <div className="mt-3 flex items-center gap-3">
                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noreferrer noopener"
                                aria-label="PizzaHub on X"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-800 bg-stone-900 text-stone-200 transition hover:border-orange-500 hover:text-orange-400"
                            >
                                <XLogo className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-stone-800 pt-6 text-xs text-stone-400 sm:flex-row">
                    <p>© {year} PizzaHub. All rights reserved.</p>
                    <p>Warm reds, oranges &amp; artisan craft.</p>
                </div>
            </div>
        </footer>
    );
}