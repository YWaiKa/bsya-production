import { motionPreference } from "./motionPreference";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, X } from "lucide-react";
import { type Item, t, en, asset } from "./shared";
import "./portfolio.css";

import Silk from "./Silk";
import Brief from "./Brief";
export const pad = (n: number) => String(n).padStart(2, "0");
const slug = (item: Item) =>
  (item.url || "").match(/^demo\/(\w+)\/?$/)?.[1] || "";
function Artwork({ item }: { item: Item }) {
  const id = slug(item);
  return (
    <span className={"artwork art-" + id}>
      <img
        decoding="async"
        loading={id === "forma" || id === "shift" ? "eager" : "lazy"}
        src={asset(item.cover)}
        alt=""
      />
      {id && id !== "mint" && <b aria-hidden="true">{item.title}</b>}
    </span>
  );
}
function Showroom({
  sites,
  index,
  set,
  order,
}: {
  sites: Item[];
  index: number;
  set: (n: number | null) => void;
  order: (name: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const item = sites[index],
    story = [
      (en && item.taskEn) || item.task,
      (en && item.solutionEn) || item.solution,
    ];
  useEffect(() => {
    const d = ref.current!;
    const bounds = document
      .querySelectorAll(".folioCard")
      [index].getBoundingClientRect();
    d.showModal();
    if (!motionPreference.matches)
      d.animate(
        [
          {
            clipPath:
              "inset(" +
              [
                bounds.top,
                innerWidth - bounds.right,
                innerHeight - bounds.bottom,
                bounds.left,
              ]
                .map((x) => Math.max(0, x) + "px")
                .join(" ") +
              " round 12px)",
          },
          { clipPath: "inset(0px round 0px)" },
        ],
        { duration: 720, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    return () => d.close();
  }, []);
  useEffect(() => {
    ref.current!.scrollTop = 0;
  }, [index]);
  return (
    <dialog
      className="story"
      ref={ref}
      data-lenis-prevent
      onClose={() => set(null)}
      aria-label={item.title}
    >
      <div className="caseBar">
        <button
          aria-label="Previous"
          onClick={() => set((index + sites.length - 1) % sites.length)}
        >
          <ArrowLeft />
        </button>
        <strong>{item.title}</strong>
        <button
          aria-label="Next"
          onClick={() => set((index + 1) % sites.length)}
        >
          <ArrowRight />
        </button>
        <div />
        <button aria-label="Close" onClick={() => ref.current?.close()}>
          <X />
        </button>
      </div>
      <div className="spread" key={index}>
        <Artwork item={item} />
        <div className="storyText">
          <small>
            {pad(index + 1)} / {en ? item.en || item.category : item.category}
          </small>
          <h2>{item.title}</h2>
          {story && (
            <>
              <strong>{t("Задача", "Challenge")}</strong>
              <p>{story[0]}</p>
              <strong>{t("Решение", "Approach")}</strong>
              <p>{story[1]}</p>
            </>
          )}
          <button
            className="primary"
            onClick={() => {
              ref.current?.close();
              order(item.title);
            }}
          >
            {t("Заказать похожий", "Start a similar project")} <ArrowUpRight />
          </button>
        </div>
        {item.screens?.map((url, i) => (
          <img
            key={i}
            className="detail"
            loading="lazy"
            src={asset(url)}
            alt={item.title + " / " + (i + 1)}
          />
        ))}
      </div>
    </dialog>
  );
}
export default function Web({ sites }: { sites: Item[] }) {
  const [n, set] = useState<number | null>(null);
  useEffect(() => {
    const h = document.querySelector<HTMLElement>(".mast h1")!;
    const box = h.parentElement!;
    const ro = new ResizeObserver(() => {
      const style = getComputedStyle(box);
      h.style.setProperty(
        "--fit",
        String(
          (box.clientWidth -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight)) /
            h.offsetWidth,
        ),
      );
    });
    ro.observe(h);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  const [request, select] = useState<{ name: string }>();
  return (
    <>
      <section className="mast">
        <Silk />
        <p className="manifest">
          {t(
            "Нас двое. Вместе ведём проект от первого эскиза до запуска сайта и премьеры ролика.",
            "Two people. One studio. From the first sketch to launch day and the final cut.",
          )}
        </p>
        <div className="introText">
          <h1 aria-label="BSYA PRODUCTION">
            {"BSYA".split("").map((c, i) => (
              <i key={i}>{c}</i>
            ))}{" "}
            <span>
              {"PRODUCTION".split("").map((c, i) => (
                <i key={i}>{c}</i>
              ))}
            </span>
          </h1>
          <p>
            {t(
              "Проектируем и разрабатываем сайты.",
              "We design and build websites.",
            )}
            <br />
            {t(
              "Монтируем видео и создаём моушен.",
              "We tell visual stories in motion.",
            )}
          </p>
          <div className="actions">
            <a className="btn" href="#brief">
              {t("Обсудить проект", "Start a project")}
              <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
      <section id="work">
        <div className="workTitle">
          <h2>{t("Избранные работы", "Selected work")}</h2>
          <small>({pad(sites.length)})</small>
        </div>
        <div className="gallery">
          {sites.map((item, i) => (
            <button
              type="button"
              className={"folioCard slot" + (i % 6)}
              key={item.url + i}
              onClick={() => set(i)}
              aria-label={item.title}
            >
              <Artwork item={item} />
              <span className="peek" aria-hidden>
                {t("СМОТРЕТЬ КЕЙС", "VIEW CASE")} ↗
              </span>
              <span className="caption">
                <small>/{pad(i + 1)}</small>
                <strong>{item.title}</strong>
                <span>{en ? item.en || item.category : item.category}</span>
                <ArrowUpRight />
              </span>
            </button>
          ))}
        </div>
      </section>
      {n !== null && (
        <Showroom
          sites={sites}
          index={n}
          set={set}
          order={(name) => {
            select({ name });
            set(null);
            requestAnimationFrame(() =>
              document.getElementById("brief")?.scrollIntoView(),
            );
          }}
        />
      )}
      <div className="marquee" aria-hidden="true">
        {[0, 1].map((i) => (
          <div key={i}>
            {"WEB DESIGN • 3D & MOTION • BRANDING • TELEGRAM APPS • ".repeat(3)}
          </div>
        ))}
      </div>
      <section className="ruled process">
        <div className="heading">
          <h2>{t("Этапы работы", "Process")}</h2>
          <small>
            {t(
              "Стоимость и сроки согласуем индивидуально.",
              "Pricing and timing depend on scope.",
            )}
          </small>
        </div>
        <div className="stages">
          {stages.map(([title, text], i) => (
            <article key={title}>
              <b>{pad(i + 1)}</b>
              <h3>{title}</h3>
              <ul>
                {text.split("|").map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <Brief request={request} />
    </>
  );
}

const stages = [
  [
    t("Задача", "Scope"),
    t(
      "Карта страниц|Сценарии посетителей|Смета и график",
      "Sitemap|User journeys|Estimate and timeline",
    ),
  ],
  [
    t("Дизайн", "Design"),
    t(
      "Прототип ключевых экранов|Макеты для телефона и ПК|Набор компонентов",
      "Clickable prototype|Mobile and desktop layouts|Component library",
    ),
  ],
  [
    t("Разработка", "Build"),
    t(
      "Работающий сайт|Формы и интеграции|Настроенная аналитика",
      "Working website|Forms and integrations|Analytics setup",
    ),
  ],
  [
    t("Запуск", "Launch"),
    t(
      "Проверка на устройствах|Сайт на вашем домене|Исходники и инструкция",
      "Device testing|Site on your domain|Source files and guide",
    ),
  ],
];
