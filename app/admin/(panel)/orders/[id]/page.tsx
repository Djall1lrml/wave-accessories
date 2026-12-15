import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { money } from "@/lib/i18n";
import { ORDER_STATUSES, DELIVERY_STATUSES, humanize } from "@/lib/constants";
import { setOrderStatus, setDeliveryStatus } from "../../../actions";
import PrintButton from "@/components/PrintButton";

export default async function OrderDetail({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: o } = await supabase
    .from("orders")
    .select("*, wilayas(name_en), order_items(*)")
    .eq("id", params.id)
    .single();
  if (!o) notFound();

  const { data: history } = await supabase
    .from("order_status_history")
    .select("status, changed_at")
    .eq("order_id", params.id)
    .order("changed_at");

  const wilaya = o.wilayas as unknown as { name_en: string } | null;

  return (
    <>
      <p className="no-print"><Link href="/admin/orders">← Orders</Link></p>
      <div className="inline" style={{ justifyContent: "space-between" }}>
        <h1>Order #{o.order_number}</h1>
        <PrintButton />
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Customer</h3>
          <p><strong>{o.customer_name}</strong></p>
          <p>{o.phone}</p>
          <p>{wilaya?.name_en}{o.commune ? ` · ${o.commune}` : ""}</p>
          <p>{o.address}</p>
          {o.notes && <p className="muted">Note: {o.notes}</p>}
          <p className="muted">{new Date(o.created_at).toLocaleString()} · {o.delivery_method === "desk" ? "Office / stop-desk" : "Home delivery"}</p>
        </div>

        <div className="card">
          <h3>Status</h3>
          <p><span className={`badge s-${o.status}`}>{humanize(o.status)}</span></p>
          <form action={setOrderStatus.bind(null, o.id)} className="inline no-print">
            <select name="status" defaultValue={o.status}>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
            </select>
            <button className="btn small">Update</button>
          </form>

          <h3 style={{ marginTop: 16 }}>Delivery</h3>
          <p><span className="badge">{humanize(o.delivery_status)}</span></p>
          <form action={setDeliveryStatus.bind(null, o.id)} className="inline no-print">
            <select name="delivery_status" defaultValue={o.delivery_status}>
              {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
            </select>
            <button className="btn small">Update</button>
          </form>
        </div>
      </div>

      <h3 style={{ marginTop: 24 }}>Items</h3>
      <table>
        <thead><tr><th>Product</th><th>Unit price</th><th>Qty</th><th>Line total</th></tr></thead>
        <tbody>
          {o.order_items.map((i: { id: string; product_name: string; unit_price: number; quantity: number }) => (
            <tr key={i.id}>
              <td>{i.product_name}</td>
              <td>{money(i.unit_price)}</td>
              <td>{i.quantity}</td>
              <td>{money(Number(i.unit_price) * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="summary" style={{ marginTop: 16 }}>
        <p><span>Subtotal</span><strong>{money(o.subtotal)}</strong></p>
        <p><span>Delivery fee (snapshot)</span><strong>{money(o.delivery_fee)}</strong></p>
        <p><span>Total</span><strong className="price">{money(o.total)}</strong></p>
      </div>

      <h3 style={{ marginTop: 24 }}>Status history</h3>
      <table>
        <thead><tr><th>Status</th><th>When</th></tr></thead>
        <tbody>
          {(history ?? []).map((h, idx) => (
            <tr key={idx}><td>{humanize(h.status)}</td><td>{new Date(h.changed_at).toLocaleString()}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
