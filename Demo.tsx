import { root, t, language, en } from "./shared";
import Forma from "./demos/Forma";
import Shift from "./demos/Shift";
import Echo from "./demos/Echo";
import Grid from "./demos/Grid";
import Mint from "./demos/Mint";
import Cotto from "./demos/Cotto";
import "./demo.css";
import "./editions.css";
const pages = {
  forma: Forma,
  shift: Shift,
  echo: Echo,
  grid: Grid,
  mint: Mint,
  cotto: Cotto,
};
export default function Demo({ slug }: { slug: string }) {
  const Page = pages[slug as keyof typeof pages];
  const names: Record<string, string> = {
    forma: "Forma Architecture",
    shift: "SHIFT",
    echo: "echo.ai",
    grid: "GRID / 24",
    mint: "Mint",
    cotto: "Cotto",
  };
  if (!Page) return <a href={root}>← BSYA Production</a>;
  return (
    <div className={"demo " + slug}>
      <div className="catalogue">
        <Page />
      </div>
      <footer className="brandFoot">
        <strong>
          © {new Date().getFullYear()} {names[slug]}
        </strong>
        <a href="#root">{t("Наверх", "Back to top")} ↑</a>
        <button onClick={language}>{en ? "RU" : "EN"}</button>
        <a href={root + "#work"}>© BSYA Production ↗</a>
      </footer>
    </div>
  );
}
