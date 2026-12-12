const CART_STORAGE_KEY = "pizzahub_cart";

export function getCartItems() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCartItems(items) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("pizzahub-cart-updated"));
}

export function addPizzaToCart(pizza) {
  const id = pizza._id || pizza.id || pizza.name;
  const current = getCartItems();
  const existing = current.find((item) => item.id === id);

  const updated = existing
    ? current.map((item) =>
        item.id === id ? { ...item, qty: item.qty + 1 } : item
      )
    : [
        ...current,
        {
          id,
          name: pizza.name,
          price: Number(pizza.price ?? 0),
          image: pizza.image || "",
          qty: 1,
        },
      ];

  saveCartItems(updated);
  return updated;
}

export function getCartCount(items = getCartItems()) {
  return items.reduce((sum, item) => sum + Number(item.qty || 1), 0);
}