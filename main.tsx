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
import { route, root, t, en, language, telegramUrl, type Config } from "./shared";
import { readSetting, saveSetting } from "./storage";
import Web from "./Web";
const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
if (icon) icon.href = new URL(root + "favicon.svg", location.origin).href;
const nav = [
  t("Разработка сайтов", "Web development"),
  t("Видеомонтаж и моушен", "Video & motion"),
  t("Подарки Telegram", "Telegram Gifts"),
  t("Графический дизайн", "Graphic design"),
];
const urls = ["", "video/", "telegram-nft/", "design/"];
document.documentElement.lang = en ? "en" : "ru";
document.documentElement.dataset.theme = readSetting("theme") === "light" ? "light" : "dark";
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
    [light, theme] = useState(document.documentElement.dataset.theme === "light");
  useEffect(() => {
    const header = document.querySelector("header")!;
    let before = window.scrollY;
    const follow = () => {
      const top = window.scrollY;
      if (Math.abs(top - before) < 6 && top > 8) return;
      header.classList.toggle("away", top > 128 && top > before);
      header.classList.toggle("floating", top > 10);
      before = top;
    };
    const dismiss = (e: Event) => {
      if (e.target instanceof Node && !header.contains(e.target)) menu(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && header.querySelector("nav.show")) {
        menu(false);
        header.querySelector<HTMLButtonElement>(".burger")?.focus({ preventScroll: true });
      }
    };
    const ac = new AbortController();
    const options = { signal: ac.signal };
    window.addEventListener("keydown", esc, options);
    window.addEventListener("scroll", follow, { ...options, passive: true });
    document.addEventListener("pointerdown", dismiss, options);
    document.addEventListener("focusin", dismiss, options);
    follow();
    return () => ac.abort();
  }, []);
  const direct = telegramUrl(config);
  const telegram = direct || root + "#brief";
  useLayoutEffect(choreography, []);
  return (
    <>
      <a href="#content" className="skipLink">{t("К содержанию", "Skip to content")}</a>
      <header>
        <Logo />
        <nav id="navigation" aria-label={t("Разделы", "Sections")} className={open ? "show" : ""} onClick={() => menu(false)}>
          {nav.map((v, i) => (
            <a
              key={v}
              className={i === index ? "active" : ""}
              aria-current={i === index ? "page" : undefined}
              href={root + urls[i]}
            >
              {v}
            </a>
          ))}
          <div className="menuExtras">
            <a href={root + "#work"}>{t("Смотреть работы", "View work")}</a>
            <a href={root + "#brief"}>{t("Заполнить бриф", "Start a brief")}</a>
            {direct && <a href={direct}>Telegram <ArrowUpRight /></a>}
          </div>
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
          <button className="plain" aria-label={t("Switch to English", "Переключить на русский")} onClick={language}>
            <b className={!en ? "active" : ""}>RU</b> /{" "}
            <b className={en ? "active" : ""}>EN</b>
          </button>
          <button
            className="icon"
            aria-label={t("Сменить тему", "Toggle theme")}
            onClick={() => {
              document.documentElement.dataset.theme = light ? "dark" : "light";
              saveSetting("theme", document.documentElement.dataset.theme);
              theme(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a className="btn contact" href={telegram}>
            {direct ? "Telegram" : t("К брифу", "Brief")}
            <ArrowUpRight />
          </a>
          <button
            aria-label="Menu"
            aria-controls="navigation"
            aria-expanded={open}
            className="icon burger"
            onClick={() => {
              menu(!open);
              if (!open) requestAnimationFrame(() =>
                document.querySelector<HTMLAnchorElement>("#navigation a")?.focus({preventScroll:true})
              );
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="content" tabIndex={-1}>{children}</main>
      <Footer config={config} nav={nav} urls={urls} />
    </>
  );
}
const container = document.getElementById("root")!;
const app = createRoot(container);
const motion = motionPreference;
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
    path === "video" ? 1 : path === "design" ? 3 : path === "telegram-nft" || path === "gifts" ? 2 : 0;
  let content;
  if (path === "admin") {
    const { default: Admin } = await import("./Admin");
    content = <Admin />;
  } else if (path.startsWith("demo/")) {
    const { default: Demo } = await import("./Demo");
    content = <Demo key={path} slug={path.slice(5)} />;
  } else {
    const [config, items, feature, quotes] = await Promise.all([
      data("config"),
      index === 0
        ? data("sites")
        : index === 1
          ? data("videos")
          : index === 3 ? data("design") : Promise.resolve([]),
      index === 1
        ? import("./Video")
        : index === 2
          ? import("./Gifts")
          : Promise.resolve(null),
      index !== 2 ? data("testimonials").catch(() => []) : Promise.resolve([]),
    ]);
    const Feature = feature?.default;
    const Design = index === 3 ? (await import("./Design")).default : null;
    content = (
      <Site key={path} index={index} config={config}>
        {Design ? <Design items={items} config={config} /> : Feature ? <Feature videos={items} config={config} quotes={quotes} /> : <Web sites={items} config={config} quotes={quotes} />}
      </Site>
    );
  }
  if (pending !== id) return;
  const changing = !!container.querySelector("header, .demo, .adminPage");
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
  return /^(?:video|design|telegram-nft|gifts|demo\/(?:forma|shift|echo|grid|mint|cotto))?$/.test(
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
