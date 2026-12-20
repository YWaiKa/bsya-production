import { useEffect, useState } from "react";
import { t, en } from "./shared";
const fields = [
  ["Проект", "Project"],
  ["Продукт и услуги", "Product and services"],
  ["Аудитория", "Audience"],
  [
    "Задачи",
    "Goals",
    "Заявки|Продажи|Презентация|Регистрация",
    "Leads|Sales|Showcase|Sign-ups",
  ],
  [
    "Тип проекта",
    "Project type",
    "Лендинг|Многостраничный|Магазин|Сервис",
    "Landing page|Multi-page|Shop|App",
  ],
  ["Разделы", "Pages"],
  ["Языки", "Languages", "RU|EN|RU + EN", "RU|EN|RU + EN"],
  ["Конкуренты", "Competitors"],
  ["Референсы", "References"],
  ["Фирменный стиль", "Brand assets"],
  ["Контент", "Content"],
  ["Функции", "Features"],
  [
    "Интеграции",
    "Integrations",
    "CRM|Telegram|Оплата|Аналитика",
    "CRM|Telegram|Payments|Analytics",
  ],
  ["Частота обновлений", "Update frequency"],
  ["Домен и хостинг", "Domain and hosting"],
  [
    "Сроки",
    "Timing",
    "До месяца|1–2 месяца|Гибкие",
    "Within a month|1–2 months|Flexible",
  ],
  ["Бюджет", "Budget"],
  ["Контакт", "Contact"],
  [
    "Визуальный стиль",
    "Visual style",
    "Типографика|Минимализм|Брутализм|Свой вариант",
    "Editorial|Minimal|Brutalist|Custom",
  ],
];
const order = [
  0, 4, 3, 18, 15, 17, 1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16,
];
export default function Brief({ request }: { request?: { name: string } }) {
  const [values, set] = useState<string[]>(() =>
      JSON.parse(localStorage.brief || "[]"),
    ),
    [msg, notify] = useState("");
  useEffect(() => {
    localStorage.brief = JSON.stringify(values);
    notify("");
  }, [values]);
  useEffect(() => {
    if (!request) return;
    set((prev) => {
      const next = prev.slice();
      const ref = "BSYA / " + request.name;
      const list = (next[8] || "").split("; ").filter(Boolean);
      if (!list.includes(ref)) list.push(ref);
      next[8] = list.join("; ");
      return next;
    });
  }, [request]);
  const name = (i: number) => fields[i][Number(en)];
  const chosen = order.filter((i) => values[i]?.trim());
  const heading =
    "# BSYA Production / " + t("Техническое задание", "Project brief");
  const result =
    heading +
    "\n\n" +
    chosen.map((i) => "- " + name(i) + ": " + values[i]).join("\n");
  function update(i: number, v: string) {
    const a = values.slice();
    a[i] = v;
    set(a);
  }
  function field(i: number) {
    const opts = fields[i][en ? 3 : 2]?.split("|"),
      multi = i === 3 || i === 12;
    return (
      <div key={i} className="field">
        <label htmlFor={"q" + i}>{name(i)}</label>
        <div>
          {opts && (
            <div className="row">
              {opts.map((v, k) => {
                const picked = values[i]?.split(", ").includes(v);
                return (
                  <button
                    aria-pressed={!!picked}
                    key={v}
                    onClick={() => {
                      const list = multi
                        ? (values[i] || "").split(", ").filter(Boolean)
                        : [];
                      update(
                        i,
                        picked
                          ? list.filter((s) => s !== v).join(", ")
                          : [...list, v].join(", "),
                      );
                    }}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          )}
          {(!opts || i === 15 || i === 3 || i === 18 || i === 12) && (
            <input
              id={"q" + i}
              value={values[i] || ""}
              onChange={(e) => update(i, e.target.value)}
              placeholder={
                i === 17
                  ? "@telegram / email"
                  : opts
                    ? t("Свой вариант", "Custom")
                    : t("Введите ответ", "Type your answer")
              }
            />
          )}
        </div>
      </div>
    );
  }
  return (
    <section id="brief" className="ruled">
      <div className="heading">
        <h2>{t("Бриф на сайт", "Project brief")}</h2>
        <small>
          {t("Автосохранение на устройстве", "Autosaved on this device")} /{" "}
          {chosen.length} / {fields.length}
        </small>
      </div>
      <div className="builder">
        <div className="edit">
          {order.slice(0, 6).map(field)}
          <details>
            <summary>{t("Детали проекта", "Project details")} [+13]</summary>
            {order.slice(6).map(field)}
          </details>
          <button
            className="plain"
            onClick={() => {
              if (confirm(t("Удалить все ответы?", "Clear all answers?")))
                set([]);
            }}
          >
            {t("Сбросить ответы", "Clear answers")}
          </button>
        </div>
        <div className="paper">
          <div className="sheet">
            <div className="register">
              <b>BSYA / BRIEF.MD</b>
              <span>REV 01</span>
            </div>
            <h3>{values[0] || t("Техническое задание", "Project brief")}</h3>
            <dl>
              {order
                .filter((i, j) => j < 6 || values[i]?.trim())
                .map((i) => (
                  <div key={i}>
                    <dt>{name(i)}</dt>
                    <dd>{values[i] || "···"}</dd>
                  </div>
                ))}
            </dl>
            <div className="row">
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(result);
                    notify(t("Скопировано", "Copied"));
                  } catch {
                    notify(
                      t(
                        "Копирование недоступно. Скачайте документ.",
                        "Clipboard unavailable. Download the file.",
                      ),
                    );
                  }
                }}
              >
                [ {t("СКОПИРОВАТЬ ТЗ", "COPY BRIEF")} ]
              </button>
              <a
                className="btn"
                href={
                  "data:text/markdown;charset=utf-8," +
                  encodeURIComponent(result)
                }
                download="BSYA.md"
              >
                [ {t("СКАЧАТЬ", "DOWNLOAD")} .MD ]
              </a>
            </div>
            <small role="status">{msg}</small>
          </div>
        </div>
      </div>
    </section>
  );
}
