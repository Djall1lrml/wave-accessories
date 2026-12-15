import "./globals.css";
import type { ReactNode } from "react";
import { getLang, getTheme } from "@/lib/lang-server";

export const metadata = {
  title: "Wave Accessories | Style that shines every day.",
  description: "Watches, jewelry and accessories in Algeria.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const lang = getLang();
  const theme = getTheme();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-theme={theme}>
      <body>{children}</body>
    </html>
  );
}
