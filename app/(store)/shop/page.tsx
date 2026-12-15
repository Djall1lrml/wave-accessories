import Link from "next/link";
import ProductCard, { type CardProduct } from "@/components/ProductCard";
import MobileFilters from "@/components/MobileFilters";
import { createClient } from "@/lib/supabase-server";
import { getLang } from "@/lib/lang-server";
import { dict } from "@/lib/i18n";

type SP = { q?: string; category?: string; min?: string; max?: string; avail?: string; condition?: string; brand?: string; discount?: string; sort?: string };

export default async function Shop({ searchParams }: { searchParams: SP }) {
  const lang = getLang();
  const t = dict[lang];
  const supabase = createClient();

  const { data: cats } = await supabase
    .from("categories").select("id, slug, name_en, name_ar").eq("is_active", true).order("name_en");
  const { data: all } = await supabase
    .from("products").select("category_id, brand").eq("is_active", true);

  const counts: Record<string, number> = {};
  (all ?? []).forEach((p) => { if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1; });
  const brands = [...new Set((all ?? []).map((p) => p.brand).filter(Boolean))] as string[];
  const cat = cats?.find((c) => c.slug === searchParams.category);
  const missingCategory = !!searchParams.category && !cat;

  let q = supabase
    .from("products")
    .select("id, slug, name_en, name_ar, price, old_price, stock_quantity, product_images(url, sort_order)")
    .eq("is_active", true);

  if (cat) q = q.eq("category_id", cat.id);
  if (searchParams.q) {
    const s = searchParams.q.replace(/[,()]/g, "");
    q = q.or(`name_en.ilike.%${s}%,name_ar.ilike.%${s}%,brand.ilike.%${s}%`);
  }
  if (searchParams.min) q = q.gte("price", Number(searchParams.min));
  if (searchParams.max) q = q.lte("price", Number(searchParams.max));
  if (searchParams.avail === "in") q = q.gt("stock_quantity", 0);
  if (searchParams.avail === "out") q = q.eq("stock_quantity", 0);
  if (searchParams.condition) q = q.eq("condition", searchParams.condition);
  if (searchParams.brand) q = q.eq("brand", searchParams.brand);
  if (searchParams.discount) q = q.not("old_price", "is", null);

  switch (searchParams.sort) {
    case "price_asc": q = q.order("price", { ascending: true }); break;
    case "price_desc": q = q.order("price", { ascending: false }); break;
    case "alpha": q = q.order("name_en", { ascending: true }); break;
    case "newest": q = q.order("created_at", { ascending: false }); break;
    default: q = q.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
  }

  const { data } = missingCategory ? { data: [] } : await q.limit(120);
  const products = (data ?? []) as unknown as CardProduct[];

  return (
    <div className="shop">
      <aside className="side"><MobileFilters>
        <details open>
          <summary>{t.categories}</summary>
          <nav className="cats">
            <Link href="/shop" className={!cat ? "on" : ""}>{t.allProducts} <small>{all?.length ?? 0}</small></Link>
            {cats?.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.slug}`} className={cat?.id === c.id ? "on" : ""}>
                {lang === "ar" ? c.name_ar : c.name_en} <small>{counts[c.id] ?? 0}</small>
              </Link>
            ))}
          </nav>
        </details>

        <form className="filters" method="get">
          <h4>{t.filters}</h4>
          <input type="search" name="q" placeholder={t.search} defaultValue={searchParams.q ?? ""} />
          {cat && <input type="hidden" name="category" value={cat.slug} />}
          <div className="form-grid">
            <input name="min" type="number" min="0" placeholder={t.minPrice} defaultValue={searchParams.min ?? ""} />
            <input name="max" type="number" min="0" placeholder={t.maxPrice} defaultValue={searchParams.max ?? ""} />
          </div>
          <label>{t.availability}
            <select name="avail" defaultValue={searchParams.avail ?? ""}>
              <option value="">Any</option>
              <option value="in">{t.inStock}</option>
              <option value="out">{t.outOfStock}</option>
            </select>
          </label>
          <label>{t.condition}
            <select name="condition" defaultValue={searchParams.condition ?? ""}>
              <option value="">Any</option>
              <option value="new">New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </label>
          <label>Brand
            <select name="brand" defaultValue={searchParams.brand ?? ""}>
              <option value="">Any</option>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" name="discount" value="1" defaultChecked={!!searchParams.discount} /> {t.discounts}
          </label>
          <label>{t.sortBy}
            <select name="sort" defaultValue={searchParams.sort ?? "featured"}>
              <option value="featured">{t.featured}</option>
              <option value="newest">{t.newest}</option>
              <option value="price_asc">{t.priceAsc}</option>
              <option value="price_desc">{t.priceDesc}</option>
              <option value="alpha">{t.alpha}</option>
            </select>
          </label>
          <button className="btn block">{t.apply}</button>
        </form>
      </MobileFilters></aside>

      <section>
        <h1>{cat ? (lang === "ar" ? cat.name_ar : cat.name_en) : t.allProducts}</h1>
        {products.length === 0 ? (
          <p className="muted">{t.noResults}</p>
        ) : (
          <div className="grid">
            {products.map((p) => <ProductCard key={p.id} p={p} lang={lang} />)}
          </div>
        )}
      </section>
    </div>
  );
}
