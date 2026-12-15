"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { readCart, writeCart, type CartItem } from "@/lib/cart";
import { clientLang, dict, money } from "@/lib/i18n";

type Wilaya = {
  code: number;
  name_en: string;
  name_ar: string;
  home_fee: number | null;
  desk_fee: number | null;
  estimated_days: string | null;
};

export default function Checkout() {
  const lang = clientLang();
  const t = dict[lang];
  const sb = useMemo(() => supabaseBrowser(), []);
  const [items, setItems] = useState<CartItem[]>([]);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [code, setCode] = useState<number | "">("");
  const [method, setMethod] = useState<"home" | "desk">("home");
  const [cod, setCod] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setItems(readCart());
    sb.from("wilayas")
      .select("code, name_en, name_ar, home_fee, desk_fee, estimated_days")
      .eq("is_delivery_enabled", true)
      .order("code")
      .then(({ data }) => setWilayas((data ?? []) as Wilaya[]));
    sb.from("site_settings").select("cod_enabled").eq("id", 1).single()
      .then(({ data }) => setCod(data?.cod_enabled ?? true));
  }, [sb]);

  const w = wilayas.find((x) => x.code === code);
  const rawFee = w ? (method === "desk" ? w.desk_fee : w.home_fee) : null;
  const feeAvailable = rawFee !== null && rawFee !== undefined;
  const fee = feeAvailable ? Number(rawFee) : 0;
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!items.length) return setMsg(t.emptyCart);
    if (!feeAvailable) return setMsg(t.feeNA);
    setBusy(true);
    setMsg(null);
    const f = new FormData(e.currentTarget);
    const { data, error } = await sb.rpc("place_order", {
      p_customer: {
        full_name: f.get("full_name"),
        phone: f.get("phone"),
        wilaya_code: code,
        commune: f.get("commune"),
        address: f.get("address"),
        notes: f.get("notes"),
      },
      p_items: items.map((i) => ({ product_id: i.id, quantity: i.qty })),
      p_delivery_method: method,
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    writeCart([]);
    setDone(String(data).slice(0, 8).toUpperCase());
  }

  if (done) {
    return (
      <div className="section center">
        <h1>{t.orderPlaced}</h1>
        <p>Reference: <strong>{done}</strong></p>
        <p className="muted">We will contact you to confirm your order.</p>
        <Link className="btn" href="/shop">{t.continueShopping}</Link>
      </div>
    );
  }

  return (
    <div className="section" style={{ padding: "28px 20px", maxWidth: 760 }}>
      <form onSubmit={submit} className="card">
        <h1>{t.checkout}</h1>
        <div className="form-grid">
          <label>{t.fullName}<input name="full_name" required /></label>
          <label>{t.phone}<input name="phone" type="tel" required /></label>
          <label>{t.wilaya}
            <select required value={code} onChange={(e) => setCode(e.target.value ? Number(e.target.value) : "")}>
              <option value="">{t.selectWilaya}</option>
              {wilayas.map((x) => (
                <option key={x.code} value={x.code}>{x.code} · {lang === "ar" ? x.name_ar : x.name_en}</option>
              ))}
            </select>
          </label>
          <label>{t.commune}<input name="commune" /></label>
        </div>
        <label>{t.address}<input name="address" required /></label>
        <label>{t.notes}<textarea name="notes" rows={2} /></label>
        <label>{t.deliveryMethod}
          <select value={method} onChange={(e) => setMethod(e.target.value as "home" | "desk")}>
            <option value="home">{t.homeDelivery}</option>
            <option value="desk">{t.deskDelivery}</option>
          </select>
        </label>

        <div className="card" style={{ margin: "16px 0", padding: 14 }}>
          <p><span>{t.subtotal}</span><strong>{money(subtotal, lang)}</strong></p>
          <p><span>{t.deliveryFee}</span><strong>{!w ? t.selectWilaya : feeAvailable ? money(fee, lang) : t.feeNA}</strong></p>
          <p><span>{t.total}</span><strong className="price">{money(subtotal + fee, lang)}</strong></p>
          <small className="muted">{cod ? t.paymentCod : "Payment: contact the store"}</small>
        </div>

        {msg && <p className="error">{msg}</p>}
        <button className="btn" disabled={busy || !code || !feeAvailable || !cod || items.length === 0}>
          {busy ? t.placing : t.confirmOrder}
        </button>
      </form>
    </div>
  );
}
