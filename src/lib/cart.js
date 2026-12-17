const CART_KEY = "pizzahub_cart";

function emitCartUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("pizzahub-cart-updated"));
  }
}

export function getCartItems() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCartItems(items) {
  if (typeof window === "undefined") return;
  const safe = Array.isArray(items) ? items : [];
  window.localStorage.setItem(CART_KEY, JSON.stringify(safe));
  emitCartUpdate();
}

export function clearCart() {
  saveCartItems([]);
}

export function getCartCount(items = getCartItems()) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + Number(item?.quantity || 1), 0);
}

export function removeFromCart(id) {
  const next = getCartItems().filter(
    (item) => String(item._id || item.id) !== String(id)
  );
  saveCartItems(next);
  return next;
}

export function updateCartQuantity(id, quantity) {
  const nextQty = Number(quantity || 0);
  if (nextQty <= 0) {
    return removeFromCart(id);
  }
  const next = getCartItems().map((item) =>
    String(item._id || item.id) === String(id)
      ? { ...item, quantity: nextQty }
      : item
  );
  saveCartItems(next);
  return next;
}