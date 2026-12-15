import { createClient } from "@/lib/supabase-server";
import { saveSettings } from "../../actions";

export default async function Settings() {
  const supabase = createClient();
  const { data: s } = await supabase.from("site_settings").select("*").eq("id", 1).single();

  return (
    <>
      <h1>Contact Information &amp; Settings</h1>
      <form action={saveSettings} className="card stack">
        <div className="form-grid">
          <label>Store name<input name="store_name" defaultValue={s?.store_name ?? ""} /></label>
          <label>Contact phone<input name="phone" defaultValue={s?.phone ?? ""} /></label>
          <label>WhatsApp number (international, e.g. 213550000000)<input name="whatsapp" defaultValue={s?.whatsapp ?? ""} /></label>
          <label>Email<input name="email" type="email" defaultValue={s?.email ?? ""} /></label>
          <label>Instagram URL<input name="instagram_url" defaultValue={s?.instagram_url ?? ""} /></label>
          <label>Facebook URL<input name="facebook_url" defaultValue={s?.facebook_url ?? ""} /></label>
          <label>TikTok URL<input name="tiktok_url" defaultValue={s?.tiktok_url ?? ""} /></label>
          <label>Working hours<input name="working_hours" defaultValue={s?.working_hours ?? ""} /></label>
        </div>
        <label>Physical address<input name="address" defaultValue={s?.address ?? ""} /></label>
        <label>Customer support message<textarea name="support_message" rows={3} defaultValue={s?.support_message ?? ""} /></label>
        <label className="check"><input type="checkbox" name="cod_enabled" defaultChecked={s?.cod_enabled ?? true} /> Enable cash on delivery</label>
        <button className="btn">Save settings</button>
      </form>
    </>
  );
}
