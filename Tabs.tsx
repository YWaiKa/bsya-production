import { categories, t } from "./shared";
export function Tabs({
  value,
  choose,
}: {
  value: string;
  choose: (v: string) => void;
}) {
  return (
    <div
      className="row filters"
      role="group"
      aria-label={t("Формат", "Format")}
    >
      {["", ...categories].map((c) => (
        <button key={c} aria-pressed={value === c} onClick={() => choose(c)}>
          <span>{c || t("Все", "All")}</span>
        </button>
      ))}
    </div>
  );
}
