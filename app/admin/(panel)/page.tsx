import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { money } from "@/lib/i18n";
import { ORDER_STATUSES, humanize } from "@/lib/constants";

export default async function Dashboard() {
  const supabase = createClient();
  const [orders, products, lowStock, recent] = await Promise.all([
    supabase.from("orders").select("total, status, phone"),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id, name_en, stock_quantity").lte("stock_quantity", 5).order("stock_quantity").limit(10),
    supabase.from("orders")
      .select("id, order_number, customer_name, total, status, created_at, wilayas(name_en)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const all = orders.data ?? [];
  const countOf = (s: string) => all.filter((o) => o.status === s).length;
  const revenue = all
    .filter((o) => o.status !== "cancelled" && o.status !== "returned")
    .reduce((s, o) => s + Number(o.total), 0);
  const customers = new Set(all.map((o) => o.phone)).size;
  const max = Math.max(1, ...ORDER_STATUSES.map(countOf));

  const stats: [string, string | number][] = [
    ["Total revenue", money(revenue)],
    ["Total orders", all.length],
    ["Total products", products.count ?? 0],
    ["Customers (unique phones)", customers],
    ["Pending orders", countOf("pending")],
    ["Delivered orders", countOf("delivered")],
    ["Cancelled orders", countOf("cancelled")],
    ["Low stock (≤ 5)", lowStock.data?.length ?? 0],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="quick">
        <Link className="btn" href="/admin/products/new">+ Add product</Link>
        <Link className="btn ghost" href="/admin/orders">View orders</Link>
        <Link className="btn ghost" href="/admin/categories">Add category</Link>
        <Link className="btn ghost" href="/admin/delivery">Manage delivery fees</Link>
      </div>

      <div className="stats">
        {stats.map(([label, value]) => (
          <div key={label} className="card stat">
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Order status distribution</h3>
          <div className="bars">
            {ORDER_STATUSES.map((s) => (
              <div key={s} className="bar-row">
                <span>{humanize(s)}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(countOf(s) / max) * 100}%` }} /></div>
                <strong>{countOf(s)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Low stock</h3>
          {(lowStock.data ?? []).length === 0 ? <p className="muted">All products are well stocked.</p> : (
            <table><tbody>
              {lowStock.data!.map((p) => (
                <tr key={p.id}>
                  <td><Link href={`/admin/products/${p.id}`}>{p.name_en}</Link></td>
                  <td>{p.stock_quantity}</td>
                </tr>
              ))}
            </tbody></table>
          )}
        </div>
      </div>

      <h3 style={{ marginTop: 28 }}>Recent orders</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Customer</th><th>Wilaya</th><th>Total</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {(recent.data ?? []).map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}>{o.order_number}</Link></td>
                <td>{o.customer_name}</td>
                <td>{(o.wilayas as unknown as { name_en: string } | null)?.name_en}</td>
                <td>{money(o.total)}</td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
                <td><span className={`badge s-${o.status}`}>{humanize(o.status)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
