"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { dict, type Lang } from "@/lib/i18n";
import { cartCount, CART_EVENT } from "@/lib/cart";

const links = [
  { href: "/", key: "home" },
  { href: "/shop", key: "shop" },
  { href: "/shop?category=watches", key: "consoles" },
  { href: "/shop?category=glasses", key: "accessories" }, 
  { href: "/#contact", key: "contact" },
] as const;

export default function Navbar({ lang, theme }: { lang: Lang; theme: "light" | "dark" }) {
  const t = dict[lang];
  const path = usePathname();
  const sp = useSearchParams();
  const currentCategory = sp.get("category");
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(cartCount());
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => setOpen(false), [path, currentCategory]);

  function isActive(href: string) {
    const u = new URL(href, "http://localhost");
    if (u.hash) return false;
    const wanted = u.searchParams.get("category");
    return u.pathname === path && wanted === currentCategory;
  }

  function setPref(name: string, value: string) {
    document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
    location.reload();
  }

  return (
    <header className="nav">
      <Link href="/" className="brand">
        <Logo height={38} />
        <span className="brand-text">
          <span className="brand-wave">Wave</span><span className="brand-tech">Accessories</span>
        </span>
      </Link>

      <button
        className="burger"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "✕" : "☰"}
      </button>

      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}

      <nav className={open ? "open" : ""}>
  <button type="button" className="nav-close" aria-label="Close menu" onClick={() => setOpen(false)}>✕</button>
        {links.map((l) => (
          <Link key={l.key} href={l.href} className={isActive(l.href) ? "active" : ""}>
            {t[l.key]}
          </Link>
        ))}
      </nav>

      <form action="/shop" className="search">
        <input name="q" placeholder={t.search} aria-label={t.search} />
      </form>

      <div className="tools">
        <button onClick={() => setPref("wt-lang", lang === "ar" ? "en" : "ar")}>
          {lang === "ar" ? "EN" : "AR"}
        </button>
        <button aria-label="Theme" onClick={() => setPref("wt-theme", theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? "☀" : "☾"}
        </button>
        <Link href="/cart" className="cart">
          {t.cart} <span className="count">{count}</span>
        </Link>
      </div>
    </header>
  );
}
