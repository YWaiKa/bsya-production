import { readSetting, saveSetting } from "./storage";

export const route =
  location.pathname
    .replace(/index\.html$/, "")
    .replace(/\/$/, "")
    .match(/\/(video|design|telegram-nft|gifts|admin|demo\/[\w-]+)$/)?.[1] || "";
export const root = location.pathname
  .replace(/index\.html$/, "")
  .replace(/\/?$/, "/")
  .slice(0, route ? -(route.length + 1) : undefined);
export const asset = (s: string) => (/^https:\/\//.test(s) ? s : root + s);
const param = new URLSearchParams(location.search).get("lang");
export const en = (param || readSetting("lang")) === "en";
export const t = (ru: string, eng: string) => (en ? eng : ru);
export type Item = {
  task?: string;
  taskEn?: string;
  solution?: string;
  solutionEn?: string;
  screens?: string[];
  title: string;
  category: string;
  en?: string;
  cover: string;
  url: string;
};
export type Config = {
  telegram: string;
  email: string;
  sales: string;
  reviews: string;
  rating: string;
  statsUrl: string;
};
export type Testimonial = {
  author: string;
  project: string;
  quote: string;
  quoteEn?: string;
  source?: string;
};
export function telegramUrl(config: Config) {
  const name = config.telegram?.trim().replace(/^@/, "");
  return name && name !== "your_telegram" && /^[a-z0-9_]+$/i.test(name)
    ? "https://t.me/" + name
    : "";
}
export const categories = ["Reels / Shorts", "YouTube", "Product Motion"];
export function language() {
  const url = new URL(location.href);
  const next = en ? "ru" : "en";
  if (saveSetting("lang", next)) url.searchParams.delete("lang");
  else url.searchParams.set("lang", next);
  location.replace(url.href);
}
