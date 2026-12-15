import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import AdminShell from "@/components/AdminShell";
import OrderAlerts from "@/components/OrderAlerts";
import { logout } from "../actions";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "▦" },
  { href: "/admin/orders", label: "Orders", icon: "🧾" },
  { href: "/admin/products", label: "Products", icon: "🎮" },
  { href: "/admin/categories", label: "Categories", icon: "🏷" },
  { href: "/admin/delivery", label: "Delivery & Wilayas", icon: "🚚" },
  { href: "/admin/settings", label: "Contact & Settings", icon: "⚙" },
  { href: "/", label: "View store", icon: "↗", external: true },
];

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");

  return (
    <AdminShell items={NAV} logout={logout}>
      <OrderAlerts />
      {children}
    </AdminShell>
  );
}
