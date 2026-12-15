import Link from "next/link";
import { dict, money, pname, type Lang } from "@/lib/i18n";

export type CardProduct = {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string | null;
  price: number;
  old_price: number | null;
  stock_quantity: number;
  product_images: { url: string; sort_order: number }[];
};

export default function ProductCard({ p, lang }: { p: CardProduct; lang: Lang }) {
  const t = dict[lang];
  const img = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
  const discount = p.old_price && p.old_price > p.price
    ? Math.round((1 - p.price / p.old_price) * 100)
    : 0;

  return (
    <article className="card product-card">
      {discount > 0 && <span className="badge-sale">-{discount}%</span>}
      <Link href={`/product/${p.slug}`} className="thumb">
        {img ? <img src={img} alt={pname(p, lang)} /> : <div className="thumb-empty" />}
      </Link>
      <h3 className="pc-title"><Link href={`/product/${p.slug}`}>{pname(p, lang)}</Link></h3>
      <div>
        <span className="price">{money(p.price, lang)}</span>
        {p.old_price && p.old_price > p.price && <span className="old">{money(p.old_price, lang)}</span>}
      </div>
      <small className={p.stock_quantity > 0 ? "in" : "out"}>
        {p.stock_quantity > 0 ? t.inStock : t.outOfStock}
      </small>
      <Link className="btn ghost block" href={`/product/${p.slug}`}>{t.quickView}</Link>
    </article>
  );
}
