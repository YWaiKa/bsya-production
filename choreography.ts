import { motionOverride } from "./motionPreference";
import { covers } from "./hover";
export const depth = { value: 0 };
let active: Lenis | undefined;
export function resetScroll() {
  active?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);
export function choreography() {
  const mm = gsap.matchMedia();
  mm.add(
    motionOverride ? "all" : "(prefers-reduced-motion: no-preference)",
    () => {
      const scroll = new Lenis({
        lerp: 0.078,
        anchors: true,
        allowNestedScroll: true,
      });
      active = scroll;
      const tick = (s: number) => scroll.raf(s * 1000);
      scroll.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      document.querySelectorAll(".marquee div").forEach((el, i) =>
        gsap.fromTo(
          el,
          { x: i ? "-70vw" : "0vw" },
          {
            x: i ? "0vw" : "-70vw",
            ease: "none",
            scrollTrigger: {
              trigger: ".marquee",
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        ),
      );
      const undo: Array<() => void> = [];
      document
        .querySelectorAll<HTMLElement>("#work h2,.process h2,#brief h2")
        .forEach((el) => {
          const label = el.textContent!;
          const words = label.split(" ").map((w) => {
            const mask = document.createElement("span"),
              inner = document.createElement("span");
            mask.className = "maskWord";
            mask.append(inner);
            inner.textContent = w;
            return mask;
          });
          el.replaceChildren(...words.flatMap((w, i) => (i ? [" ", w] : [w])));
          undo.push(() => (el.textContent = label));
          ScrollTrigger.create({
            trigger: el,
            once: true,
            start: "top 94%",
            onEnter: () =>
              gsap.fromTo(
                el.querySelectorAll(".maskWord span"),
                { yPercent: 110 },
                {
                  yPercent: 0,
                  duration: 1.04,
                  stagger: 0.13,
                  ease: "expo.out",
                },
              ),
          });
        });
      document
        .querySelectorAll(".stages article,.collectible,.films article")
        .forEach((el) => {
          const title = el.tagName === "H2";
          ScrollTrigger.create({
            trigger: el,
            start: "top 96%",
            once: true,
            onEnter: () =>
              gsap.from(el, {
                ...(title ? { clipPath: "inset(0 0 100% 0)" } : { opacity: 0 }),
                y: title ? 42 : 25,
                duration: 0.85,
                ease: "power3.out",
                clearProps: "transform,opacity,clipPath",
              }),
          });
        });
      document.querySelectorAll(".gallery .artwork img").forEach((el) =>
        gsap.fromTo(
          el,
          { yPercent: -9 },
          {
            yPercent: 9,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        ),
      );
      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(document.querySelector("main")!);
      return () => {
        ro.disconnect();
        undo.forEach((f) => f());
        gsap.ticker.remove(tick);
        scroll.destroy();
        active = undefined;
      };
    },
  );
  mm.add(
    "(min-width: 900px) and (hover:hover) and (pointer:fine)" +
      (motionOverride ? "" : " and (prefers-reduced-motion:no-preference)"),
    () => {
      if (navigator.maxTouchPoints || !document.querySelector(".mast")) return;
      gsap.set(".manifest", {
        display: "grid",
        yPercent: 32,
        opacity: 0,
        force3D: true,
      });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".mast",
          start: "top top",
          end: () => "+=" + innerHeight * 0.9,
          pin: true,
          refreshPriority: 1,
          scrub: 1,
        },
      });
      timeline
        .to(depth, { value: 1, duration: 1 }, 0)
        .to(".introText", { scale: 0.62, opacity: 0, duration: 0.64 }, 0)
        .to(
          ".mast h1 i",
          {
            x: (i: number) => (i - 6) * 55,
            y: (i: number) => Math.sin(i) * 90,
            duration: 0.68,
          },
          0,
        )
        .to(
          ".manifest",
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.96,
            ease: (p: number) => Math.max(0, (p - 0.43) / 0.57),
          },
          0,
        );
      document.querySelectorAll(".folioCard").forEach((el, i) =>
        gsap.fromTo(
          el,
          { yPercent: i % 3 === 1 ? 10 : 3 },
          {
            yPercent: i % 3 === 1 ? -8 : -3,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        ),
      );
      return () => {
        depth.value = 0;
      };
    },
  );
  mm.add(
    "(hover:hover) and (pointer:fine)" +
      (motionOverride ? "" : " and (prefers-reduced-motion:no-preference)"),
    () => {
      if (navigator.maxTouchPoints) return;
      const dispose = document.querySelector(".gallery") ? covers() : () => {};
      const abort = new AbortController(),
        opts = { signal: abort.signal };
      document
        .querySelectorAll<HTMLElement>(
          ".actions a,.shopCTA,.contact,.fan,.folioCard,.endActions a",
        )
        .forEach((el) => {
          const card = el.matches(".folioCard"),
            fan = el.matches(".fan");
          const target = card ? el.querySelector<HTMLElement>(".peek")! : el;
          const x = gsap.quickTo(target, fan ? "rotationY" : "x", {
              duration: 0.38,
              ease: "power3.out",
            }),
            y = gsap.quickTo(target, fan ? "rotationX" : "y", {
              duration: 0.38,
              ease: "power3.out",
            });
          el.addEventListener(
            "pointermove",
            (e) => {
              const r = el.getBoundingClientRect(),
                dx = e.clientX - r.left,
                dy = e.clientY - r.top;

              x(card ? dx : (dx / r.width - 0.5) * 19);
              y(card ? dy : (dy / r.height - 0.5) * (fan ? -16 : 13));
            },
            opts,
          );
          el.addEventListener(
            "pointerleave",
            () => {
              if (!card) {
                x(0);
                y(0);
              }
            },
            opts,
          );
        });
      return () => {
        dispose();
        abort.abort();
      };
    },
  );
  return () => mm.revert();
}
