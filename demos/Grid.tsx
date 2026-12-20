import { useEffect, useState } from "react";
import { t } from "../shared";
const tracks = ["Monza", "Spa", "Suzuka"];
const circuits = [
  "M28 105L140 19Q153 10 163 24L217 90L191 102L148 53L85 99L49 91L33 113Z",
  "M12 85L32 32L95 20L131 59L186 22L222 43L190 102L110 77L72 109Z",
  "M12 72Q34 18 98 50L148 78Q189 109 217 49L189 22L113 69L58 103L32 99Z",
];
function lap(ms: number) {
  return (
    Math.floor(ms / 60000) +
    ":" +
    String(Math.floor((ms % 60000) / 1000)).padStart(2, "0") +
    "." +
    String(ms % 1000).padStart(3, "0")
  );
}
export default function Grid() {
  const [track, filter] = useState(0),
    [tick, step] = useState(0),
    [car, tune] = useState(0),
    [level, set] = useState(1),
    [wing, adjust] = useState(5),
    [paused, pause] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => step((n) => n + 1), 2500);
    return () => clearInterval(id);
  }, [paused]);
  const times = ["SATO", "VARGAS", "KLEIN", "SILVA", "REED", "CHEN"]
    .map((driver, i) => ({
      driver,
      team: ["Apex", "Flux", "Orbit"][i % 3],
      ms:
        [82400, 122300, 94600][track] +
        ((i + track * 2) % 6) * 130 +
        Math.round(182 * Math.sin(tick + i * 4)),
    }))
    .sort((a, b) => a.ms - b.ms);
  return (
    <>
      <div className="raceTop">
        <h1>GRID / 24</h1>
        <span>SIM RACING　·　{t("Симуляция", "Simulation")}</span>
        <button aria-pressed={!paused} onClick={() => pause(!paused)}>
          {paused ? "▶ RESUME" : "Ⅱ LIVE"}
        </button>
      </div>
      <section className={"racePhoto round" + track}>
        <div>
          <small>GT SERIES　/　ROUND 0{track + 1}</small>
          <h2>{tracks[track]}</h2>
          <a href="#garage">{t("Настроить болид", "Set up car")} ↘</a>
        </div>
      </section>
      <div className="timing">
        <div className="ranks">
          <div className="tracks">
            {tracks.map((s, i) => (
              <button
                key={s}
                aria-pressed={track === i}
                onClick={() => filter(i)}
              >
                {s}
              </button>
            ))}
          </div>
          <table>
            <thead>
              <tr>
                {["POS", "DRIVER", "TEAM", "LAP", "GAP"].map((v) => (
                  <th key={v}>{v}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {times.map(({ driver, team, ms }, i) => (
                <tr key={driver}>
                  <td>0{i + 1}</td>
                  <td>{driver}</td>
                  <td>{team}</td>
                  <td>{lap(ms)}</td>
                  <td>
                    {i ? "+" + ((ms - times[0].ms) / 1000).toFixed(3) : "P1"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className="circuit">
          <small>TRACK　/　0{track + 1}</small>
          <svg viewBox="0 0 240 130" fill="none" stroke="currentColor">
            <path d={circuits[track]} strokeWidth="5" strokeLinejoin="round" />
            <path strokeDasharray="2 6" d="M5 66H234M116 0V130" />
          </svg>
          <h2>{tracks[track]}</h2>
          <span>
            {[5.793, 7.004, 5.807][track]} KM　 /　 {[11, 19, 18][track]} TURNS
          </span>
        </aside>
      </div>
      <section className="calendar">
        <h2>{t("Ближайшие гран-при", "Upcoming Grands Prix")}</h2>
        <div>
          {tracks.map((s, i) => (
            <button
              key={i}
              onClick={() => filter(i)}
              aria-pressed={track === i}
            >
              <b>{s} ↗</b>
              <span>{[11, 18, 25][i]} / 04　·　18:00 UTC</span>
            </button>
          ))}
        </div>
      </section>
      <section className="pit" id="garage">
        <h2>{t("Настройка болида", "Garage")}</h2>
        <label>
          {t("Машина", "Car")}
          <select value={car} onChange={(e) => tune(+e.target.value)}>
            {["GT4", "GT3", "LMP2"].map((v, i) => (
              <option key={i} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Класс пилота", "License")}
          <select value={level} onChange={(e) => set(+e.target.value)}>
            {["Rookie", "Sport", "Pro"].map((v, i) => (
              <option key={i} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Антикрыло", "Rear wing")} {wing}°
          <input
            type="range"
            min="1"
            max="10"
            value={wing}
            onChange={(e) => adjust(+e.target.value)}
          />
        </label>
        <output>
          {tracks[track]} / {[265, 298, 327][car] - wing * 2} KM/H ·{" "}
          {["ABS + TC", "TC", "NO ASSISTS"][level]}
        </output>
      </section>
    </>
  );
}
