import { motionPreference } from "./motionPreference";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  X,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { asset, t, telegramUrl, type Config, type Testimonial, type Item } from "./shared";
import { useWorkLink, CopyLink } from "./useWorkLink";
import ClientNotes from "./ClientNotes";
import { Tabs } from "./Tabs";
import "./player.css";
import "./films.css";

function clock(v: number) {
  return [Math.floor(v / 60), Math.floor(v % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
type PlayerProps = { item: Item; close: () => void; previous?: () => void; next?: () => void; tg: string };
function filmContact(item: Item, tg: string) {
  return tg + "?text=" + encodeURIComponent(t(
    "Здравствуйте! Хочу обсудить монтаж в стиле «" + item.title + "». Формат: " + item.category + ".",
    "Hi! I’d like to discuss a video in the style of " + item.title + ". Format: " + item.category + "."
  ));
}
function Player({ item, close, previous, next, tg }: PlayerProps) {
  const dialog = useRef<HTMLDialogElement>(null),
    video = useRef<HTMLVideoElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const [playing, play] = useState(false),
    [time, seek] = useState(0),
    [duration, length] = useState(0),
    [muted, mute] = useState(false),
    [error, fail] = useState(false),
    [full, expand] = useState(false),
    [portrait, orient] = useState(item.category === "Reels / Shorts");
  const fallback = /^videos\/(volt_berry|nexus_pay|aura_x1)\.mp4$/.test(
    item.url,
  );
  function start() {
    const el = video.current!;
    if (el.error) {
      fail(true);
      return;
    }
    el.play().catch((e) => {
      if (e.name === "NotAllowedError") {
        el.muted = true;
        if (el.error) {
          fail(true);
          return;
        }
        el.play().catch(() => play(false));
      } else if (e.name !== "AbortError") fail(true);
    });
  }
  useLayoutEffect(() => {
    const modal = dialog.current!,
      el = video.current!;
    modal.showModal();
    el.muted = false;
    el.volume = 1;
    const sync = () => expand(document.fullscreenElement === stage.current);
    const keys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey)
        return;
      if (e.key === " " && (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) return;
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        if (Number.isFinite(el.duration))
          el.currentTime = Math.max(
            0,
            Math.min(
              el.duration,
              el.currentTime + (e.key === "ArrowRight" ? 5 : -5),
            ),
          );
      }
      if (e.key === "m") el.muted = !el.muted;
      if (e.key === "f") void fullscreen();
    };
    modal.addEventListener("keydown", keys);
    modal.focus();
    document.addEventListener("fullscreenchange", sync);
    start();
    return () => {
      el.pause();
      modal.close();
      modal.removeEventListener("keydown", keys);
      document.removeEventListener("fullscreenchange", sync);
    };
  }, []);
  function toggle() {
    if (video.current!.paused) start();
    else video.current!.pause();
  }
  async function fullscreen() {
    const el = video.current! as HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    };
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (stage.current?.requestFullscreen)
        await stage.current.requestFullscreen();
      else if (el.webkitEnterFullscreen) el.webkitEnterFullscreen();
      else expand(!full);
    } catch {
      expand(!full);
    }
  }
  return (
    <dialog
      className={
        "screen " + (portrait ? "vertical " : "") + (full ? "expanded" : "")
      }
      data-lenis-prevent
      ref={dialog}
      onCancel={e => {e.preventDefault(); close();}}
      aria-label={item.title}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="viewer" ref={stage}>
        <div className="bar">
          {previous && <button aria-label={t("Предыдущий ролик", "Previous film")} onClick={previous}><ArrowLeft /></button>}
          <strong>{item.title}</strong>
          {next && <button aria-label={t("Следующий ролик", "Next film")} onClick={next}><ArrowRight /></button>}
          <CopyLink />
          <button
            className="icon"
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        <video
          ref={video}
          playsInline

          preload="metadata"
          poster={item.cover ? asset(item.cover) : undefined}

          onClick={toggle}
          onPlay={() => play(true)}
          onPause={() => play(false)}
          onVolumeChange={(e) => mute(e.currentTarget.muted)}
          onDoubleClick={() => void fullscreen()}
          onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
          onLoadedMetadata={({ currentTarget: v }) => {
            length(Number.isFinite(v.duration) ? v.duration : 0);
            orient(v.videoHeight > v.videoWidth);
          }}
          onError={() => fail(true)}
          onEnded={() => play(false)}
        >
          <source
            src={asset(item.url)}
            type={item.url.endsWith(".mp4") ? "video/mp4" : undefined}
            onError={() => {
              if (!fallback) fail(true);
            }}
          />
          {fallback && (
            <source
              src={asset(item.url.replace(".mp4", ".webm"))}
              type="video/webm"
              onError={() => fail(true)}
              onEnded={() => play(false)}
            />
          )}
        </video>
        {error ? (
          <button
            onClick={() => {
              fail(false);
              video.current!.load();
              start();
            }}
          >
            {t("Не удалось загрузить. Повторить", "Playback failed. Retry")}
          </button>
        ) : (
          <div className="bar transport">
            <button aria-label="Play / pause" onClick={toggle}>
              {playing ? <Pause /> : <Play />}
            </button>
            <output>
              {clock(time)} / {clock(duration)}
            </output>
            <input
              aria-label="Time"
              type="range"
              min={0}
              max={duration}
              step={0.01}
              value={time}
              onChange={(e) => {
                video.current!.currentTime = +e.target.value;
                seek(+e.target.value);
              }}
            />
            <button
              aria-label="Sound"
              aria-pressed={!muted}
              onClick={() => (video.current!.muted = !muted)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button aria-label="Fullscreen" onClick={fullscreen}>
              {full ? <Minimize /> : <Maximize />}
            </button>
          </div>
        )}
      </div>
      {tg && !full && <a className="filmAsk" target="_blank" rel="noopener noreferrer" href={filmContact(item,tg)}>
        {t("Обсудить похожий ролик","Discuss a similar film")} <ArrowUpRight />
      </a>}
    </dialog>
  );
}
export default function Video({ videos, config, quotes }: { videos: Item[]; config: Config; quotes: Testimonial[] }) {
  const [filter, set] = useState("");
  const playable = videos.filter(v => v.url);
  const links = useWorkLink("film", playable);
  const current = playable[links.index];
  const open = (item: Item) => links.show(playable.indexOf(item));
  const tg = telegramUrl(config);
  const feature = playable.find(v => v.category === "Product Motion" && !embed(v.url))
    || playable.find(v => v.category !== "Reels / Shorts") || playable[0];
  const items = videos.filter(v => !filter || v.category === filter);
  const vertical = items.filter(v => v.category === "Reels / Shorts");
  const widescreen = items.filter(v => v.category !== "Reels / Shorts");
  const queue = items.filter(v => v.url);
  const sequence = queue.includes(current) ? queue : playable;
  const step = (i: number) => open(sequence[(sequence.indexOf(current) + sequence.length + i) % sequence.length]);
  const actions = {
    item: current,
    close: links.close,
    tg,
    previous: sequence.length > 1 ? () => step(-1) : undefined,
    next: sequence.length > 1 ? () => step(1) : undefined,
  };
  useLayoutEffect(() => {
    const previews = Array.from(document.querySelectorAll<HTMLVideoElement>(".clipThumb"));
    const pauseHidden = () => {
      if (current || document.hidden) previews.forEach(v => v.pause());
      if (document.hidden) document.querySelector<HTMLVideoElement>("dialog video")?.pause();
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (!entry.isIntersecting) (entry.target as HTMLVideoElement).pause();
    });
    previews.forEach(v => observer.observe(v));
    pauseHidden();
    document.addEventListener("visibilitychange", pauseHidden);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", pauseHidden);
      previews.forEach(v => v.pause());
    };
  }, [filter, current]);
  return (
    <>
      <section className="motionHead">
        <div className="motionOffer">
          <small className="studioLine"><span className="hatch" aria-hidden="true" />BSYA / MOTION STUDIO</small>
          <h1>{t("Видеомонтаж", "Video editing")}<br /><em>{t("и моушен","& motion")}</em></h1>
          <p>{t("Собираем короткие вертикальные ролики, выпуски для YouTube и продуктовую рекламу. Стоимость оценим по исходникам.", "Short vertical cuts, YouTube episodes and product films. Send your footage for a quote.")}</p>
          {tg && <a className="btn primary" href={tg + "?text=" + encodeURIComponent(t("Здравствуйте! Хочу обсудить монтаж видео.", "Hi! I’d like to discuss video editing."))}>
            {t("Обсудить монтаж","Discuss a video")} <ArrowUpRight /></a>}
        </div>
        {feature && <Clip item={feature} open={open} hero />}
      </section>
      <section className="films" aria-label={t("Портфолио видео","Video portfolio")}>
        <div className="filmTitle">
          <h2>{t("Работы","Films")} <small>({String(items.length).padStart(2,"0")})</small></h2>
          <Tabs value={filter} choose={set} />
        </div>
        {[widescreen,vertical].map((group,i) => group.length > 0 &&
          <div className={i ? "filmGrid verticalGrid" : "filmGrid"} key={i}>
            {group.map((item,k) => <Clip key={item.url + k} item={item} open={open} />)}
          </div>)}
        {!items.length && <p>{t("В этом формате пока нет работ.", "No films in this format yet.")}</p>}
      </section>
      <ClientNotes quotes={quotes} />
      {current && (embed(current.url) ?
        <Hosted key={current.url} src={embed(current.url)} {...actions} /> :
        <Player key={current.url} {...actions} />)}
    </>
  );
}

function Clip({item, open, hero=false}: { item:Item; open: (v:Item) => void; hero?:boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [poster, showPoster] = useState(!!item.cover);
  const local = item.url && !embed(item.url);
  const label = t("Смотреть ", "Play ") + item.title;
  return (
    <article className={hero ? "reelHero" : "card"}>
      <figure>
        {poster && <img src={asset(item.cover)} alt="" loading={hero ? "eager":"lazy"}
          fetchPriority={hero ? "high" : "auto"} decoding="async" onError={() => showPoster(false)}/>}
        {!poster && <strong className="posterTitle">{item.title}</strong>}
        {local && <video ref={ref} className="clipThumb" muted playsInline loop
          preload="none" aria-hidden="true"
          onPlaying={e => e.currentTarget.classList.add("playing")}
          onPause={e => e.currentTarget.classList.remove("playing")}
          onError={e => e.currentTarget.classList.remove("playing")}
          src={asset(item.url)} />}
        {item.url ? (
          <button className="filmOpen" aria-haspopup="dialog" aria-label={label}
            onPointerEnter={e => {
              if (e.pointerType === "mouse" && !document.hidden && !motionPreference.matches)
                ref.current?.play().catch(() => {});
            }}
            onPointerLeave={() => ref.current?.pause()}
            onClick={() => open(item)}>
            <span><Play fill="currentColor" />{hero && item.title}</span>
          </button>
        ) : <span className="coming">{t("Анонс", "Coming soon")}</span>}
      </figure>
      {!hero && <div className="filmCaption">
        <h3>{item.title}</h3>
        <small>{item.category}</small>
      </div>}
    </article>
  );
}
function embed(url: string) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www\.|m\.)/, "");
    if (["youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host)) {
      const id = u.searchParams.get("v") || u.pathname.split("/").pop();
      if (id && /^[\w-]{11}$/.test(id))
        return "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
    }
    if (["vimeo.com", "player.vimeo.com"].includes(host)) {
      const id = u.pathname.split("/").pop();
      if (id && /^\d+$/.test(id))
        return "https://player.vimeo.com/video/" + id + "?autoplay=1";
    }
  } catch {}
  return "";
}
function Hosted({
  item,
  src,
  close,
  previous,
  next,
  tg,
}: PlayerProps & {src: string}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="screen hosted"
      ref={ref}
      onCancel={e => {e.preventDefault(); close();}}
      aria-label={item.title}
      data-lenis-prevent
    >
      <div className="caseBar">
        {previous && <button aria-label={t("Предыдущий ролик", "Previous film")} onClick={previous}><ArrowLeft /></button>}
        <strong>{item.title}</strong>
        {next && <button aria-label={t("Следующий ролик", "Next film")} onClick={next}><ArrowRight /></button>}
        <div />
        <CopyLink />
        <a href={item.url} target="_blank" rel="noopener" aria-label={t("Открыть источник","Open original")}>
          ↗
        </a>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      <iframe
        title={item.title}
        src={src}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
      {tg && <a className="filmAsk" target="_blank" rel="noopener noreferrer" href={filmContact(item,tg)}>
        {t("Обсудить похожий ролик","Discuss a similar film")} <ArrowUpRight />
      </a>}
    </dialog>
  );
}
