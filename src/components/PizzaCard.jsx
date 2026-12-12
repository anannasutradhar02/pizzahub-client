"use client";

import { Plus } from "lucide-react";

export default function PizzaCard({ pizza, onAddToCart }) {
    return (
        <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
            <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-orange-50">
                    {pizza.image ? (
                        <img
                            src={pizza.image}
                            alt={pizza.name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-sm font-medium text-orange-600">
                            Fresh Pizza
                        </div>
                    )}
                </div>

                <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                        <h2 className="text-lg font-semibold text-stone-900">{pizza.name}</h2>
                        <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-700">
                            ${Number(pizza.price ?? 0).toFixed(2)}
                        </span>
                    </div>

                    {pizza.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                            {pizza.description}
                        </p>
                    )}
                </div>
            </div>

            <div className="border-t border-stone-100 p-4 pt-3">
                <button
                    type="button"
                    onClick={() => onAddToCart?.(pizza)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 active:scale-[0.99]"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add to Cart</span>
                </button>
            </div>
        </article>
    );
}