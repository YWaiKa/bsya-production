import { useState, useRef } from "react";
import { t, asset } from "../shared";
const goods = [
  ["Core Tee / 001", 14500],
  ["Denim / 002", 8400],
  ["Hood / 003", 9400],
] as const;
const tones = ["#252527", "#b3ad98", "#d4431f"];
export default function Shift() {
  const drawer = useRef<HTMLDialogElement>(null);
  const [colors, paint] = useState([0, 1, 2]),
    [cart, edit] = useState<Record<string, number>>({});
  const lines = Object.entries(cart).filter(([, n]) => n > 0);
  const total = lines.reduce((s, [key, n]) => s + n * goods[+key[0]][1], 0);
  const update = (key: string, count: number) =>
    edit((prev) => ({ ...prev, [key]: count }));
  return (
    <>
      <div className="drop">
        <h1>SHIFT</h1>
        <button onClick={() => drawer.current?.showModal()}>
          {t("Корзина", "Bag")} [ {lines.reduce((s, [, n]) => s + n, 0)} ]
        </button>
      </div>
      <div className="dropBanner">
        <div>
          OFF GRID
          <br />
          <a href="#drop">{t("Смотреть дроп", "Shop the drop")} ↘</a>
        </div>
      </div>
      <div className="marquee">
        <div>
          {[0, 1].map((n) => (
            <span key={n}>
              OFF GRID　 /　 DROP 01　 /　 STREET UNIFORM　 /　 SHIFT　 /　{" "}
            </span>
          ))}
        </div>
      </div>
      <div className="merch" id="drop">
        {goods.map(([name, price], i) => (
          <article key={name}>
            <div
              className="productShot"
              style={{ "--tone": tones[colors[i]] } as React.CSSProperties}
            >
              <img
                src={asset("photos/" + ["tee", "denim", "hood"][i] + ".webp")}
                alt={name}
              />
              <small>{["Graphite", "Sand", "Rust"][colors[i]]}</small>
            </div>
            <h3>
              {name}
              <span>{price.toLocaleString("ru-RU")} ₽</span>
            </h3>
            <div className="swatches">
              {tones.map((color, j) => (
                <button
                  key={j}
                  aria-label={["Graphite", "Sand", "Rust"][j]}
                  aria-pressed={colors[i] === j}
                  style={{ background: color }}
                  onClick={() => paint(colors.map((v, k) => (i === k ? j : v)))}
                />
              ))}
              <small>ONE SIZE</small>
            </div>
            <button
              className="add"
              onClick={() => {
                const key = i + "-" + colors[i];
                update(key, (cart[key] || 0) + 1);
                drawer.current?.showModal();
              }}
            >
              + {t("В корзину", "Add to bag")}
            </button>
          </article>
        ))}
      </div>
      <dialog className="bag" ref={drawer}>
        <div className="drop">
          <h2>{t("Корзина", "Bag")}</h2>
          <button aria-label="Close" onClick={() => drawer.current?.close()}>
            ×
          </button>
        </div>
        {!lines.length && <p>{t("Корзина пуста", "Your bag is empty")}</p>}
        {lines.map(([key, n]) => (
          <div className="line" key={key}>
            <b
              style={{
                borderLeft: "12px solid " + tones[+key[2]],
                paddingLeft: 8,
              }}
            >
              {goods[+key[0]][0]}
            </b>
            <button aria-label="Remove" onClick={() => update(key, n - 1)}>
              −
            </button>
            {n}
            <button aria-label="Add" onClick={() => update(key, n + 1)}>
              +
            </button>
          </div>
        ))}
        <output>
          {t("Итого", "Total")}　{total.toLocaleString("ru-RU")} ₽
        </output>
      </dialog>
    </>
  );
}
