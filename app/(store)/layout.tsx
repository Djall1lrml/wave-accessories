import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase-server";
import { getLang, getTheme } from "@/lib/lang-server";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const lang = getLang();
  const theme = getTheme();
  const supabase = createClient();
  const { data: s } = await supabase.from("site_settings").select("*").eq("id", 1).single();
  const waDigits = s?.whatsapp ? String(s.whatsapp).replace(/\D/g, "") : "";

  return (
    <>
      <Suspense fallback={null}>
        <Navbar lang={lang} theme={theme} />
      </Suspense>
      <main>{children}</main>
      <footer className="footer" id="contact">
        <div className="footer-inner">
          <div>
            <Logo height={44} />
            <p>Style that shines every day.</p>
          </div>
          <div>
            <h4 style={{ color: "#fff" }}>Contact</h4>
            {s?.phone && <p>📞 {s.phone}</p>}
            {s?.email && <p>✉ {s.email}</p>}
            {s?.address && <p>📍 {s.address}</p>}
            {s?.working_hours && <p>🕘 {s.working_hours}</p>}
          </div>
          <div>
            <h4 style={{ color: "#fff" }}>Follow us</h4>
            <p><a href={s?.instagram_url || "https://www.instagram.com/waveaccessories_dz/"} target="_blank">Instagram</a></p>
            {s?.facebook_url && <p><a href={s.facebook_url} target="_blank">Facebook</a></p>}
            {s?.tiktok_url && <p><a href={s.tiktok_url} target="_blank">TikTok</a></p>}
            <p><Link href="/shop">Shop</Link></p>
          </div>
        </div>
        <div className="footer-credit">
          <p>© {new Date().getFullYear()} Wave Accessories. All rights reserved.</p>
          <p>
            Coded by{" "}
            <a href="https://www.instagram.com/wavecode.dz/" target="_blank" rel="noopener noreferrer">WaveCode</a>
          </p>
        </div>
      </footer>
      {waDigits && <a className="wa-float" href={`https://wa.me/${waDigits}`} target="_blank">WhatsApp</a>}
    </>
  );
}
