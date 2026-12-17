import Link from "next/link";
import { Pizza, Home, UtensilsCrossed } from "lucide-react";

export default function NotFound() {
    return (
        <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center text-center">
            <div className="w-full space-y-5 rounded-3xl border border-orange-100 bg-white p-8 shadow-sm sm:p-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                    <Pizza className="h-7 w-7" />
                </div>

                <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                    Error 404
                </p>

                <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">
                    Page Not Found
                </h1>

                <p className="text-sm leading-relaxed text-stone-600">
                    The page or menu route you are looking for does not exist or may have
                    been moved.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
                    >
                        <Home className="h-4 w-4" />
                        <span>Back to Home</span>
                    </Link>

                    <Link
                        href="/menu"
                        className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-orange-300 hover:text-orange-600"
                    >
                        <UtensilsCrossed className="h-4 w-4" />
                        <span>Browse Menu</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}