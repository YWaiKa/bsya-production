import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Minimize2, X } from "lucide-react";
import { type Item, t, en, asset } from "./shared";
import { motionPreference } from "./motionPreference";
import { CopyLink } from "./useWorkLink";

export function Artwork({ item }: {item: Item}) {
  const id = item.url?.match(/^demo\/(\w+)\/?$/)?.[1];
  return (
    <span className={"artwork art-" + (id || "custom")}>
      <img decoding="async" loading={id === "forma" ? "eager" : "lazy"}
        src={asset(item.cover)} alt="" />
      {id && id !== "mint" && <b aria-hidden="true">{item.title}</b>}
    </span>
  );
}

function Screens({item}: {item: Item}) {
  const frames = item.screens?.filter(Boolean) || [];
  const [picked, choose] = useState(0);
  const [zoom, enlarge] = useState(false);
  const [broken, fail] = useState<string[]>([]);
  if (!frames.length) return <Artwork item={item} />;
  const frame = frames[picked];
  const labels = [t("Обзор", "Overview"), t("Детали", "Detail"), t("Мобильная версия", "Mobile")];
  return (
    <div className={"caseScreens" + (zoom ? " zoomed" : "")}
      onKeyDown={e => {
        if (e.key === "Escape" && zoom) {
          e.preventDefault();
          enlarge(false);
        }
      }}>
      <button className="screenFrame" type="button" aria-expanded={zoom}
        aria-label={zoom ? t("Свернуть экран", "Collapse image") : t("Увеличить экран", "Enlarge image")}
        onClick={() => enlarge(!zoom)}>
        {broken.includes(frame) ? <Artwork item={item} /> :
          <img className="detail" key={frame} src={asset(frame)} alt={item.title + " / " + (picked + 1)}
            onError={() => fail(prev => [...prev, frame])} />}
        <span>{zoom ? <Minimize2 /> : <Maximize2 />}</span>
      </button>
      {frames.length > 1 && <div className="screenOptions" role="group" aria-label={t("Экраны проекта", "Project screens")}>
        {frames.map((url,i) => (
          <button key={i} aria-pressed={i===picked} onClick={() => choose(i)}>
            {url.includes("-mobile.") ? labels[2] : i < 2 ? labels[i] : t("Экран ", "Screen ") + (i + 1)}
          </button>
        ))}
      </div>}
    </div>
  );
}

export function Showroom({sites, index, set, close, order, contact}: {
  sites: Item[]; index: number; set: (n: number) => void; close: () => void; order?: (name: string) => void; contact?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const item = sites[index];
  const task = (en && item.taskEn) || item.task;
  const solution = (en && item.solutionEn) || item.solution;
  const move = (offset: number) => set((index + sites.length + offset) % sites.length);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const source = document.activeElement;
    const bounds = source?.closest(".folioCard, .spotOpen")?.getBoundingClientRect();
    dialog.showModal();
    if (bounds && !motionPreference.matches) {
      const rect = [bounds.top,innerWidth-bounds.right,innerHeight-bounds.bottom,bounds.left]
        .map(n => Math.max(0,n) + "px").join(" ");
      dialog.animate([{clipPath: "inset(" + rect + " round 10px)"}, {clipPath:"inset(0px round 0px)"}],
        {duration:580,easing:"cubic-bezier(.16,1,.3,1)"});
    }
    return () => dialog.close();
  }, []);
  useLayoutEffect(() => {ref.current!.scrollTop = 0}, [index]);
  return (
    <dialog className="story" ref={ref} data-lenis-prevent
      onCancel={e => {e.preventDefault(); close();}}
      onKeyDown={e => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }} aria-label={item.title}>
      <div className="caseBar">
        <button aria-label="Previous" disabled={sites.length < 2} onClick={() => move(-1)}><ArrowLeft /></button>
        <strong aria-live="polite">{item.title}</strong>
        <button aria-label="Next" disabled={sites.length < 2} onClick={() => move(1)}><ArrowRight /></button>
        <div />
        <CopyLink key={item.title} />
        <button aria-label="Close" onClick={close}><X /></button>
      </div>
      <div className="spread" key={item.title + index}>
        <Screens item={item} />
        <div className="storyText">
          <small>{String(index+1).padStart(2,"0")} / {en ? item.en || item.category : item.category}</small>
          <h2>{item.title}</h2>
          {task && <><strong>{t("Задача", "Challenge")}</strong><p>{task}</p></>}
          {solution && <><strong>{t("Решение", "Approach")}</strong><p>{solution}</p></>}
          {contact && <a className="primary" href={contact} target="_blank" rel="noopener noreferrer">{t("Обсудить дизайн","Discuss design")} <ArrowUpRight /></a>}
          {order && <button className="primary" onClick={() => order(item.title)}>
            {t("Заказать похожий", "Start a similar project")} <ArrowUpRight />
          </button>}
        </div>
      </div>
    </dialog>
  );
}
