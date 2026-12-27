import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
for (const route of [
  "video",
  "design",
  "telegram-nft",
  "gifts",
  "admin",
  ...["forma", "shift", "echo", "grid", "mint", "cotto"].map(
    (s) => "demo/" + s,
  ),
]) {
  const dir = "dist/" + route;
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    dir + "/index.html",
    html
      .replaceAll(
        "./assets/",
        "../".repeat(route.split("/").length) + "assets/",
      )
      .replace(
        "./favicon.svg",
        "../".repeat(route.split("/").length) + "favicon.svg",
      )
      .replace(
        "<head>",
        route === "admin"
          ? '<head><meta name="robots" content="noindex">'
          : "<head>",
      ),
  );
}
cpSync("data", "dist/data", { recursive: true });
writeFileSync("dist/.nojekyll", "");

