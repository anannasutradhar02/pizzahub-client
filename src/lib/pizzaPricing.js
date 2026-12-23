export const PIZZA_SIZES = [
    { key: "small", label: "Small (8\")", multiplier: 0.85 },
    { key: "medium", label: "Medium (12\")", multiplier: 1 },
    { key: "large", label: "Large (16\")", multiplier: 1.3 },
];

export function getPizzaSizeOptions(item) {
    const basePrice = Number(item?.price || 0);
    const customPrices = item?.sizePrices || item?.sizes || {};

    return PIZZA_SIZES.map((size) => {
        const rawCustom =
            customPrices?.[size.key] ??
            customPrices?.[size.label] ??
            null;
        const numericCustom = Number(rawCustom);
        const computedPrice =
            Number.isFinite(numericCustom) && numericCustom > 0
                ? numericCustom
                : Number((basePrice * size.multiplier).toFixed(2));

        return {
            key: size.key,
            label: size.label,
            price: computedPrice,
        };
    });
}

export function getUnitPriceForSize(item, sizeKey = "medium") {
    const normalized = String(sizeKey || "medium").toLowerCase();
    const options = getPizzaSizeOptions(item);
    return (
        options.find((opt) => opt.key === normalized)?.price ??
        options.find((opt) => opt.key === "medium")?.price ??
        Number(item?.price || 0)
    );
}