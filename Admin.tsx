import { useState } from "react";
import { categories, root } from "./shared";
import access from "./access.json";
type Row = Record<string, string>;
const encoder = new TextEncoder();
const files = ["videos", "sites", "design", "config", "stock", "testimonials"];
const labels: Row = {
  author: "Имя для публикации",
  project: "Проект или компания",
  quote: "Текст отзыва",
  quoteEn: "Английский перевод (по желанию)",
  source: "Публичная ссылка на оригинал (по желанию)",
  task: "Задача",
  taskEn: "Задача EN",
  solution: "Решение",
  solutionEn: "Решение EN",
  screens: "Дополнительные экраны · по одному пути или URL на строку",
  collection: "Коллекция",
  collection_slug: "Код коллекции",
  num: "Номер",
  model: "Модель",
  backdrop: "Фон",
  price_rub: "Цена, ₽",
  model_rarity: "Редкость, %",
  link: "Ссылка на notonly.top",
  title: "Название",
  url: "Ссылка",
  cover: "Обложка",
  category: "Категория RU",
  en: "Категория EN",
  telegram: "Telegram",
  email: "Email",
  sales: "Продажи · подтверждённое резервное значение",
  rating: "Рейтинг",
  reviews: "Отзывы",
  statsUrl: "Источник статистики",
};
const encode = (value: string) =>
  btoa(
    Array.from(encoder.encode(value), (b) => String.fromCharCode(b)).join(""),
  );
async function unlock(pass: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(access.salt),
      iterations: 600000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return (
    Array.from(new Uint8Array(bits), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("") === access.hash
  );
}

const templates: Record<string, Row> = {
  design: {title:"", category:"", en:"", cover:"", task:"", taskEn:"", solution:"", solutionEn:"", screens:""},
  testimonials: {author:"", project:"", quote:"", quoteEn:"", source:""},
  videos: { title: "", category: categories[0], url: "", cover: "" },
  sites: {
    title: "",
    category: "",
    en: "",
    cover: "",
    task: "",
    taskEn: "",
    solution: "",
    solutionEn: "",
    screens: "",
  },
  stock: {
    collection: "",
    collection_slug: "",
    num: "",
    model: "",
    backdrop: "",
    price_rub: "",
    model_rarity: "",
    cover: "",
    link: "",
  },
};
const screens = (r: Row) =>
  (r.screens || "")
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
const media =
  /^(https:\/\/[^\s]+|(?:art|photos|studio|media|videos)\/[^.][^\s]*)$/;
export default function Admin() {
  const [manual, mode] = useState(true),
    [date, setDate] = useState("");
  function serialize() {
    const data =
      file === "config"
        ? rows[0]
        : file === "stock"
          ? {
              manual,
              date,
              items: rows.map((r) => ({
                ...r,
                num: Number(r.num),
                price_rub: Number(r.price_rub),
                model_rarity: Math.round(Number(r.model_rarity) * 10),
              })),
            }
          : file === "sites" || file === "design"
            ? rows.map((r) => ({ ...r, screens: screens(r) }))
            : rows;
    return JSON.stringify(data, null, 2) + "\n";
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([serialize()], { type: "application/json" }),
    );
    a.download = file + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function change(i: number, key: string, value: string) {
    update(rows.map((r, j) => (i === j ? { ...r, [key]: value } : r)));
  }
  function picture(i: number, key: string, image: File) {
    if (
      !/\.(png|webp|jpe?g|avif)$/i.test(image.name) ||
      image.size > 8 * 1024 * 1024
    ) {
      notify("Выберите WebP, PNG, JPEG или AVIF до 8 МБ");
      return;
    }
    const path =
      "art/" +
      crypto.randomUUID() +
      "." +
      image.name.split(".").pop()!.toLowerCase();
    queue((q) => ({ ...q, [path]: image }));
    change(
      i,
      key,
      key === "screens" ? [...screens(rows[i]), path].join("\n") : path,
    );
  }

  const [token, auth] = useState(""),
    [repo, setRepo] = useState(
      location.hostname.endsWith(".github.io")
        ? location.hostname.split(".")[0] +
            "/" +
            (root.split("/")[1] || location.hostname)
        : "YWaiKa/bsya-production",
    );
  const [rows, set] = useState<Row[]>([]),
    [file, select] = useState("videos"),
    [sha, version] = useState(""),
    [msg, notify] = useState(""),
    [busy, lock] = useState(false),
    [dirty, mark] = useState(false);
  async function run(fn: () => Promise<void>) {
    lock(true);
    notify("");
    try {
      await fn();
    } catch (e) {
      notify(String(e));
    } finally {
      lock(false);
    }
  }
  async function api(path: string, pat: string, body?: object) {
    const r = await fetch("https://api.github.com/repos/" + repo + path, {
      method: body ? "PUT" : "GET",
      headers: {
        Authorization: "Bearer " + pat,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok)
      throw Error(
        r.status === 409
          ? "Конфликт версий. Скопируйте изменения и перечитайте файл."
          : "GitHub HTTP " +
              r.status +
              " · Проверьте репозиторий, права и ветку main.",
      );
    return r.json();
  }
  async function load(name: string, pat = token) {
    const data = await api("/contents/data/" + name + ".json?ref=main", pat);
    const content = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(data.content), (c) => c.charCodeAt(0)),
      ),
    );

    if (name === "stock") {
      mode(content.manual !== false);
      setDate(content.date);
    }
    const records =
      name === "stock"
        ? content.items
        : name === "config"
          ? [content]
          : content;
    set(
      records.map((r: Row & { screens?: string[] }) => ({
        ...templates[name],
        ...r,
        ...(name === "sites" || name === "design" ? { screens: (r.screens || []).join("\n") } : {}),
        ...(name === "stock"
          ? { model_rarity: String(Number(r.model_rarity) / 10) }
          : {}),
      })),
    );

    select(name);
    queue({});
    version(data.sha);
    mark(false);
  }
  function update(next: Row[]) {
    mark(true);
    set(next);
    notify("");
  }
  const [uploads, queue] = useState<Record<string, File>>({});
  function pickMovie(i: number, movie: File) {
    if (!/\.(mp4|webm)$/i.test(movie.name) || movie.size > 25 * 1024 * 1024) {
      notify(
        "Выберите MP4 или WebM до 25 МБ. Для больших файлов укажите прямую ссылку.",
      );
      return;
    }
    const url =
      "videos/" +
      crypto.randomUUID() +
      "." +
      movie.name.split(".").pop()!.toLowerCase();
    queue((prev) => ({ ...prev, [url]: movie }));
    update(rows.map((row, j) => (i === j ? { ...row, url } : row)));
  }
  async function save() {
    if (file === "testimonials") {
      if (rows.some((r) => !r.author.trim() || !r.quote.trim() || !r.project.trim())) {
        throw Error("У каждого отзыва должны быть автор, проект и текст.");
      }
      if (rows.length && !confirm("Опубликовать отзывы на сайте и в открытом репозитории? Убедитесь, что авторы разрешили публикацию текста и имён.")) return;
    }
    {
      for (const r of rows)
        if (screens(r).some((v) => !media.test(v)))
          throw Error("Проверьте пути экранов");
      for (const path of new Set(
        rows.flatMap((r) => [r.url, r.cover, ...screens(r)]).filter(Boolean),
      )) {
        const movie = uploads[path];
        if (!movie) continue;
        const content = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(reader.error);
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.readAsDataURL(movie);
        });
        await api("/contents/public/" + path, token, {
          message: "Add BSYA media",
          branch: "main",
          content,
        });
        queue((prev) => {
          const copy = { ...prev };
          delete copy[path];
          return copy;
        });
      }
    }
    const json = serialize();
    const result = await api("/contents/data/" + file + ".json", token, {
      message: "Update " + file + " via BSYA",
      content: encode(json),
      sha,
      branch: "main",
    });
    version(result.content.sha);
    mark(false);
    notify(
      "Коммит " +
        result.commit.sha.slice(0, 7) +
        " создан. Сборка запустится через GitHub Actions.",
    );
  }
  return (
    <main className="page adminPage">
      <a href={root}>← BSYA</a>
      <h1>Управление сайтом</h1>
      {!token ? (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run(async () => {
              if (!(await unlock(String(fd.get("password")))))
                throw Error("Неверный пароль");
              const pat = String(fd.get("token")).trim();
              if (!(await api("", pat)).permissions?.push)
                throw Error("Нет прав на запись");
              await load("videos", pat);
              auth(pat);
            });
          }}
        >
          <label>
            GitHub · владелец/репозиторий
            <input
              required
              pattern="[a-zA-Z0-9_.\-]+/[a-zA-Z0-9_.\-]+"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              disabled={busy}
            />
          </label>
          <label>
            Пароль
            <input
              name="password"
              type="password"
              required
              autoComplete="off"
            />
          </label>
          <label>
            GitHub PAT · Contents Read and write
            <input name="token" autoComplete="off" type="password" required />
          </label>
          <button className="primary" disabled={busy}>
            Войти
          </button>
        </form>
      ) : (
        <>
          <div className="row">
            {files.map((f, i) => (
              <button
                disabled={busy}
                className={f === file ? "primary" : ""}
                key={f}
                onClick={() => {
                  if (
                    !dirty ||
                    confirm("Заменить изменения данными из GitHub?")
                  )
                    run(() => load(f));
                }}
              >
                {["Видео", "Сайты", "Графический дизайн", "Контакты", "Подарки", "Отзывы"][i]}
              </button>
            ))}
            <button onClick={() => location.reload()}>Выйти</button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(save);
            }}
          >
            <fieldset
              style={{ border: 0, padding: "20px 0", minWidth: 0 }}
              disabled={busy}
            >
              <div className="row">
                <button type="button" onClick={download}>
                  Экспорт JSON
                </button>
                {Object.keys(uploads).length > 0 && (
                  <small>
                    Новые файлы загрузятся при сохранении в GitHub. Экспорт
                    содержит только пути.
                  </small>
                )}
              </div>
              {file === "testimonials" && (
                <p className="panelHint">
                  Публикуйте только согласованные с клиентом отзывы. Указывайте публичную ссылку, если она есть. Не вставляйте ссылки на личные переписки и контактные данные. Если список пуст, раздел скрыт.
                </p>
              )}
              {file === "stock" && (
                <>
                  <label>
                    Дата цен
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        mark(true);
                      }}
                    />
                  </label>
                  <label>
                    Источник
                    <select
                      value={manual ? "manual" : "live"}
                      onChange={(e) => {
                        mode(e.target.value === "manual");
                        mark(true);
                      }}
                    >
                      <option value="manual">Свои карточки</option>
                      <option value="live">
                        Каталог notonly.top, свои карточки в резерве
                      </option>
                    </select>
                  </label>
                  <p>Первые три позиции попадают на первый экран.</p>
                </>
              )}
              {rows.map((row, i) => (
                <div className="panel" key={i}>
                  {file !== "config" && <div className="adminSort">
                    <strong>{i + 1}. {row.title || row.author || row.collection || "Новая запись"}</strong>
                    <div className="row">
                      {[-1, 1].map((dir) =>
                        <button key={dir} type="button" disabled={!rows[i + dir]}
                          onClick={() => {
                            const next = rows.slice();
                            [next[i], next[i + dir]] = [next[i + dir], next[i]];
                            update(next);
                          }}>{dir < 0 ? "Выше" : "Ниже"}</button>)}
                    </div>
                  </div>}
                  {file === "videos" && (
                    <label>
                      Видеофайл · MP4 / WebM до 25 МБ
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) pickMovie(i, f);
                          e.currentTarget.value = "";
                        }}
                      />
                      {uploads[row.url]?.name}
                    </label>
                  )}
                  {Object.keys(templates[file] || row).map((k) => {
                    const edit = (v: string) => change(i, k, v);
                    const long = [
                      "quote",
                      "quoteEn",
                      "task",
                      "solution",
                      "taskEn",
                      "solutionEn",
                      "screens",
                    ].includes(k);
                    const number = [
                      "num",
                      "price_rub",
                      "model_rarity",
                    ].includes(k);
                    const optional =
                      file === "config" ||
                      ["taskEn", "solutionEn", "screens", "en", "quoteEn", "source"].includes(k) ||
                      (file === "videos" && k === "url");
                    return (
                      <div key={k}>
                        <label>
                          {labels[k] || k}
                          {k === "url" &&
                            " · MP4, WebM, YouTube, Vimeo или пусто для анонса"}
                          {long ? (
                            <textarea
                              name={k}
                              required={!optional}
                              value={row[k]}
                              rows={3}
                              onChange={(e) => edit(e.target.value)}
                            />
                          ) : k === "category" && file === "videos" ? (
                            <select
                              name={k}
                              value={row[k]}
                              onChange={(e) => edit(e.target.value)}
                            >
                              {categories.map((c) => (
                                <option key={c}>{c}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              name={k}
                              required={!optional}
                              value={row[k] ?? ""}
                              type={
                                number
                                  ? "number"
                                  : k === "email"
                                    ? "email"
                                    : k === "source" ? "url" : "text"
                              }
                              min={k === "model_rarity" ? 0 : 1}
                              max={k === "model_rarity" ? 100 : undefined}
                              step={
                                k === "model_rarity"
                                  ? 0.1
                                  : k === "price_rub"
                                    ? 0.01
                                    : 1
                              }
                              pattern={
                                k === "source" ? "https://.+" : k === "link"
                                  ? "https://notonly[.]top/.*"
                                  : k === "collection_slug"
                                    ? "[a-zA-Z0-9_\\-]+"
                                    : k === "cover" || k === "url"
                                      ? media.source
                                      : undefined
                              }
                              onChange={(e) => edit(e.target.value)}
                            />
                          )}
                        </label>
                        {(k === "cover" || k === "screens") && (
                          <label>
                            {k === "cover"
                              ? "Загрузить обложку"
                              : "Добавить экран"}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/avif"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) picture(i, k, f);
                                e.currentTarget.value = "";
                              }}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                  {file !== "config" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Убрать из списка?"))
                          update(rows.filter((_, j) => j !== i));
                      }}
                    >
                      Удалить
                    </button>
                  )}
                </div>
              ))}
              <div className="row" style={{ marginTop: 20 }}>
                {file !== "config" && (
                  <button
                    type="button"
                    onClick={() =>
                      update([
                        ...rows,
                        {
                          ...templates[file],
                          ...(file === "sites" ? { url: "" } : {}),
                        },
                      ])
                    }
                  >
                    {file === "testimonials" ? "Добавить отзыв" : file === "stock" ? "Добавить подарок" : "Добавить работу"}
                  </button>
                )}
                <button disabled={!dirty} className="primary">
                  Сохранить в GitHub
                </button>
              </div>
            </fieldset>
          </form>
        </>
      )}
      <p role="status">{busy ? "Запрос к GitHub…" : msg}</p>
    </main>
  );
}
