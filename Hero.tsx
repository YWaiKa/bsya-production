import { useState } from "react";
import { ArrowDown, ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { type Item, t, asset, en } from "./shared";
import Silk from "./Silk";

function Featured({ sites, show }: {sites: Item[]; show: (i: number) => void}) {
  const [selected, select] = useState(0);
  const item = sites[selected];
  if (!item) return null;
  return (
    <aside className="spotlight" aria-label={t("Работы студии", "Studio projects")}>
      <button className="spotOpen" onClick={() => show(selected)}
        aria-label={t("Посмотреть кейс ", "View case ") + item.title}>
        <img key={item.cover} src={asset(item.cover)} alt="" width="136" height="88" decoding="async" />
        <span aria-live="polite" aria-atomic="true">
          <strong>{item.title}<ArrowUpRight /></strong>
          <small>{en ? item.en || item.category : item.category}</small>
        </span>
      </button>
      {sites.length > 1 && <div className="spotControls">
        <button className="icon" aria-label={t("Предыдущая работа","Previous work")} onClick={() => select((selected - 1 + sites.length) % sites.length)}><ArrowLeft /></button>
        <button className="icon" aria-label={t("Следующая работа","Next work")} onClick={() => select((selected + 1) % sites.length)}><ArrowRight /></button>
      </div>}
    </aside>
  );
}

export default function Hero({sites, show}: {sites: Item[]; show: (i: number) => void}) {
  return <section className="mast" aria-label="BSYA Production">
    <Silk />
    <p className="manifest">
      {t("Нас двое. Вместе ведём проект от первого эскиза до запуска сайта и премьеры ролика.",
        "Two people. One studio. From the first sketch to launch day and the final cut.")}
    </p>
    <div className="introText">
      <div className="mastTitle">
        <h1 aria-label="BSYA PRODUCTION">
          {["BSYA", "PRODUCTION"].map(word =>
            <span key={word}>{word.split("").map((c, i) => <i key={i}>{c}</i>)}</span>
          )}
        </h1>
      </div>
      <div className="introOffer">
        <p>
          {t("Создаём сайты и айдентику,", "We build websites and identities,")}<br />
          {t("монтируем видео и делаем моушен.", "edit video and design motion.")}
        </p>
        <div className="actions">
          <a className="btn" href="#brief">{t("Обсудить проект", "Start a project")}<ArrowUpRight /></a>
          {sites.length > 0 && <a className="toWork" href="#work">{t("Все работы", "View work")} <ArrowDown /></a>}
        </div>
      </div>
      <Featured sites={sites} show={show} />
    </div>
  </section>;
}
