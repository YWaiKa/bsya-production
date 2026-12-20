import { ArrowUpRight, ArrowUp } from "lucide-react";
import { root, t, type Config } from "./shared";
import { StudioTime } from "./direction";
import "./footer.css";
export function Footer({
  config,
  nav,
  urls,
}: {
  config: Config;
  nav: string[];
  urls: string[];
}) {
  const user = config.telegram?.trim().replace(/^@/, "");
  const tg = user && user !== "your_telegram" ? "https://t.me/" + user : "";
  const brief = root + "#brief";
  return (
    <footer className="end">
      <div className="endLead">
        <h2>
          {t("Есть идея проекта?", "Have a project in mind?")}
          <br />
          <em>{t("Давайте обсудим", "Let’s talk")}</em>
        </h2>
        <div className="endActions">
          <a className="btn primary" href={brief}>
            {t("Заполнить бриф", "Start a brief")}
            <ArrowUpRight />
          </a>
          {tg && (
            <a href={tg} className="btn">
              {t("Написать в Telegram", "Message on Telegram")} ↗
            </a>
          )}
        </div>
      </div>
      <div className="endLinks">
        <div>
          <small>{t("Направления", "Explore")}</small>
          {nav.map((v, i) => (
            <a key={v} href={root + urls[i]}>
              {v}
            </a>
          ))}
        </div>
        <div>
          <small>{t("Связь", "Contact")}</small>
          {tg && <a href={tg}>Telegram · @{user} ↗</a>}
          {config.email && (
            <a href={"mailto:" + config.email}>{config.email}</a>
          )}
          <a href={brief}>{t("Бриф на сайт", "Website brief")} ↗</a>
        </div>
        <div>
          <small>{t("Студия", "Studio")}</small>
          <StudioTime />
          <span className="availability">
            {t("Открыты для проектов", "Available for projects")}
          </span>
        </div>
      </div>
      <svg
        className="signature"
        viewBox="0 0 1200 121"
        role="img"
        aria-label="BSYA Production"
      >
        <text
          x="-5"
          y="115"
          textLength="1205"
          lengthAdjust="spacingAndGlyphs"
          fill="currentColor"
        >
          BSYA PRODUCTION
        </text>
      </svg>
      <div className="credits">
        <span>© {new Date().getFullYear()} BSYA Production</span>
        <a href="#root">
          {t("Наверх", "Back to top")} <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
