"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

export default function OrderAlerts() {
  const router = useRouter();
  const [perm, setPerm] = useState<string>("default");

  useEffect(() => {
    if ("Notification" in window) setPerm(Notification.permission);
    const sb = supabaseBrowser();
    const ch = sb
      .channel("new-orders")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (payload) => {
        const o = payload.new as { order_number: number; customer_name: string; total: number };
        beep();
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(`New order #${o.order_number}`, {
            body: `${o.customer_name} · ${Number(o.total).toLocaleString()} DA`,
          });
        }
        router.refresh();
      })
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [router]);

  function enable() {
    beep();
    if ("Notification" in window) Notification.requestPermission().then(setPerm);
  }

  if (perm === "granted") return null;
  return (
    <div className="alerts-bar">
      <span>Order alerts are off.</span>
      <button className="btn small" onClick={enable}>Turn on alerts</button>
    </div>
  );
}
