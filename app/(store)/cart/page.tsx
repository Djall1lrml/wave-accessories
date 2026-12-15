"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { readCart, writeCart, type CartItem } from "@/lib/cart";
import { clientLang, dict, money, pname } from "@/lib/i18n";

export default function CartPage() {
  const lang = clientLang();
  const t = dict[lang];
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readCart());
    setReady(true);
  }, []);

  function setQty(id: string, qty: number) {
    const next = items
      .map((i) => (i.id === id ? { ...i, qty: Math.min(Math.max(qty, 0), i.stock) } : i))
      .filter((i) => i.qty > 0);
    writeCart(next);
    setItems(next);
  }

  function remove(id: string) {
    const next = items.filter((i) => i.id !== id);
    writeCart(next);
    setItems(next);
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  if (!ready) return null;

  return (
    <div className="section" style={{ padding: "28px 20px" }}>
      <h1>{t.cartTitle}</h1>
      {items.length === 0 ? (
        <p>{t.emptyCart} <Link href="/shop">{t.continueShopping}</Link></p>
      ) : (
        <>
          <div className="card">
            {items.map((i) => (
              <div key={i.id} className="cart-row">
                {i.image ? <img src={i.image} alt={i.name} /> : <div />}
                <div>
                  <Link href={`/product/${i.slug}`}><strong>{pname({ name_en: i.name }, lang)}</strong></Link>
                  <div className="muted">{money(i.price, lang)}</div>
                  <button className="btn ghost small" onClick={() => remove(i.id)}>{t.removeItem}</button>
                </div>
                <div className="qty">
                  <button onClick={() => setQty(i.id, i.qty - 1)}>−</button>
                  <span>{i.qty}</span>
                  <button onClick={() => setQty(i.id, i.qty + 1)}>+</button>
                </div>
                <strong>{money(i.price * i.qty, lang)}</strong>
              </div>
            ))}
          </div>
          <div className="summary">
            <p><span>{t.subtotal}</span><strong>{money(subtotal, lang)}</strong></p>
            <p className="muted"><span>{t.deliveryFee}</span><span>—</span></p>
            <div className="actions">
              <Link className="btn ghost" href="/shop">{t.continueShopping}</Link>
              <Link className="btn" href="/checkout">{t.proceedCheckout}</Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
