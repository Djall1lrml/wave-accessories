import { createClient } from "@/lib/supabase-server";
import { saveWilaya } from "../../actions";

export default async function Delivery({ searchParams }: { searchParams: { q?: string } }) {
  const supabase = createClient();
  const { data } = await supabase.from("wilayas").select("*").order("code");
  const q = (searchParams.q ?? "").toLowerCase();
  const rows = (data ?? []).filter((w) => !q || `${w.code} ${w.name_en} ${w.name_ar}`.toLowerCase().includes(q));

  return (
    <>
      <h1>Delivery &amp; Wilaya Management</h1>
      <p className="muted">Fees start empty. Enter real prices, then enable delivery for each wilaya. Changes apply to new orders only; past orders keep their fee snapshot.</p>
      <form method="get" className="toolbar">
        <input name="q" type="search" placeholder="Search wilaya" defaultValue={searchParams.q ?? ""} />
        <button className="btn ghost">Search</button>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th><th>Name (EN)</th><th>Name (AR)</th><th>Home fee (DA)</th>
              <th>Desk fee (DA)</th><th>Est. time</th><th>Enabled</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((w) => {
              const formId = `w-${w.code}`;
              return (
                <tr key={w.code}>
                  <td>
                    {w.code}
                    <form id={formId} action={saveWilaya.bind(null, w.code)} />
                  </td>
                  <td>{w.name_en}</td>
                  <td dir="rtl">{w.name_ar}</td>
                  <td><input form={formId} name="home_fee" type="number" min="0" step="1" defaultValue={w.home_fee ?? ""} style={{ width: 110 }} /></td>
                  <td><input form={formId} name="desk_fee" type="number" min="0" step="1" defaultValue={w.desk_fee ?? ""} style={{ width: 110 }} /></td>
                  <td><input form={formId} name="estimated_days" defaultValue={w.estimated_days ?? ""} placeholder="e.g. 2-4 days" style={{ width: 130 }} /></td>
                  <td><input form={formId} name="is_delivery_enabled" type="checkbox" defaultChecked={w.is_delivery_enabled} /></td>
                  <td><button form={formId} className="btn small">Save</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
