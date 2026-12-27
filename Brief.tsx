import { useEffect, useState } from "react";
import { ArrowUpRight, Copy, Download, Check, Plus, X } from "lucide-react";
import { t, en, telegramUrl, type Config } from "./shared";
import { readSetting, saveSetting } from "./storage";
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
function restoreDraft(): string[] {
  try {
    const stored = JSON.parse(readSetting("brief") || "[]");
    if (!Array.isArray(stored)) return [];
    return fields.map((field, i) => {
      const value = typeof stored[i] === "string" ? stored[i] : "";
      if (!field[2]) return value;
      const previous = field[en ? 2 : 3].split("|");
      const current = field[en ? 3 : 2].split("|");
      return value.split(", ").map((word: string) => current[previous.indexOf(word)] || word).join(", ");
    });
  } catch { return []; }
}
export default function Brief({ request, config }: { request?: { name: string }; config: Config }) {
  const [values, set] = useState<string[]>(restoreDraft),
    [saved, markSaved] = useState(true),
    [msg, notify] = useState("");
  useEffect(() => {
    markSaved(saveSetting("brief", JSON.stringify(values)));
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
  const tg = telegramUrl(config);
  const message = t("Здравствуйте! Хочу обсудить сайт.", "Hi! I’d like to discuss a website.") +
    "\n\n" + chosen.map(i => name(i) + ": " + values[i].trim()).join("\n");
  const encoded = encodeURIComponent(message);
  const fits = encoded.length <= 6900 && message.length <= 3900;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      notify(t("ТЗ скопировано", "Brief copied"));
    } catch {
      notify(t("Копирование недоступно. Скачайте документ.", "Clipboard unavailable. Download the file."));
    }
  };
  const refs = (values[8] || "").split("; ").filter(v => v.startsWith("BSYA / "));
  function update(i: number, v: string) {
    const a = values.slice();
    a[i] = v;
    set(a);
  }
  function field(i: number) {
    const opts = fields[i][en ? 3 : 2]?.split("|"),
      multi = i === 3 || i === 12;
    return (
      <div key={i} className="field" role="group" aria-labelledby={"label" + i}>
        {i === 4 || i === 6 ? <span className="fieldName" id={"label" + i}>{name(i)}</span> :
          <label id={"label" + i} htmlFor={"q" + i}>{name(i)}</label>}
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
                  : i === 0 ? t("Например, сайт архитектурного бюро", "E.g. an architecture studio website") : opts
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
    <section id="brief" tabIndex={-1} aria-labelledby="brief-heading">
      <div className="heading">
        <h2 id="brief-heading">{t("Бриф на сайт", "Project brief")}</h2>
        <div className="saveState">
          <small>{saved ? t("Сохранено на устройстве", "Saved on this device") : t("Только до закрытия страницы", "This page only")} · {chosen.length} / {fields.length}</small>
          <progress aria-label={t("Заполнено полей","Completed fields")} max={fields.length} value={chosen.length} />
        </div>
      </div>
      <div className="builder">
        <div className="edit">
          <p className="briefHint">{t("Начните с того, что уже знаете. Остальное обсудим в Telegram.", "Start with what you know. We can work out the rest on Telegram.")}</p>
          {refs.map(ref => <button key={ref} className="referenceChip"
            onClick={() => update(8, values[8].split("; ").filter(v => v !== ref).join("; "))}
            aria-label={t("Убрать пример ", "Remove reference ") + ref}>{ref} <X /></button>)}
          {order.slice(0, 6).map(field)}
          <details>
            <summary>{t("Детали проекта", "Project details")} <Plus /></summary>
            {order.slice(6).map(field)}
          </details>
          <button className="plain" disabled={!chosen.length} onClick={() => {
              if (confirm(t("Удалить все ответы?", "Clear all answers?"))) set([]);
            }}>
            {t("Сбросить ответы", "Clear answers")}
          </button>
        </div>
        <div className="paper">
          <div className="sheet">
            <div className="register">
              <b>BSYA / BRIEF.MD</b>
              <span>{t("Предпросмотр","Preview")}</span>
            </div>
            <h3>{values[0]?.trim() || t("Техническое задание", "Project brief")}</h3>
            {chosen.length > 0 ?
              <dl>{chosen.map(i =>
                <div key={i}><dt>{name(i)}</dt><dd>{values[i]}</dd></div>
              )}</dl> :
              <p className="sheetIntro">{t("Здесь появятся ваши ответы. Готовое ТЗ можно скачать, скопировать или открыть в Telegram.", "Your answers will appear here. Copy the brief, download it or open a draft in Telegram.")}</p>
            }
            <div className="row briefExports">
              <button className="primary" disabled={!chosen.length} onClick={copy}>
                {msg === t("ТЗ скопировано", "Brief copied") ? <Check /> : <Copy />}
                {t("Скопировать ТЗ","Copy brief")}
              </button>
              <a className="btn" aria-disabled={!chosen.length}
                href={chosen.length ? "data:text/markdown;charset=utf-8," + encodeURIComponent(result) : undefined}
                download="BSYA.md">
                <Download /> {t("Скачать", "Download")} .md
              </a>
            </div>
            <small role="status">{msg}</small>
            {tg && <div className="sendBrief">
              <a className="btn" href={chosen.length && fits ? tg + "?text=" + encoded : tg} target="_blank" rel="noopener noreferrer">
                {chosen.length && fits ? t("Открыть ТЗ в Telegram", "Open brief in Telegram") : t("Написать в Telegram", "Message on Telegram")} <ArrowUpRight />
              </a>
              {!!chosen.length && <small>{fits ? t("Перед отправкой проверьте черновик в чате.", "Review the draft in chat before sending.") :
                t("Длинное ТЗ лучше скачать и приложить к сообщению.", "Download the full brief and attach it to your message.")}</small>}
            </div>}
          </div>
        </div>
      </div>
    </section>
  );
}
