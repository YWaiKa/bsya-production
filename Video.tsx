import { motionPreference } from "./motionPreference";
import { flushSync } from "react-dom";
import { useLayoutEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  X,
} from "lucide-react";
import { asset, t, type Item } from "./shared";
import { Timeline } from "./Timeline";
import { Tabs } from "./Tabs";
import "./player.css";

function clock(v: number) {
  return [Math.floor(v / 60), Math.floor(v % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function Player({ item, close }: { item: Item; close: () => void }) {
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
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLButtonElement
      )
        return;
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
      onClose={close}
      aria-label={item.title}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="viewer" ref={stage}>
        <div className="bar">
          <strong>{item.title}</strong>
          <button
            className="icon"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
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
        {muted && (
          <button
            className="recoverSound"
            onClick={() => {
              video.current!.muted = false;
              start();
            }}
          >
            {t("Включить звук", "Enable sound")}
          </button>
        )}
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
    </dialog>
  );
}
export default function Video({ videos }: { videos: Item[] }) {
  const [filter, set] = useState(""),
    [current, open] = useState<Item>();
  useLayoutEffect(() => {
    const videos = Array.from(
      document.querySelectorAll<HTMLVideoElement>("main video"),
    );
    const pauseHidden = () => {
      for (const v of videos)
        if (document.hidden || (current && v.muted && !v.closest("dialog")))
          v.pause();
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (!entry.isIntersecting) (entry.target as HTMLVideoElement).pause();
    });
    videos.forEach((v) => observer.observe(v));
    pauseHidden();
    document.addEventListener("visibilitychange", pauseHidden);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", pauseHidden);
      videos.filter((v) => !v.closest("dialog")).forEach((v) => v.pause());
    };
  }, [filter, current]);
  const feature =
    videos.find(
      (v) => v.category === "Product Motion" && v.url && !embed(v.url),
    ) || videos.find((v) => v.url && !embed(v.url));
  const items = videos.filter((v) => !filter || v.category === filter);
  return (
    <>
      <div className="page motionHead">
        <div>
          <small className="kicker">BSYA　/　MOTION STUDIO</small>
          <h1>
            {t("Видеомонтаж", "Video editing")}
            <br />
            <em>{t("и моушен", "& motion")}</em>
          </h1>
          <p>
            {t(
              "Монтируем Reels, Shorts и выпуски для YouTube. Создаём моушн-дизайн и рекламные ролики для продуктов. Стоимость согласуем после просмотра исходников.",
              "Reels, Shorts, YouTube episodes, motion design and product films. We quote each project after reviewing your footage.",
            )}
          </p>
        </div>
        {feature && <Reel v={feature} open={open} />}
      </div>
      <Tabs value={filter} choose={set} />
      <section className="grid films">
        {items.map((v, i) => (
          <article
            key={v.url + v.title + i}
            className="card"
            onPointerEnter={(e) => {
              if (
                !document.hidden &&
                e.pointerType === "mouse" &&
                !motionPreference.matches
              )
                e.currentTarget
                  .querySelector("video")
                  ?.play()
                  .catch(() => {});
            }}
            onPointerLeave={(e) =>
              e.currentTarget.querySelector("video")?.pause()
            }
          >
            <figure>
              <img
                src={v.cover ? asset(v.cover) : undefined}
                alt=""
                onError={(e) => {
                  e.currentTarget.hidden = true;
                }}
              />
              {v.url && !embed(v.url) && (
                <video
                  className="still"
                  onPlaying={(e) => e.currentTarget.classList.add("playing")}
                  onPause={(e) => e.currentTarget.classList.remove("playing")}
                  onEnded={(e) => e.currentTarget.classList.remove("playing")}
                  muted
                  preload="metadata"
                  playsInline
                  src={asset(v.url) + "#t=0.25"}
                />
              )}
              {!v.url && <span>{t("Анонс", "Coming soon")}</span>}
            </figure>
            <Timeline clip={v} />
            <div className="heading">
              <h3>{v.title}</h3>
              <span>{v.category}</span>
            </div>
            {v.url && (
              <button
                className="filmOpen"
                aria-label={t("Смотреть ", "Play ") + v.title}
                onClick={() => flushSync(() => open(v))}
              >
                <span>
                  <Play />
                  {t("Смотреть", "Play")}
                </span>
              </button>
            )}
          </article>
        ))}
        {!items.length && <p>{t("Здесь пока нет работ", "No films yet")}</p>}
      </section>
      {current &&
        (embed(current.url) ? (
          <Hosted
            src={embed(current.url)}
            item={current}
            close={() => open(undefined)}
          />
        ) : (
          <Player item={current} close={() => open(undefined)} />
        ))}
    </>
  );
}

function Reel({ v, open }: { v: Item; open: (v: Item) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  return (
    <button
      className="reelHero"
      aria-label={v.title}
      onClick={() => open(v)}
      onPointerEnter={() => {
        if (!document.hidden && !motionPreference.matches)
          ref.current?.play().catch(() => {});
      }}
      onPointerLeave={() => ref.current?.pause()}
    >
      <video
        ref={ref}
        playsInline
        muted
        loop
        preload="metadata"
        src={asset(v.url)}
        poster={asset(v.cover)}
      />
      <span>
        <Play fill="currentColor" /> {v.title}
      </span>
    </button>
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
}: {
  item: Item;
  src: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    ref.current!.showModal();
  }, []);
  return (
    <dialog
      className="screen hosted"
      ref={ref}
      onClose={close}
      data-lenis-prevent
    >
      <div className="caseBar">
        <strong>{item.title}</strong>
        <div />
        <a href={item.url} target="_blank" rel="noopener">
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
    </dialog>
  );
}
