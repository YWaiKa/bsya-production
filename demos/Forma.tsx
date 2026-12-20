import { useState } from "react";
import { t } from "../shared";
function Plan({
  floor,
  land,
  rooms,
}: {
  floor: number;
  land: number;
  rooms: number;
}) {
  const w = 370 + land * 11,
    h = 165 + rooms * 11;
  return (
    <svg
      className="plan"
      viewBox="0 0 1120 310"
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <pattern id="wood" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M1 0V7" opacity=".36" />
        </pattern>
        <g id="tree">
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse
              key={i}
              rx="29"
              ry="38"
              strokeWidth=".55"
              transform={"rotate(" + i * 34 + ")"}
            />
          ))}
        </g>
      </defs>
      <path
        strokeDasharray="9 3"
        d="M44 32H1070V279H44ZM62 24V288M1050 24V288"
      />
      {[
        [104, 84],
        [145, 226],
        [186, 90],
        [233, 170],
        [963, 92],
        [894, 191],
        [1005, 216],
        [779, 256],
        [317, 70],
      ].map(([x, y], i) => (
        <use key={i} href="#tree" x={x} y={y} opacity=".53" />
      ))}
      <g transform={"translate(" + (560 - w / 2) + " " + (150 - h / 2) + ")"}>
        <rect x="-32" y="-8" width={w + 64} height={h + 24} fill="url(#wood)" />
        <rect width={w} height={h} fill="#f3f0e8" strokeWidth="4" />
        {Array.from({ length: rooms + floor }, (_, i) => {
          const cw = w / (rooms + floor);
          return (
            <g transform={"translate(" + cw * i + " 0)"} key={i}>
              <path d={"M0 0V94H" + (cw - 24) + "m24 0V0"} strokeWidth="2.4" />
              <rect x={cw / 2 - 21} y="6" width="42" height="58" />
              <path d={"M" + (cw / 2 - 21) + " 20h42"} />
              <text x="8" y="84">
                0{i + 1}
              </text>
              <path
                d={"M" + (cw - 24) + " 94v-21q21 0 23 21"}
                strokeWidth=".7"
              />
            </g>
          );
        })}
        <path
          d={
            "M0 118H72V" +
            h +
            "M" +
            (w - 95) +
            " 94V" +
            h +
            "M" +
            (w - 95) +
            " 142h95"
          }
          strokeWidth="3"
        />
        <rect x="9" y="132" width="48" height="19" rx="8" />
        <rect x={w - 70} y="108" width="42" height="15" />
        {floor ? (
          <g>
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={"M" + (115 + i * 11) + " 122v44"} />
            ))}
          </g>
        ) : (
          <>
            <rect x="104" y="131" width="100" height="33" />
            {[121, 154, 187].map((x) => (
              <circle key={x} cx={x} cy="120" r="7" />
            ))}
          </>
        )}
        <path d={"M" + (w - 130) + " 134v39h-97v-16h82v-23Z"} fill="#c6c2b5" />
        <path d={"M0 -21H" + w + "m0 -5v10M0 -26v10"} />
        <text x={w / 2} y="-26">
          {Math.round(w * 29)} mm
        </text>
      </g>
      <path d="M1088 75V34l-6 15h12l-6-15" />
      <text x="1084" y="27">
        N
      </text>
      <text x="50" y="302">
        FORMA　/　A.0{floor + 1}
      </text>
      <text x="954" y="302">
        1 : 100
      </text>
    </svg>
  );
}
import { asset } from "../shared";
export default function Forma() {
  const [shot, show] = useState(0);
  const photos = ["atrium", "salon", "villa"];
  const [floor, change] = useState(0),
    [land, area] = useState(12),
    [rooms, split] = useState(3);
  return (
    <>
      <div className="folio">
        <b>Forma.</b>
        <a href="#plot">{t("Расчёт участка", "Land estimate")} ↓</a>
      </div>
      <section className="villa">
        <img
          key={shot}
          fetchPriority="high"
          src={asset("photos/" + photos[shot] + ".webp")}
          alt="Forma"
        />
        <div>
          <small>RESIDENCE 01　/　CASA LUZ</small>
          <h1>{t("Дом света", "House of light")}</h1>
          <p>
            {t(
              "Камень, дерево и стекло. Частная резиденция с открытой галереей и внутренним двором.",
              "Stone, timber and glass. A private residence with an open gallery and a courtyard.",
            )}
          </p>
        </div>
        <div className="galleryKeys">
          {photos.map((p, i) => (
            <button key={p} aria-pressed={i === shot} onClick={() => show(i)}>
              0{i + 1}
            </button>
          ))}
        </div>
      </section>
      <div className="editorial">
        <small>CASA LUZ　/　01 + 02</small>
        <h2>{t("Планировка", "Floor plans")}</h2>
        <Plan floor={floor} rooms={rooms} land={land} />
        <div className="floors">
          <button aria-label="Previous floor" onClick={() => change(1 - floor)}>
            ←
          </button>
          {[
            t("Первый этаж", "Ground floor"),
            t("Второй этаж", "Upper floor"),
          ].map((v, i) => (
            <button
              key={i}
              aria-pressed={i === floor}
              onClick={() => change(i)}
            >
              {v}
            </button>
          ))}
          <button aria-label="Next floor" onClick={() => change(1 - floor)}>
            →
          </button>
        </div>
      </div>
      <div id="plot">
        <h2>{t("Участок", "Plot size")}</h2>
        <label>
          {t("Площадь", "Land")} · {land * 100} m²
          <input
            type="range"
            min="6"
            max="24"
            value={land}
            onChange={(e) => area(+e.target.value)}
          />
        </label>
        <label>
          {t("Комнат на этаже", "Rooms on floor")} · {rooms + floor}
          <input
            type="range"
            min="2"
            max="5"
            value={rooms}
            onChange={(e) => split(+e.target.value)}
          />
        </label>
        <output>
          {(land * 185000).toLocaleString("ru-RU")} ₽
          <small>
            {t("Земля · 185 000 ₽ за сотку", "Land only · ₽185,000 per 100 m²")}
          </small>
        </output>
      </div>
    </>
  );
}
