import { notFound } from "next/navigation";
import Link from "next/link";
import AddToCart from "@/components/AddToCart";
import ProductCard, { type CardProduct } from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import { createClient } from "@/lib/supabase-server";
import { getLang } from "@/lib/lang-server";
import { dict, money, pname } from "@/lib/i18n";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const lang = getLang();
  const t = dict[lang];
  const supabase = createClient();

  const { data: p } = await supabase
    .from("products")
    .select("id, slug, category_id, name_en, name_ar, description_en, description_ar, brand, condition, price, old_price, stock_quantity, specifications, included_in_box, product_images(url, sort_order)")
    .eq("slug", params.slug)
    .eq("is_active", true)
    .single();
  if (!p) notFound();

  const images = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const name = pname(p, lang);
  const desc = lang === "ar" && p.description_ar ? p.description_ar : p.description_en;
  const specs = Object.entries((p.specifications ?? {}) as Record<string, string>);
  const hasDiscount = p.old_price && p.old_price > p.price;

  const { data: relatedData } = await supabase
    .from("products")
    .select("id, slug, name_en, name_ar, price, old_price, stock_quantity, product_images(url, sort_order)")
    .eq("category_id", p.category_id ?? "00000000-0000-0000-0000-000000000000")
    .eq("is_active", true)
    .neq("id", p.id)
    .limit(4);
  const related = (relatedData ?? []) as unknown as CardProduct[];

  return (
    <div className="section" style={{ padding: "28px 20px" }}>
      <div className="product">
        <ProductGallery images={images.map((i) => i.url)} alt={name} />
        <div>
          <h1>{name}</h1>
          {p.brand && <p className="muted">{p.brand} · {p.condition}</p>}
          <p>
            <span className="price big">{money(p.price, lang)}</span>
            {hasDiscount && <span className="old">{money(p.old_price!, lang)}</span>}
          </p>
          <p className={p.stock_quantity > 0 ? "in" : "out"}>
            {p.stock_quantity > 0 ? `${t.inStock} (${p.stock_quantity})` : t.outOfStock}
          </p>
          {desc && <p>{desc}</p>}
          <AddToCart
            lang={lang}
            item={{
              id: p.id,
              slug: p.slug,
              name,
              price: Number(p.price),
              image: images[0]?.url ?? null,
              stock: p.stock_quantity,
            }}
          />
          <h4>{t.delivery}</h4>
          <p className="muted">{t.deliveryNote}</p>
        </div>
      </div>

      {specs.length > 0 && (
        <section className="card" style={{ marginTop: 24 }}>
          <h2>{t.specs}</h2>
          <table><tbody>
            {specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
          </tbody></table>
        </section>
      )}

      {p.included_in_box && (
        <section className="card" style={{ marginTop: 24 }}>
          <h2>{t.inBox}</h2>
          <p>{p.included_in_box}</p>
        </section>
      )}

      <section style={{ marginTop: 32 }} className="faq">
        <h2>{t.faq}</h2>
        <details><summary>Do you deliver to my wilaya?</summary><p>Choose your wilaya at checkout. If delivery is not yet available there, the form will tell you.</p></details>
        <details><summary>How do I pay?</summary><p>Cash on delivery, when enabled by the store.</p></details>
        <details><summary>Can I return a product?</summary><p>Contact us through WhatsApp or the contact section before shipping.</p></details>
      </section>

      {related.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2>{t.related}</h2>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} lang={lang} />)}</div>
        </section>
      )}
      <p style={{ marginTop: 24 }}><Link href="/shop">← {t.continueShopping}</Link></p>
    </div>
  );
}
