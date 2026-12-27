import { readSetting, saveSetting } from "./storage";

const choice = new URLSearchParams(location.search).get("motion");
const preference = choice || readSetting("bsya.motion");
export const motionPreference = matchMedia(
  preference === "full" ? "not all" :
  preference === "off" ? "all" : "(prefers-reduced-motion: reduce)",
);
export const motionOverride = !motionPreference.matches;
document.documentElement.toggleAttribute("data-reduced", !motionOverride);
motionPreference.addEventListener("change", () => location.reload());
export function togglePreview() {
  const url = new URL(location.href);
  const next = motionOverride ? "off" : "full";
  if (saveSetting("bsya.motion", next)) url.searchParams.delete("motion");
  else url.searchParams.set("motion", next);
  location.replace(url.href);
}
