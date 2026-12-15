"use client";
export default function PrintButton() {
  return <button className="btn ghost no-print" onClick={() => window.print()}>Print invoice</button>;
}
