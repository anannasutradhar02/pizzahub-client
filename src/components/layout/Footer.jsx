"use client";

import Link from "next/link";
import { Flame, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
    return (
        <footer className="border-t border-stone-200 bg-zinc-950 text-stone-300 dark:border-zinc-800">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
                <div className="md:col-span-1">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-white"
                    >
                        <Flame className="h-5 w-5 text-amber-400" />
                        <span>PizzaHub</span>
                    </Link>
                    <p className="mt-3 text-sm leading-relaxed text-stone-400">
                        Fresh wood-fired pizzas, scheduled delivery windows, and role-based
                        kitchen management in one platform.
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                        <a
                            href="https://x.com"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Follow PizzaHub on X"
                            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/50 hover:text-amber-300"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-3.5 w-3.5 fill-current"
                                aria-hidden="true"
                            >
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                            <span>@pizzahub</span>
                        </a>
                    </div>
                </div>

                <div>
                    <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                        Navigation
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li>
                            <Link href="/" className="hover:text-amber-300">
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link href="/menu" className="hover:text-amber-300">
                                Browse Menu
                            </Link>
                        </li>
                        <li>
                            <Link href="/login" className="hover:text-amber-300">
                                Sign In
                            </Link>
                        </li>
                        <li>
                            <Link href="/register" className="hover:text-amber-300">
                                Sign Up
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                        Workspaces
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li>
                            <Link href="/dashboard/customer" className="hover:text-amber-300">
                                Customer Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link href="/dashboard/vendor" className="hover:text-amber-300">
                                Vendor Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link href="/dashboard/admin" className="hover:text-amber-300">
                                Admin Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link href="/profile" className="hover:text-amber-300">
                                Profile Settings
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                        Contact
                    </h3>
                    <ul className="mt-3 space-y-2.5 text-sm text-stone-400">
                        <li className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                            <span>Dhaka, Bangladesh</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                            <span>+880 1700-000000</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                            <span>support@pizzahub.app</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-zinc-800 px-4 py-4 text-center text-xs text-stone-500">
                © {new Date().getFullYear()} PizzaHub. All rights reserved.
            </div>
        </footer>
    );
}