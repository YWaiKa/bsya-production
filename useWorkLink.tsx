import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { t, type Item } from "./shared";

// Keep the fragment local to a page so links also work on repository subpaths.
function slug(item: Item) {
  const demo = item.url?.match(/^demo\/([\w-]+)\/?$/)?.[1];
  return demo || item.title.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "work";
}

export function useWorkLink(kind: "case" | "film", items: Item[]) {
  const ids = items.map((item, index) => {
    const name = slug(item);
    const suffix = items.slice(0, index).filter((other) => slug(other) === name).length;
    return "#" + kind + "/" + encodeURIComponent(name + (suffix ? "-" + (suffix + 1) : ""));
  });
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const index = ids.indexOf(hash);
  function show(next: number) {
    if (!ids[next]) return;
    if (index === -1) history.pushState({ work: kind }, "", ids[next]);
    else history.replaceState(history.state, "", ids[next]);
    setHash(ids[next]);
  }
  function close() {
    setHash("");
    if (history.state?.work === kind) history.back();
    else history.replaceState(null, "", location.pathname + location.search);
  }
  function leaveForBrief() {
    history.replaceState(null, "", "#brief");
    setHash("#brief");
  }
  return { index, show, close, leaveForBrief };
}

export function CopyLink() {
  const [status, set] = useState<"idle" | "ok" | "error">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => set("idle"), 3000);
    return () => clearTimeout(timer);
  }, [status]);
  const label = status === "ok"
    ? t("Ссылка скопирована", "Link copied")
    : status === "error"
      ? t("Скопируйте адрес страницы", "Copy the page address")
      : t("Скопировать ссылку", "Copy link");
  return (
    <button className="copyLink" type="button" aria-label={label} title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(location.href);
          set("ok");
        } catch { set("error"); }
      }}>
      {status === "ok" ? <Check /> : <Link2 />}
      <span role="status">{status !== "idle" && label}</span>
    </button>
  );
}
