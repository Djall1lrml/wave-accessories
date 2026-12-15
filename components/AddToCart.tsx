"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart, type CartItem } from "@/lib/cart";
import { dict, type Lang } from "@/lib/i18n";

export default function AddToCart({ item, lang }: { item: Omit<CartItem, "qty">; lang: Lang }) {
  const t = dict[lang];
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const out = item.stock <= 0;

  function add(then?: string) {
    addToCart(item, qty);
    if (then) router.push(then);
    else { setDone(true); setTimeout(() => setDone(false), 1500); }
  }

  return (
    <div>
      <div className="qty">
        <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
        <span>{qty}</span>
        <button type="button" onClick={() => setQty(Math.min(item.stock, qty + 1))}>+</button>
      </div>
      <div className="actions">
        <button className="btn" disabled={out} onClick={() => add()}>
          {out ? t.outOfStock : done ? "✓" : t.addToCart}
        </button>
        <button className="btn ghost" disabled={out} onClick={() => add("/checkout")}>{t.buyNow}</button>
      </div>
    </div>
  );
}
