import { motionPreference } from "./motionPreference";
import gsap from "gsap";
import { useEffect, useState } from "react";
import { t } from "./shared";
export function StudioTime() {
  const [date, set] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time dateTime={date.toISOString()}>
      {t("Москва", "Moscow")} ·{" "}
      {date.toLocaleTimeString("ru-RU", { timeZone: "Europe/Moscow" })}
    </time>
  );
}
export function reveal(initial: boolean) {
  const logo = document.querySelector("header .logo svg");
  if (location.hash || !logo || motionPreference.matches) return;
  const tl = gsap.timeline();
  if (initial && !location.hash) {
    const shade = document.createElement("button"),
      counter = document.createElement("span");
    shade.className = "introCurtain";
    shade.ariaLabel = t("Пропустить заставку", "Skip intro");
    shade.append(logo.cloneNode(true), counter);
    document.body.append(shade);
    shade.focus({preventScroll:true});
    // Warm up the large text layer beneath the opaque intro without changing GSAP state.
    const warm = document
      .querySelector(".manifest")
      ?.animate([{ opacity: 0.25 }, { opacity: 0 }], { duration: 420 });
    const progress = { n: 0 };
    const done = () => {
      warm?.cancel();
      shade.remove();
      document.documentElement.classList.remove("loadingStudio");
    };
    document.documentElement.classList.add("loadingStudio");
    counter.textContent = "000%";
    tl.to(progress, {
      n: 100,
      duration: 1.04,
      ease: "power2.inOut",
      onUpdate: () => {
        counter.textContent =
          String(Math.floor(progress.n)).padStart(3, "0") + "%";
      },
    }).to(shade, {
      clipPath: "inset(0 0 100% 0)",
      duration: 0.46,
      ease: "expo.inOut",
      onComplete: done,
    });
    shade.onclick = () => {
      tl.progress(1);
      done();
    };
  }
  if (document.querySelector(".mast")) {
    const at = initial && !location.hash ? 1.2 : 0;
    tl.from(
      ".silk canvas,.silk",
      { opacity: 0, duration: 0.85, ease: "power2.out" },
      at,
    )
      .from(
        ".mast h1 i",
        {
          yPercent: 112,
          rotate: 6,
          stagger: 0.027,
          duration: 0.92,
          ease: "expo.out",
        },
        at,
      )
      .from(
        ".introText p,.introText .actions,.spotlight",
        { opacity: 0, y: 28, duration: 0.7, stagger: 0.1 },
        at + 0.2,
      );
  }
}
export async function cover(index: number) {
  const panel = document.createElement("div");
  panel.className = "pageCurtain";
  const label = document.createElement("strong");
  label.textContent = ["WEB DEVELOPMENT", "MOTION & VIDEO", "TELEGRAM GIFTS", "GRAPHIC DESIGN"][
    index
  ];
  panel.append("0" + (index + 1), label);
  document.body.append(panel);
  gsap.from(label, { opacity: 0, yPercent: 40, duration: 0.32, delay: 0.19 });
  await gsap.fromTo(
    panel,
    { yPercent: 101 },
    { yPercent: 0, duration: 0.45, ease: "expo.inOut" },
  );
  return async () => {
    await gsap.to(panel, {
      yPercent: -101,
      duration: 0.45,
      ease: "expo.inOut",
    });
    panel.remove();
  };
}
