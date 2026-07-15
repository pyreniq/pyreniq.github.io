import { readFile, writeFile } from "node:fs/promises";

const robotsUrl = new URL("../dist/robots.txt", import.meta.url);
const site = (process.env.PUBLIC_SITE_URL ?? "https://pyreniq.github.io").replace(/\/$/, "");
const base = process.env.PUBLIC_BASE_PATH ?? "/";
const root = base !== "/" && !site.endsWith(base) ? `${site}${base}` : site;
const robots = await readFile(robotsUrl, "utf8");
await writeFile(robotsUrl, robots.replace("__SITE_URL__", root), "utf8");
