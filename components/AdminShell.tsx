"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

type Item = { href: string; label: string; icon: string; external?: boolean };

export default function AdminShell({
  items,
  logout,
  children,
}: {
  items: Item[];
  logout: () => Promise<void>;
  children: ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem("wt-admin-collapsed") === "1");
  }, []);

  useEffect(() => setOpen(false), [path]);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("wt-admin-collapsed", next ? "1" : "0");
  }

  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <div className={`admin ${collapsed ? "is-collapsed" : ""} ${open ? "nav-open" : ""}`}>
      <header className="admin-topbar">
        <button className="burger" aria-label="Open menu" onClick={() => setOpen(true)}>☰</button>
        <Logo height={30} />
        <span className="admin-topbar-title">Admin</span>
      </header>

      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}

      <aside className="admin-side">
        <div className="admin-side-head">
          <div className="admin-logo"><Logo height={collapsed ? 28 : 44} /></div>
          <button className="collapse-btn" onClick={toggleCollapsed} aria-label="Collapse sidebar">
            {collapsed ? "»" : "«"}
          </button>
          <button className="close-btn" onClick={() => setOpen(false)} aria-label="Close menu">✕</button>
        </div>

        <nav className="admin-nav">
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              target={n.external ? "_blank" : undefined}
              className={isActive(n.href) && !n.external ? "active" : ""}
              title={n.label}
            >
              <span className="nav-icon">{n.icon}</span>
              <span className="lbl">{n.label}</span>
            </Link>
          ))}
        </nav>

        <form action={logout} className="admin-logout">
          <button className="btn ghost">
            <span className="nav-icon">⏻</span> <span className="lbl">Logout</span>
          </button>
        </form>
      </aside>

      <section className="admin-main">{children}</section>
    </div>
  );
}
