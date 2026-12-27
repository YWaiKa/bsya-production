// A manual pause belongs to this tab, never to future visits.
const key = "bsya.tabMotion";
function currentMode() {
  const choice = new URLSearchParams(location.search).get("motion");
  if (choice === "off" || choice === "full") return choice;
  try {
    return sessionStorage.getItem(key) || "full";
  } catch {
    return "full";
  }
}
export const motionPreference = matchMedia(currentMode() === "off" ? "all" : "not all");
export const motionOverride = !motionPreference.matches;
document.documentElement.toggleAttribute("data-reduced", !motionOverride);
export function togglePreview() {
  const url = new URL(location.href);
  const next = motionOverride ? "off" : "full";
  try {
    sessionStorage.setItem(key, next);
    url.searchParams.delete("motion");
  } catch {
    url.searchParams.set("motion", next);
  }
  location.replace(url.href);
}
