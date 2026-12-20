export const route =
  location.pathname
    .replace(/index\.html$/, "")
    .replace(/\/$/, "")
    .match(/\/(video|telegram-nft|gifts|admin|demo\/[\w-]+)$/)?.[1] || "";
export const root = location.pathname
  .replace(/index\.html$/, "")
  .replace(/\/?$/, "/")
  .slice(0, route ? -(route.length + 1) : undefined);
export const asset = (s: string) => (/^https:\/\//.test(s) ? s : root + s);
export const en = localStorage.lang === "en";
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
export const categories = ["Reels / Shorts", "YouTube", "Product Motion"];
export function language() {
  localStorage.lang = en ? "ru" : "en";
  location.reload();
}
