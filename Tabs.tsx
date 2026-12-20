import {motionOverride} from "./motionPreference";
// Adapted from https://ui.aceternity.com/registry/tabs.json
import { motion, useReducedMotion } from "motion/react";
import { categories, t } from "./shared";
export function Tabs({
  value,
  choose,
}: {
  value: string;
  choose: (v: string) => void;
}) {
  const reduced = useReducedMotion() && !motionOverride;
  return (
    <div
      className="row filters"
      role="group"
      aria-label={t("Формат", "Format")}
    >
      {["", ...categories].map((c) => (
        <button key={c} aria-pressed={value === c} onClick={() => choose(c)}>
          {value === c && (
            <motion.div
              layoutId="active-format"
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", bounce: 0.14, duration: 0.25 }
              }
            />
          )}
          <span>{c || t("Все", "All")}</span>
        </button>
      ))}
    </div>
  );
}
