import { ArrowUpRight, ShieldCheck, Send, Layers3 } from "lucide-react";
import { asset, t } from "./shared";
import stock from "./data/stock.json";
import { useEffect, useState } from "react";

const store = "https://notonly.top/";
const themes = ["emerald", "lemon", "cherry"];
export default function Gifts() {
  const [gifts, update] = useState(stock.items);
  const [live, setLive] = useState(false);
  useEffect(() => {
    // Local origins cannot read the cross-origin catalog. Keep the dated stock snapshot.
    if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return;
    if (stock.manual) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    fetch(store + "api/ywaika/catalog?limit=12", {
      signal: ctrl.signal,
      credentials: "omit",
    })
      .then((r) => r.json())
      .then((data) => {
        const items: typeof stock.items = [];
        for (const x of data.items) {
          if (
            !/^[a-z0-9_-]+$/i.test(x.collection_slug) ||
            !Number.isInteger(x.num) ||
            !(Number(x.price_rub) > 0) ||
            items.some((a) => a.collection_slug === x.collection_slug)
          )
            continue;
          if (
            !x.photos?.some((p: unknown[]) =>
              String(p[1]).startsWith("https://nft.fragment.com/"),
            )
          )
            continue;
          items.push({
            ...x,
            cover: x.photos
              .filter((p: unknown[]) =>
                String(p[1]).startsWith("https://nft.fragment.com/"),
              )
              .at(-1)[1],
            link: store + "?gift=" + x.collection_slug + "-" + x.num,
          });
          if (items.length === 3) break;
        }
        if (items.length === 3 && !ctrl.signal.aborted) {
          update(items);
          setLive(true);
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, []);
  function photo(g: (typeof stock.items)[number]) {
    return asset(g.cover);
  }
  function restore() {
    if (live) {
      update(stock.items);
      setLive(false);
    }
  }
  return (
    <div className="giftsPromo">
      <section className="launchGifts">
        <div>
          <small>NOTONLY.TOP　/　TELEGRAM</small>
          <h1>
            {t("Подарки", "Telegram")}
            <br />
            {t("Telegram", "Gifts")}
          </h1>
          <Offer />
        </div>
        <div className="fan" aria-hidden="true">
          {gifts.slice(0, 3).map((g, i) => (
            <div key={g.collection_slug + g.num} className={themes[i % 3]}>
              <img src={photo(g)} onError={restore} alt="" />
              <b>
                {g.collection} #{g.num}
              </b>
            </div>
          ))}
        </div>
      </section>
      <div className="perks">
        <span>
          <Send />
          {t("Выдача в Telegram", "Direct Telegram delivery")}
        </span>
        <span>
          <ShieldCheck />
          {t("Безопасная сделка через FunPay", "Secure checkout via FunPay")}
        </span>
        <span>
          <Layers3 />
          {t("Сравнение цен в рублях", "Compare prices in RUB")}
        </span>
      </div>
      {gifts.length > 0 && (
        <section className="picks">
          <h2>{t("Витрина подарков", "Collection picks")}</h2>
          <div className="giftShelf">
            {gifts.map((g, i) => (
              <a
                key={g.collection_slug + g.num}
                className={"collectible " + themes[i % 3]}
                href={/^https:\/\/notonly\.top\//.test(g.link) ? g.link : store}
              >
                <div>
                  <img src={photo(g)} onError={restore} alt="" />
                  <b>
                    {t("Редкость модели", "Model rarity")} ·{" "}
                    {g.model_rarity / 10}%
                  </b>
                </div>
                <h3>
                  {g.collection}
                  <ArrowUpRight />
                </h3>
                <span>
                  <strong className="cost">
                    {Number(g.price_rub).toLocaleString("ru-RU")} ₽
                  </strong>
                  {g.model} / {g.backdrop} · #{g.num}
                </span>
              </a>
            ))}
          </div>
          <small>
            {live
              ? t("Каталог notonly.top · ", "Live catalog · ")
              : t("Цены на ", "Prices as of ") + stock.date + " · "}
            {t(
              "Итоговую цену и наличие проверьте в магазине.",
              "Check availability and pricing in the store.",
            )}
          </small>
        </section>
      )}
      <section className="purchase">
        <h2>{t("Как это работает", "How it works")}</h2>
        <ol>
          {[
            [
              t("Выберите подарок", "Choose a gift"),
              t(
                "Откройте карточку на notonly.top и проверьте номер.",
                "Open the gift on notonly.top and check the number.",
              ),
            ],
            [
              t("Оплатите на FunPay", "Pay on FunPay"),
              t(
                "Нажмите «Купить». Магазин откроет ваш лот на FunPay.",
                "Select Buy to open your listing on FunPay.",
              ),
            ],
            [
              t("Проверьте Telegram", "Check Telegram"),
              t(
                "Подтвердите заказ на FunPay только после получения подарка.",
                "Confirm on FunPay only after receiving your gift.",
              ),
            ],
          ].map(([title, desc], i) => (
            <li key={i}>
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </li>
          ))}
        </ol>
        <a className="btn primary" href={store}>
          {t("Все подарки на", "All gifts on")} notonly.top ↗
        </a>
      </section>
    </div>
  );
}

function Offer() {
  const options = [
    [
      t("NFT-подарки", "NFT gifts"),
      t(
        "Выберите модель, фон и номер из коллекции. Стоимость каждой позиции указана в рублях.",
        "Browse collectible models, backgrounds and serial numbers. Each listing shows a price in rubles.",
      ),
      t("Выбрать подарок", "Shop gifts"),
    ],
    [
      "Telegram Stars",
      t(
        "Укажите получателя и количество звёзд. Сравните итоговую сумму на notonly.top до оплаты.",
        "Enter a recipient and the number of Stars. Check the final amount on notonly.top before paying.",
      ),
      t("Проверить курс Stars", "Check the Stars rate"),
    ],
    [
      "Telegram Premium",
      t(
        "Выберите срок подписки для себя или друга. Перед оплатой проверьте имя получателя в Telegram.",
        "Choose a subscription period for yourself or a friend. Confirm the recipient’s Telegram username before paying.",
      ),
      t("Выбрать подписку", "Choose a subscription"),
    ],
  ];
  const [selected, select] = useState(0);
  return (
    <>
      <div
        className="offerSelect"
        role="group"
        aria-label={t("Выберите продукт", "Product")}
      >
        {options.map(([label], i) => (
          <button
            key={i}
            aria-pressed={i === selected}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite">{options[selected][1]}</p>
      <a className="btn shopCTA" href={store}>
        {options[selected][2]} · notonly.top <ArrowUpRight />
      </a>
    </>
  );
}
