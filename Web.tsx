import { useState } from "react";
import { ArrowUpRight, LayoutGrid, List } from "lucide-react";
import { t, en, type Item, type Config, type Testimonial } from "./shared";
import { useWorkLink } from "./useWorkLink";
import { Artwork, Showroom } from "./Showroom";
import { readSetting, saveSetting } from "./storage";
import Hero from "./Hero";
import Brief from "./Brief";
import ClientNotes from "./ClientNotes";
import "./portfolio.css";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Web({ sites, config, quotes }: {
  sites: Item[]; config: Config; quotes: Testimonial[];
}) {
  const work = useWorkLink("case", sites);
  const [list, setList] = useState(() => readSetting("bsya.list") === "yes");
  const [request, select] = useState<{ name: string }>();
  const layout = (value: boolean) => {
    setList(value);
    saveSetting("bsya.list", value ? "yes" : "no");
  };
  return (
    <>
      <Hero sites={sites} show={work.show} />
      <section id="work" aria-labelledby="selected">
        <div className="workTitle">
          <h2 id="selected">{t("Избранные работы", "Selected work")}</h2>
          {!!sites.length && <>
            <small>({pad(sites.length)})</small>
            <div className="viewMode" role="group" aria-label={t("Вид портфолио", "Portfolio layout")}>
              <button className="icon" aria-label={t("Сетка", "Grid")} aria-pressed={!list} onClick={() => layout(false)}><LayoutGrid /></button>
              <button className="icon" aria-label={t("Список", "List")} aria-pressed={list} onClick={() => layout(true)}><List /></button>
            </div>
          </>}
        </div>
        <div className={list ? "gallery catalogueList" : "gallery"}>
          {sites.map((item, i) => (
            <button type="button" className={"folioCard slot" + (i % 6)}
              key={item.title + i} onClick={() => work.show(i)} aria-label={item.title} aria-haspopup="dialog">
              <Artwork item={item} />
              <span className="peek" aria-hidden>{t("СМОТРЕТЬ КЕЙС", "VIEW CASE")} ↗</span>
              <span className="caption">
                <small>/{pad(i + 1)}</small>
                <strong>{item.title}</strong>
                <span>{en ? item.en || item.category : item.category}</span>
                <ArrowUpRight />
              </span>
            </button>
          ))}
          {!sites.length && <p>{t("Подбираем работы для портфолио.", "We’re updating our portfolio.")} <a href="#brief">{t("Обсудить сайт", "Discuss a website")}</a></p>}
        </div>
      </section>
      {work.index >= 0 && (
        <Showroom sites={sites} index={work.index} set={work.show} close={work.close}
          order={(name) => {
            work.leaveForBrief();
            select({ name });
            requestAnimationFrame(() => {
              const brief = document.getElementById("brief");
              brief?.focus({preventScroll:true});
              brief?.scrollIntoView();
            });
          }}
        />
      )}
      <div className="marquee" aria-hidden="true">
        {[0, 1].map((i) => (
          <div key={i}>
            {["WEB DESIGN", "DEVELOPMENT", "3D & MOTION", "VIDEO EDITING"].map((item) => (
              <span key={item}>{item}<i className="hatch" /></span>
            ))}
          </div>
        ))}
      </div>
      <section className="ruled process" id="process">
        <div className="heading">
          <h2>{t("Этапы работы", "Process")}</h2>
          <small>{t("Сроки и стоимость согласуем после брифа.", "We agree on timing and cost after the brief.")}</small>
        </div>
        <div className="stages">
          {stages.map(([title, text], i) => (
            <article key={title}>
              <b>{pad(i + 1)}</b>
              <h3>{title}</h3>
              <ul>
                {text.split("|").map((v) => <li key={v}>{v}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <ClientNotes quotes={quotes} />
      <Brief request={request} config={config} />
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
