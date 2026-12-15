import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { money } from "@/lib/i18n";
import { deleteProduct } from "../../actions";
import ConfirmForm from "@/components/ConfirmForm";

export default async function Products({ searchParams }: { searchParams: { q?: string } }) {
  const supabase = createClient();
  let query = supabase
    .from("products")
    .select("id, name_en, brand, price, stock_quantity, is_active, is_featured, categories(name_en)")
    .order("created_at", { ascending: false });
  if (searchParams.q) query = query.ilike("name_en", `%${searchParams.q.replace(/[,()]/g, "")}%`);
  const { data: products } = await query;

  return (
    <>
      <div className="inline" style={{ justifyContent: "space-between" }}>
        <h1>Products</h1>
        <Link className="btn" href="/admin/products/new">+ Add product</Link>
      </div>
      <form method="get" className="toolbar">
        <input name="q" type="search" placeholder="Search products" defaultValue={searchParams.q ?? ""} />
        <button className="btn ghost">Search</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th>Active</th><th></th></tr>
          </thead>
          <tbody>
            {(products ?? []).map((p) => (
              <tr key={p.id}>
                <td>{p.name_en}{p.brand && <div className="muted">{p.brand}</div>}</td>
                <td>{(p.categories as unknown as { name_en: string } | null)?.name_en ?? "—"}</td>
                <td>{money(p.price)}</td>
                <td>{p.stock_quantity <= 5 ? <span className="out">{p.stock_quantity}</span> : p.stock_quantity}</td>
                <td>{p.is_featured ? "Yes" : "No"}</td>
                <td>{p.is_active ? "Yes" : "No"}</td>
                <td className="inline">
                  <Link href={`/admin/products/${p.id}`}>Edit</Link>
                  <ConfirmForm action={deleteProduct.bind(null, p.id)} message="Delete this product permanently?">
                    <button className="btn danger small">Delete</button>
                  </ConfirmForm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
