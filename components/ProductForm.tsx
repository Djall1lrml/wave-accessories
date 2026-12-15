"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { saveProduct, type ProductPayload } from "@/app/admin/actions";
import { CONDITIONS, humanize } from "@/lib/constants";

type Cat = { id: string; name_en: string };
export type ExistingProduct = {
  id: string;
  name_en: string;
  name_ar: string | null;
  description_en: string | null;
  description_ar: string | null;
  brand: string | null;
  category_id: string | null;
  price: number;
  old_price: number | null;
  stock_quantity: number;
  condition: string;
  is_featured: boolean;
  is_active: boolean;
  included_in_box: string | null;
  specifications: Record<string, string>;
  product_images: { url: string; sort_order: number }[];
};

export default function ProductForm({ categories, product }: { categories: Cat[]; product?: ExistingProduct }) {
  const router = useRouter();
  const [sb] = useState(() => supabaseBrowser());
  const [images, setImages] = useState<string[]>(() =>
    [...(product?.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => i.url)
  );
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const specText = Object.entries(product?.specifications ?? {}).map(([k, v]) => `${k}: ${v}`).join("\n");

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPreviews(files.map((file) => ({ file, url: URL.createObjectURL(file) })));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const f = new FormData(e.currentTarget);
      const bucket = sb.storage.from("product-images");

      const uploaded: string[] = [];
      for (const p of previews) {
        const path = `products/${crypto.randomUUID()}-${p.file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: upErr } = await bucket.upload(path, p.file, { contentType: p.file.type });
        if (upErr) throw new Error(upErr.message);
        uploaded.push(bucket.getPublicUrl(path).data.publicUrl);
      }

      const specs: Record<string, string> = {};
      String(f.get("specifications") ?? "").split("\n").forEach((line) => {
        const i = line.indexOf(":");
        if (i > 0) specs[line.slice(0, i).trim()] = line.slice(i + 1).trim();
      });

      const str = (k: string) => String(f.get(k) ?? "").trim() || null;
      const num = (k: string) => {
        const v = String(f.get(k) ?? "").trim();
        return v === "" ? null : Number(v);
      };

      const payload: ProductPayload = {
        name_en: String(f.get("name_en") ?? ""),
        name_ar: str("name_ar"),
        description_en: str("description_en"),
        description_ar: str("description_ar"),
        brand: str("brand"),
        category_id: str("category_id"),
        price: Number(f.get("price")),
        old_price: num("old_price"),
        stock_quantity: Number(f.get("stock_quantity") || 0),
        condition: (str("condition") ?? "new") as ProductPayload["condition"],
        is_featured: f.get("is_featured") === "on",
        is_active: f.get("is_active") === "on",
        specifications: specs,
        included_in_box: str("included_in_box"),
        images: [...images, ...uploaded],
      };

      const res = await saveProduct(product?.id ?? null, payload);
      if (res.error) throw new Error(res.error);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card stack">
      <div className="form-grid">
        <label>Name (English)<input name="name_en" required defaultValue={product?.name_en ?? ""} /></label>
        <label>Name (Arabic)<input name="name_ar" defaultValue={product?.name_ar ?? ""} /></label>
        <label>Category
          <select name="category_id" defaultValue={product?.category_id ?? ""}>
            <option value="">— None —</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
          </select>
        </label>
        <label>Brand<input name="brand" defaultValue={product?.brand ?? ""} /></label>
        <label>Price (DA)<input name="price" type="number" min="0" step="1" required defaultValue={product?.price ?? ""} /></label>
        <label>Previous price (DA, optional)<input name="old_price" type="number" min="0" step="1" defaultValue={product?.old_price ?? ""} /></label>
        <label>Stock quantity<input name="stock_quantity" type="number" min="0" required defaultValue={product?.stock_quantity ?? 0} /></label>
        <label>Condition
          <select name="condition" defaultValue={product?.condition ?? "new"}>
            {CONDITIONS.map((c) => <option key={c} value={c}>{humanize(c)}</option>)}
          </select>
        </label>
      </div>

      <label>Description (English)<textarea name="description_en" rows={3} defaultValue={product?.description_en ?? ""} /></label>
      <label>Description (Arabic)<textarea name="description_ar" rows={3} defaultValue={product?.description_ar ?? ""} /></label>
      <label>Specifications (one "Key: value" per line)
        <textarea name="specifications" rows={4} defaultValue={specText} />
      </label>
      <label>What's included in the box<textarea name="included_in_box" rows={2} defaultValue={product?.included_in_box ?? ""} /></label>

      <div>
        <label>Product images</label>
        {images.length > 0 && (
          <div className="thumbs">
            {images.map((url) => (
              <div key={url} className="thumb-wrap">
                <img src={url} alt="" />
                <button type="button" className="btn danger small" onClick={() => setImages(images.filter((x) => x !== url))}>Remove</button>
              </div>
            ))}
          </div>
        )}
        <input type="file" accept="image/*" multiple onChange={pick} />
        {previews.length > 0 && (
          <div className="thumbs">
            {previews.map((p) => <img key={p.url} src={p.url} alt="" className="preview" />)}
          </div>
        )}
      </div>

      <label className="check"><input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} /> Featured product</label>
      <label className="check"><input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} /> Active (visible in store)</label>

      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Create product"}</button>
    </form>
  );
}
