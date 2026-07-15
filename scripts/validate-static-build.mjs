import { access, readFile, readdir } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);
const required = [
  "index.html",
  "confidentialite/index.html",
  "support/index.html",
  "suppression-compte/index.html",
  "privacy.html",
  "support.html",
  "robots.txt",
  "site.webmanifest",
  "sitemap-index.xml",
];

const failures = [];
const base = process.env.PUBLIC_BASE_PATH ?? "/pyreniq-public";
const site = (process.env.PUBLIC_SITE_URL ?? "https://nicolaslherm.github.io").replace(/\/$/, "");
const publicRoot = base === "/" ? `${site}/` : `${site}${base}/`;
for (const file of required) {
  try { await access(new URL(file, dist)); }
  catch { failures.push(`Fichier absent : dist/${file}`); }
}

const index = await readFile(new URL("index.html", dist), "utf8");
for (const marker of ["<title>PyrénIQ — Ton coach IA sportif</title>", "name=\"description\"", "rel=\"canonical\"", "application/ld+json", "site.webmanifest"]) {
  if (!index.includes(marker)) failures.push(`Marqueur absent de l’accueil : ${marker}`);
}
for (const marker of [
  publicRoot,
  `${base === "/" ? "" : base}/site.webmanifest`,
  `${publicRoot}assets/pyreniq-app-icon`,
]) {
  if (!index.includes(marker)) failures.push(`URL de production absente de l’accueil : ${marker}`);
}

const htmlFiles = [];
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) await collect(new URL(`${entry.name}/`, dir));
    else if (entry.name.endsWith(".html")) htmlFiles.push(new URL(entry.name, dir));
  }
}
await collect(dist);
for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  for (const forbidden of [
    `/${"ultra"}-${"pilot"}`,
    `/${"apps"}/${"website"}`,
    `${"nicolaslherm"}@${"gmail.com"}`,
  ]) {
    if (html.includes(forbidden)) failures.push(`Référence interdite dans ${file.pathname} : ${forbidden}`);
  }
  const rootPaths = [...html.matchAll(/\b(?:src|href)=["'](\/[^/][^"']*)/g)].map((match) => match[1]);
  if (base !== "/") {
    for (const path of rootPaths) {
      if (!path.startsWith(`${base}/`) && path !== base) failures.push(`Chemin hors base path dans ${file.pathname} : ${path}`);
    }
  }
}

const robots = await readFile(new URL("robots.txt", dist), "utf8");
if (!robots.includes(`${publicRoot}sitemap-index.xml`)) {
  failures.push("URL du sitemap incorrecte dans robots.txt");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Build statique valide : ${required.length} fichiers requis, ${htmlFiles.length} pages HTML contrôlées.`);
