import { cookies } from "next/headers";
import type { Lang } from "./i18n";

export function getLang(): Lang {
  return cookies().get("wt-lang")?.value === "ar" ? "ar" : "en";
}

export function getTheme(): "light" | "dark" {
  return cookies().get("wt-theme")?.value === "dark" ? "dark" : "light";
}
