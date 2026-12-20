import { useState } from "react";
import { t } from "../shared";
const drinks = [
  [
    ["Espresso", 190],
    ["Flat white", 310],
    ["Cappuccino", 285],
    ["Latte", 325],
  ],
  [
    ["Batch brew", 210],
    ["V60", 340],
    ["AeroPress", 315],
  ],
  [
    ["Cold brew", 350],
    ["Espresso tonic", 395],
    ["Iced latte", 365],
  ],
] as const;
const categories = [
  t("Эспрессо-бар", "Espresso bar"),
  t("Фильтр", "Filter"),
  t("Холодное", "Iced"),
];
export default function Cotto() {
  const [category, choose] = useState(0),
    [drink, pick] = useState(1),
    [bean, roast] = useState(0),
    [size, volume] = useState(0),
    [milk, pour] = useState(0);
  const [name, base] = drinks[category][drink];
  const price = base + bean * 40 + size * 55 + [0, 60, 75][milk];
  const volumes =
    name === "Espresso"
      ? [30, 60]
      : name === "Flat white"
        ? [180, 250]
        : [250, 350];
  return (
    <>
      <div className="cottoTop">
        <h1>Cotto</h1>
        <span>
          {t("Кофейня у окна", "A window seat")}
          <br />
          07:30 – 21:00
        </span>
        <a href="#hours">{t("Часы работы", "Opening hours")} ↓</a>
      </div>
      <div className="coffeeCover">
        <div>
          <h2>{t("Время для кофе", "Time for coffee")}</h2>
          <a href="#menu">{t("Собрать свой напиток", "Build your drink")} ↓</a>
        </div>
      </div>
      <div className="coffeeLayout" id="menu">
        <section>
          <div className="menuTypes">
            {categories.map((s, i) => (
              <button
                key={i}
                aria-pressed={i === category}
                onClick={() => {
                  choose(i);
                  pick(0);
                  volume(0);
                  pour(0);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          {drinks[category].map(([s, p], i) => (
            <button
              className="drink"
              key={s}
              onClick={() => {
                pick(i);
                volume(0);
                pour(0);
              }}
              aria-pressed={i === drink}
            >
              <small>0{i + 1}.</small> {s}
              <span>{p} ₽</span>
            </button>
          ))}
        </section>
        <section className="recipe">
          <small>
            {t("Ваш рецепт", "Your recipe")}　/　0{drink + 1}
          </small>
          <h2>{name}</h2>
          <label>
            {t("Зерно", "Beans")}
            <select value={bean} onChange={(e) => roast(+e.target.value)}>
              <option value="0">Brasil · Santos</option>
              <option value="1">Ethiopia · Sidamo (+40 ₽)</option>
            </select>
          </label>
          <div className="row">
            {volumes.map((v, i) => (
              <button
                key={i}
                aria-pressed={i === size}
                onClick={() => volume(i)}
              >
                {v} ml
              </button>
            ))}
          </div>
          <label>
            {t("Молоко", "Milk")}
            <select value={milk} onChange={(e) => pour(+e.target.value)}>
              {[
                t("По рецепту", "Standard"),
                t("Овсяное", "Oat") + " +60 ₽",
                t("Миндальное", "Almond") + " +75 ₽",
              ].map((s, i) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <output>
            {volumes[size]} ml <b>{price} ₽</b>
          </output>
        </section>
      </div>
      <div className="brew">
        <div />
        <article>
          <small>BRASIL / ETHIOPIA</small>
          <h2>{t("Два зерна, два характера", "Two origins, two profiles")}</h2>
          <p>
            {t(
              "Сантос раскрывается шоколадом и орехом в молочных напитках. Сидамо выбираем для фильтра за лёгкую ягодную кислотность.",
              "We use Santos for its chocolate and nut notes in milk. Sidamo brings bright berry acidity to filter coffee.",
            )}
          </p>
        </article>
      </div>
      <div id="hours">
        <i>Cotto.</i>
        <span>
          {t("Будни", "Weekdays")}
          <br />
          07:30 – 21:00
        </span>
        <span>
          {t("Выходные", "Weekends")}
          <br />
          09:00 – 22:00
        </span>
      </div>
    </>
  );
}
