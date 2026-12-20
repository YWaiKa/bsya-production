import { Footer } from "./Footer";
import { motionOverride, togglePreview } from "./motionPreference";
import { Play, Pause } from "lucide-react";
import { motionPreference } from "./motionPreference";
import { useLayoutEffect } from "react";
import { cover, reveal } from "./direction";
import { resetScroll } from "./choreography";
import "./cinema.css";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X, Sun, Moon } from "lucide-react";
import { choreography } from "./choreography";
import "lenis/dist/lenis.css";

import "@fontsource-variable/manrope";

import "./foundation.css";
import "./showcase.css";

import "@fontsource-variable/jetbrains-mono";
import { route, root, t, en, language, type Item, type Config } from "./shared";
import Web from "./Web";
const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (icon) icon.href = new URL(root + "favicon.svg", location.origin).href;
const nav = [
  t("Разработка сайтов", "Web development"),
  t("Видеомонтаж и моушен", "Video & motion"),
  t("Подарки Telegram", "Telegram Gifts"),
];
const urls = ["", "video/", "telegram-nft/"];
document.documentElement.lang = en ? "en" : "ru";
document.documentElement.dataset.theme = localStorage.theme || "dark";
function Logo() {
  return (
    <a className="logo" href={root} aria-label="BSYA Production">
      <svg viewBox="0 0 152 34" fill="currentColor" fillRule="evenodd">
        <path d="M5 1H30Q44 1 36 16Q44 33 26 33H0ZM14 9L13 14H24Q30 12 26 9ZM12 20L11 25H24Q30 22 25 20ZM77 1H52Q40 1 40 14Q40 20 51 20H61Q67 21 61 25H39L38 33H63Q75 33 75 20Q75 13 64 13H54Q49 12 54 9H76ZM78 1H91L98 13L110 1H123L102 22L100 33H89L91 22ZM106 33L130 1H143L151 33H139L138 28H122L118 33ZM128 20H136L134 11Z" />
      </svg>
      <span>PRODUCTION</span>
    </a>
  );
}
function Site({
  config,
  index,
  children,
}: {
  config: Config;
  index: number;
  children: React.ReactNode;
}) {
  const [open, menu] = useState(false),
    [light, theme] = useState(localStorage.theme === "light");
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") menu(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  useEffect(() => {
    if (location.hash === "#work")
      document.getElementById("work")?.scrollIntoView();
  }, []);
  const direct = config.telegram && config.telegram !== "@your_telegram";
  const telegram = direct
    ? "https://t.me/" + config.telegram.replace("@", "")
    : root + "#brief";
  useLayoutEffect(choreography, []);
  return (
    <>
      <header>
        <Logo />
        <nav className={open ? "show" : ""}>
          {nav.map((v, i) => (
            <a
              key={v}
              className={i === index ? "active" : ""}
              href={root + urls[i]}
            >
              {v}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            className="icon motionToggle"
            onClick={togglePreview}
            title={
              motionOverride
                ? t("Отключить анимации", "Disable motion")
                : t("Включить анимации", "Enable motion")
            }
            aria-label={
              motionOverride
                ? t("Отключить анимации", "Disable motion")
                : t("Включить анимации", "Enable motion")
            }
          >
            {motionOverride ? <Pause /> : <Play />}
          </button>
          <button className="plain" onClick={language}>
            <b className={!en ? "active" : ""}>RU</b> /{" "}
            <b className={en ? "active" : ""}>EN</b>
          </button>
          <button
            className="icon"
            aria-label={t("Сменить тему", "Toggle theme")}
            onClick={() => {
              document.documentElement.dataset.theme = localStorage.theme =
                light ? "dark" : "light";
              theme(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a className="btn contact" href={telegram}>
            {direct ? t("Связаться", "Contact") : t("К брифу", "Brief")}
            <ArrowUpRight />
          </a>
          <button
            aria-label="Menu"
            className="icon burger"
            onClick={() => menu(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>{children}</main>
      <Footer config={config} nav={nav} urls={urls} />
    </>
  );
}
const container = document.getElementById("root")!;
const app = createRoot(container);
const motion = motionPreference;
const easing = "cubic-bezier(0.16,1,0.3,1)";
let pending = 0;
let current = "";
const data = async (name: string) => {
  const response = await fetch(root + "data/" + name + ".json", {
    cache: "no-cache",
  });
  if (!response.ok) throw Error(name);
  return response.json();
};
async function renderPage(path: string, url: URL, push = false) {
  const id = ++pending;
  const index =
    path === "video" ? 1 : path === "telegram-nft" || path === "gifts" ? 2 : 0;
  let content;
  if (path === "admin") {
    const { default: Admin } = await import("./Admin");
    content = <Admin />;
  } else if (path.startsWith("demo/")) {
    const { default: Demo } = await import("./Demo");
    content = <Demo key={path} slug={path.slice(5)} />;
  } else {
    const [config, items, feature] = await Promise.all([
      data("config"),
      index === 0
        ? data("sites")
        : index === 1
          ? data("videos")
          : Promise.resolve([]),
      index === 1
        ? import("./Video")
        : index === 2
          ? import("./Gifts")
          : Promise.resolve(null),
    ]);
    const Feature = feature?.default;
    content = (
      <Site key={path} index={index} config={config}>
        {Feature ? <Feature videos={items} /> : <Web sites={items} />}
      </Site>
    );
  }
  if (pending !== id) return;
  const changing = !!container.firstElementChild;
  const uncover = changing && !motion.matches ? await cover(index) : null;
  if (id !== pending) {
    await uncover?.();
    return;
  }
  if (changing) resetScroll();

  if (push) history.pushState(null, "", url);
  current = path;
  document.title =
    "BSYA Production · " +
    (path.startsWith("demo/")
      ? path.slice(5)
      : path === "admin"
        ? "Admin"
        : nav[index]);
  flushSync(() => app.render(content));
  if (changing) window.scrollTo(0, 0);
  if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView();
  if (changing && !url.hash) resetScroll();
  if (!changing || !url.hash) reveal(!changing);
  await uncover?.();
}
function localPath(url: URL) {
  if (url.origin !== location.origin || !url.pathname.startsWith(root))
    return null;
  const path = url.pathname
    .slice(root.length)
    .replace(/index\.html$/, "")
    .replace(/\/$/, "");
  return /^(?:video|telegram-nft|gifts|demo\/(?:forma|shift|echo|grid|mint|cotto))?$/.test(
    path,
  )
    ? path
    : null;
}
let switching = false;
document.addEventListener("click", (e) => {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.ctrlKey ||
    e.altKey ||
    e.shiftKey ||
    e.metaKey ||
    !(e.target instanceof Element)
  )
    return;
  const a = e.target.closest("a");
  if (!a || a.target || a.hasAttribute("download")) return;
  const url = new URL(a.href),
    path = localPath(url);
  if (path === null || path === current || url.search) return;
  e.preventDefault();
  if (switching) return;
  switching = true;
  renderPage(path, url, true)
    .catch(() => location.assign(url))
    .finally(() => (switching = false));
});
window.addEventListener("popstate", () => {
  const url = new URL(location.href),
    path = localPath(url);
  if (path !== null && path !== current)
    renderPage(path, url).catch(() => location.reload());
});
renderPage(route, new URL(location.href)).catch(() =>
  app.render(
    <button onClick={() => location.reload()}>
      {t("Ошибка загрузки. Повторить", "Loading failed. Retry")}
    </button>,
  ),
);
