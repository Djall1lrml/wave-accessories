import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { money } from "@/lib/i18n";
import { ORDER_STATUSES, humanize } from "@/lib/constants";
import { setOrderStatus } from "../../actions";

type SP = { q?: string; status?: string; wilaya?: string; from?: string; to?: string };

export default async function Orders({ searchParams }: { searchParams: SP }) {
  const supabase = createClient();
  let query = supabase
    .from("orders")
    .select("id, order_number, customer_name, phone, total, status, created_at, wilaya_code, notes, wilayas(name_en), order_items(product_name, quantity)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (searchParams.status) query = query.eq("status", searchParams.status);
  if (searchParams.wilaya) query = query.eq("wilaya_code", Number(searchParams.wilaya));
  if (searchParams.from) query = query.gte("created_at", searchParams.from);
  if (searchParams.to) query = query.lte("created_at", `${searchParams.to}T23:59:59`);
  if (searchParams.q) {
    const s = searchParams.q.replace(/[,()]/g, "");
    query = query.or(`customer_name.ilike.%${s}%,phone.ilike.%${s}%`);
  }

  const [{ data: orders }, { data: wilayas }] = await Promise.all([
    query,
    supabase.from("wilayas").select("code, name_en").order("code"),
  ]);

  return (
    <>
      <h1>Orders</h1>
      <form method="get" className="toolbar">
        <input name="q" type="search" placeholder="Name or phone" defaultValue={searchParams.q ?? ""} />
        <select name="status" defaultValue={searchParams.status ?? ""}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </select>
        <select name="wilaya" defaultValue={searchParams.wilaya ?? ""}>
          <option value="">All wilayas</option>
          {wilayas?.map((w) => <option key={w.code} value={w.code}>{w.code} · {w.name_en}</option>)}
        </select>
        <input type="date" name="from" defaultValue={searchParams.from ?? ""} />
        <input type="date" name="to" defaultValue={searchParams.to ?? ""} />
        <button className="btn">Filter</button>
        <Link href="/admin/orders">Reset</Link>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>#</th><th>Customer</th><th>Phone</th><th>Wilaya</th><th>Items</th><th>Note</th><th>Total</th><th>Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            {(orders ?? []).map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}>{o.order_number}</Link></td>
                <td>{o.customer_name}</td>
                <td>{o.phone}</td>
                <td>{(o.wilayas as unknown as { name_en: string } | null)?.name_en}</td>
                <td>{o.order_items.map((i) => `${i.quantity}× ${i.product_name}`).join(", ")}</td>
                <td className="order-note">{o.notes || <span className="muted">—</span>}</td>
                <td>{money(o.total)}</td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
                <td>
                  <form action={setOrderStatus.bind(null, o.id)} className="inline">
                    <select name="status" defaultValue={o.status}>
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
                    </select>
                    <button className="btn ghost small">Save</button>
                  </form>
                </td>
              </tr>
            ))}
            {(orders ?? []).length === 0 && <tr><td colSpan={9} className="muted">No orders match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
