import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { asset, en, t, telegramUrl, type Config, type Item } from "./shared";
import { Showroom } from "./Showroom";
import { useWorkLink } from "./useWorkLink";
import "./design.css";

export default function Design({items, config}: {items:Item[];config:Config}) {
  const [filter, choose] = useState("");
  const work = useWorkLink("case",items);
  const category = (item:Item) => en && item.en || item.category;
  const visible = items.filter(item => !filter || category(item) === filter);
  const tg = telegramUrl(config);
  const current = items[work.index];
  return <section className="designPage">
    <div className="designLead">
      <h1>{t("Графический","Graphic")}<br/><em>{t("дизайн","design")}</em></h1>
      <div>
        <p>{t("Разрабатываем логотипы, фирменный стиль и оформление для соцсетей. В подборке собрали концепты студии.", "Logos, visual identities and social campaigns. A selection of our studio concepts.")}</p>
        {tg && <a className="btn primary" href={tg}>{t("Обсудить дизайн","Discuss design")} <ArrowUpRight /></a>}
      </div>
    </div>
    {items.length > 0 && <div className="designFilter row" role="group" aria-label={t("Категории","Categories")}>
      {["",...new Set(items.map(category).filter(Boolean))].map(c=>
        <button key={c} aria-pressed={filter===c} onClick={()=>choose(c)}>{c || t("Все работы","All work")}</button>)}
    </div>}
    <div className="designGrid">
      {visible.map(item=><button className="designPiece" key={items.indexOf(item)} aria-haspopup="dialog" onClick={()=>work.show(items.indexOf(item))}>
        <img src={asset(item.cover)} alt="" width="1400" height="1000" loading={items.indexOf(item)<2?"eager":"lazy"}/>
        <span><strong>{item.title}</strong><small>{category(item)}</small><ArrowUpRight /></span>
      </button>)}
    </div>
    {current && <Showroom sites={items.map(item=>({...item,screens:[item.cover,...(item.screens||[])]}))}
      index={work.index} set={work.show} close={work.close}
      contact={tg && tg+"?text="+encodeURIComponent(t("Здравствуйте! Хочу обсудить дизайн в стиле ","Hi! I’d like to discuss design inspired by ")+current.title)}/>}
  </section>;
}
