export type CartItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  qty: number;
};

export const CART_EVENT = "wt-cart-change";
const KEY = "wavetech-cart";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function cartCount() {
  return readCart().reduce((s, i) => s + i.qty, 0);
}

export function addToCart(item: Omit<CartItem, "qty">, qty = 1) {
  const cart = readCart();
  const existing = cart.find((i) => i.id === item.id);
  if (existing) existing.qty = Math.min(existing.qty + qty, item.stock);
  else cart.push({ ...item, qty: Math.min(qty, item.stock) });
  writeCart(cart);
}
