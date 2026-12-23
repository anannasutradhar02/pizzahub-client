"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const FALLBACK_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#7c2d12"/>
      <circle cx="400" cy="300" r="170" fill="#f59e0b" fill-opacity="0.35"/>
      <text x="400" y="295" text-anchor="middle" fill="#fff7ed" font-size="48" font-family="Arial, sans-serif" font-weight="700">PizzaHub</text>
      <text x="400" y="345" text-anchor="middle" fill="#fde68a" font-size="24" font-family="Arial, sans-serif">Fresh Pizza</text>
    </svg>`
    );

function getPizzaImage(item) {
    const candidates = [
        Array.isArray(item?.images) ? item.images[0] : null,
        item?.image,
        item?.imageUrl,
        item?.thumbnail,
    ];
    const found = candidates.find((v) => typeof v === "string" && v.trim() !== "");
    return found || FALLBACK_IMG;
}

export function FeaturedPizzaCard({ item, index = 0 }) {
    const [src, setSrc] = useState(() => getPizzaImage(item));

    return (
        <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.2) }}
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                <img
                    src={src}
                    alt={item?.itemName || item?.name || "Pizza"}
                    loading="lazy"
                    onError={() => {
                        if (src !== FALLBACK_IMG) setSrc(FALLBACK_IMG);
                    }}
                    className="h-full w-full object-cover"
                />
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 text-base font-bold text-zinc-900 dark:text-zinc-100">
                            {item?.itemName || item?.name || "Signature Pizza"}
                        </h3>
                        <span className="shrink-0 font-bold text-orange-600 dark:text-amber-400">
                            ${Number(item?.price || 0).toFixed(2)}
                        </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-300">
                        {item?.description || "Freshly baked artisan pizza."}
                    </p>
                </div>

                <Link
                    href={`/menu/${item?._id || ""}`}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-rose-600 via-orange-600 to-amber-500 px-4 py-2 text-sm font-semibold text-white"
                >
                    View Details
                </Link>
            </div>
        </motion.article>
    );
}