import { useEffect, useRef, useState } from "react";
import { asset, en, t } from "../shared";
import { Pause, Play } from "lucide-react";
type Mark = { word: string; time: number };
const stamp = (time: number) =>
  "00:" + String(Math.floor(time)).padStart(2, "0");
export default function Echo() {
  const ref = useRef<HTMLAudioElement>(null);
  const [words, fill] = useState<Mark[]>([]),
    [time, seek] = useState(0),
    [running, play] = useState(false),
    [year, cycle] = useState(false),
    [plan, select] = useState(1),
    [duration, len] = useState(0),
    [error, fail] = useState(false);
  const stem = asset("media/voice-" + (en ? "en" : "ru"));
  useEffect(() => {
    fetch(stem + ".json")
      .then((r) => r.json())
      .then(fill)
      .catch(() => fail(true));
  }, [stem]);
  function go(v: number) {
    const a = ref.current!;
    a.currentTime = v;
    seek(v);
    a.play().catch(() => fail(true));
  }
  const groups: Mark[][] = [];
  words.forEach((v, i) => {
    if (!i || words[i - 1].word.endsWith(".")) groups.push([]);
    groups.at(-1)!.push(v);
  });
  return (
    <>
      <div className="echoNav">
        <b>
          echo<span>.ai</span>
        </b>
        <a href="#notes">{t("Расшифровка", "Transcript")}</a>
        <a href="#plans">{t("Тарифы", "Plans")}</a>
      </div>
      <div className="echoLead">
        <div>
          <small>VOICE TO TEXT　 /　 STUDIO</small>
          <h2>{t("Найдите момент по слову", "Find the moment by word")}</h2>
          <p>
            {t(
              "Перейдите из расшифровки к нужной секунде записи.",
              "Jump from the transcript to the exact second in your recording.",
            )}
          </p>
        </div>
      </div>
      <div id="notes">
        <aside className="speakers">
          <small>WORKSPACE / 01</small>
          <h1>{t("Запуск коллекции", "Collection launch")}</h1>
          <small>
            {en ? "English" : "Русский"} · MP3 · {stamp(duration)}
          </small>
          <audio
            ref={ref}
            src={stem + ".mp3"}
            preload="auto"
            onError={() => fail(true)}
            onLoadedMetadata={(e) => len(e.currentTarget.duration)}
            onPlay={() => play(true)}
            onPause={() => play(false)}
            onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
          />
          <div className="deck">
            <button
              aria-label="Play / pause"
              onClick={() =>
                running ? ref.current!.pause() : go(time >= duration ? 0 : time)
              }
            >
              {running ? <Pause /> : <Play />}
            </button>
            <input
              aria-label="Time"
              type="range"
              min="0"
              max={duration}
              value={time}
              step=".01"
              onChange={(e) => go(+e.target.value)}
            />
            <output>{stamp(time)}</output>
          </div>
          {error ? (
            <p role="alert">{t("Запись недоступна", "Audio unavailable")}</p>
          ) : (
            <small>
              {t(
                "Нажмите на слово, чтобы услышать его в контексте.",
                "Select any word to play it in context.",
              )}
            </small>
          )}
        </aside>
        <div className="script">
          {groups.map((line) => (
            <div key={line[0].time}>
              <button onClick={() => go(line[0].time)}>
                {stamp(line[0].time)}
              </button>
              <div>
                {line.map((mark) => (
                  <button
                    key={mark.time}
                    aria-current={
                      time >= mark.time &&
                      time < (words[words.indexOf(mark) + 1]?.time ?? duration)
                    }
                    onClick={() => go(mark.time)}
                  >
                    {mark.word}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <section id="plans">
        <div className="priceHead">
          <h2>{t("Тарифы", "Choose a plan")}</h2>
          {[t("Месяц", "Monthly"), t("Год (−20%)", "Yearly (−20%)")].map(
            (s, i) => (
              <button
                key={i}
                aria-pressed={year === !!i}
                onClick={() => cycle(!!i)}
              >
                {s}
              </button>
            ),
          )}
        </div>
        <div className="plans">
          {["Solo", "Team", "Studio"].map((s, i) => (
            <article key={s} data-selected={plan === i}>
              <h3>{s}</h3>
              <b>
                {([450, 990, 2490][i] * (year ? 9.6 : 1)).toFixed(0)} ₽
              </b> / {year ? t("год", "year") : t("мес.", "mo")}
              <p>
                {[90, 350, 1200][i]}{" "}
                {t("минут ежемесячно", "minutes each month")}
              </p>
              <small>{["TXT", "TXT + SRT", "TXT + SRT + API"][i]}</small>
              <button aria-pressed={plan === i} onClick={() => select(i)}>
                {plan === i ? t("Выбран", "Selected") : t("Выбрать", "Select")}
              </button>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
