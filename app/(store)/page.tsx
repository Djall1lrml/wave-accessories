import Link from "next/link";
import Logo from "@/components/Logo";
import ProductCard, { type CardProduct } from "@/components/ProductCard";
import { createClient } from "@/lib/supabase-server";
import { getLang } from "@/lib/lang-server";
import { dict } from "@/lib/i18n";

export default async function Home() {
  const lang = getLang();
  const t = dict[lang];
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select("id, slug, name_en, name_ar, price, old_price, stock_quantity, product_images(url, sort_order)")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(8);
  const products = (data ?? []) as unknown as CardProduct[];

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <Logo height={70} />
          <p className="label">{t.welcome}</p>
          <h1>{t.heroTitle}</h1>
          <p className="lead">{t.heroText}</p>
          <div>
            <a className="btn light" href="#collection">{t.exploreStore}</a>{" "}
            <Link className="btn light" href="/shop">{t.discoverCollection}</Link>
          </div>
          <a href="#collection" className="scroll-cue">↓ {t.scrollExplore}</a>
        </div>
      </section>

      <section id="collection" className="section">
        <h2>{t.collection}</h2>
        <p className="muted">Find the perfect console for your next adventure.</p>
        <div className="grid">
          {products.map((p) => <ProductCard key={p.id} p={p} lang={lang} />)}
        </div>
        {products.length === 0 && <p className="muted">No products yet.</p>}
        <p className="center" style={{ marginTop: 24 }}><Link className="btn ghost" href="/shop">{t.shop} →</Link></p>
      </section>
    </>
  );
}
