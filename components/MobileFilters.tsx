"use client";
import { useState, type ReactNode } from "react";

export default function MobileFilters({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="filter-panel">
      <button type="button" className="filter-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>⚙ Filters &amp; categories</span>
        <span className={`chev ${open ? "up" : ""}`}>▾</span>
      </button>
      <div className={`filter-body ${open ? "open" : ""}`}>{children}</div>
    </div>
  );
}
