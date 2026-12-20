import { useState } from "react";
import { t } from "../shared";
const usd = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const spans = ["24H", "7D", "1M", "1Y"];
const rate = 3420;
export default function Mint() {
  const [range, zoom] = useState(1),
    [reverse, flip] = useState(false),
    [qty, type] = useState("0.5"),
    [eth, balance] = useState(4),
    [cursor, hover] = useState(59);
  const [history, save] = useState([
    "+ 0.84 ETH",
    "− 1,200 USDT",
    "+ 2.50 ETH",
  ]);
  const amount = Number(qty),
    result = amount * (reverse ? 1 / rate : rate),
    usdt = 29360 - eth * rate;
  const enough =
    amount > 0 && Number.isFinite(amount) && amount <= (reverse ? usdt : eth);
  const origin = reverse ? "USDT" : "ETH",
    target = reverse ? "ETH" : "USDT";
  const val = (i: number) =>
    29360 +
    (i - 59) * [9, 35, 76, 174][range] +
    (Math.sin(i * 0.27 + range) + Math.sin(i * 1.74) * 0.5) *
      [78, 180, 405, 850][range] *
      (1 - i / 59);
  const series = Array.from({ length: 60 }, (_, i) => val(i));
  const lo = Math.min(...series),
    hi = Math.max(...series);
  const y = (i: number) => 165 - (145 * (series[i] - lo)) / (hi - lo);
  const pts = series.map((_, i) => i * 10 + "," + y(i)).join(" ");
  function swap() {
    if (!enough) return;
    balance(+(eth + (reverse ? result : -amount)).toFixed(10));
    save(
      [
        qty +
          " " +
          origin +
          " → " +
          (reverse ? result.toFixed(5) : usd(result)) +
          " " +
          target,
        ...history,
      ].slice(0, 5),
    );
    type("");
  }
  return (
    <>
      <div className="walletNav">
        <h1>
          Mint<span>.</span>
        </h1>
        <div className="mintLinks">
          <a href="#assets">{t("Активы", "Assets")}</a>
          <a href="#swap">{t("Обмен", "Swap")}</a>
          <a href="#ledger">{t("История", "History")}</a>
        </div>
      </div>
      <div className="wallet">
        <section className="chart">
          <small>{t("Стоимость портфеля", "Portfolio value")} / USD</small>
          <strong>$ {usd(series[cursor])}</strong>
          <div className="ranges">
            {spans.map((s, i) => (
              <button
                key={i}
                aria-pressed={i === range}
                onClick={() => {
                  zoom(i);
                  hover(59);
                }}
              >
                {s}
              </button>
            ))}
            <b>+{((series[59] / series[0] - 1) * 100).toFixed(2)}%</b>
          </div>
          <svg
            viewBox="0 0 590 184"
            preserveAspectRatio="none"
            onPointerLeave={() => hover(59)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              hover(
                Math.max(
                  0,
                  Math.min(
                    59,
                    Math.round(((e.clientX - r.left) * 59) / r.width),
                  ),
                ),
              );
            }}
          >
            <path
              d="M0 25H590M0 72H590M0 120H590M0 168H590"
              stroke="currentColor"
              opacity=".14"
            />
            <polygon
              points={"0,184 " + pts + " 590,184"}
              fill="#b3a5fd"
              opacity=".25"
            />
            <polyline
              points={pts}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              d={"M" + cursor * 10 + " 0v184"}
              stroke="currentColor"
              strokeDasharray="4 5"
            />
            <circle cx={cursor * 10} cy={y(cursor)} r="5" fill="currentColor" />
          </svg>
        </section>
        <section className="swap" id="swap">
          <h2>{t("Обмен", "Swap")}</h2>
          <label>
            {origin}{" "}
            <input
              type="number"
              step="any"
              min="0"
              value={qty}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <button
            aria-label="Reverse"
            onClick={() => {
              flip(!reverse);
              type(reverse ? "0.5" : "1710");
            }}
          >
            ⇅
          </button>
          <output>
            {reverse ? result.toFixed(6) : usd(result)} {target}
          </output>
          <small>
            1 ETH = 3,420 USDT ·{" "}
            {t("Расчёт без реальной транзакции", "Local calculation only")}
          </small>
          <button disabled={!enough} onClick={swap}>
            {amount > 0 && !enough
              ? t("Недостаточно средств", "Insufficient balance")
              : t("Обменять", "Swap tokens")}
          </button>
        </section>
        <section>
          <h2 id="assets">{t("Активы", "My assets")}</h2>
          {[
            [eth.toFixed(5), "ETH", usd(eth * rate)],
            [usd(usdt), "USDT", usd(usdt)],
          ].map(([n, s, d]) => (
            <div key={s} className="assetLine">
              <b>{s}</b>
              {n}
              <span>${d}</span>
            </div>
          ))}
        </section>
        <section>
          <h2 id="ledger">{t("Последние операции", "Recent activity")}</h2>
          {history.map((v, i) => (
            <div key={i} className="assetLine">
              ↗ {v}
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
