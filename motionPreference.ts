// Motion is on by default. Keep a visitor's explicit opt-out between visits.
const choice = new URLSearchParams(location.search).get("motion");
export const motionOverride =
  choice === "full" ||
  (choice !== "off" && localStorage.getItem("bsya.motion") !== "off");
export const motionPreference = matchMedia(motionOverride ? "not all" : "all");
document.documentElement.toggleAttribute("data-reduced", !motionOverride);
export function togglePreview() {
  localStorage.setItem("bsya.motion", motionOverride ? "off" : "full");
  const url = new URL(location.href);
  url.searchParams.delete("motion");
  location.replace(url.href);
}
