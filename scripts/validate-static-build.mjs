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
const base = process.env.PUBLIC_BASE_PATH ?? "/";
const site = (process.env.PUBLIC_SITE_URL ?? "https://pyreniq.github.io").replace(/\/$/, "");
const publicRoot = base === "/" ? `${site}/` : `${site}${base}/`;
for (const file of required) {
  try { await access(new URL(file, dist)); }
  catch { failures.push(`Fichier absent : dist/${file}`); }
}

const index = await readFile(new URL("index.html", dist), "utf8");
for (const marker of [
  "<title>PyrénIQ — Ton coach IA sportif</title>",
  "name=\"description\"",
  "rel=\"canonical\"",
  "application/ld+json",
  "property=\"og:url\"",
  "property=\"og:image\"",
  "name=\"twitter:card\"",
  "name=\"twitter:image\"",
  "site.webmanifest",
]) {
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
const textFiles = [];
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) await collect(new URL(`${entry.name}/`, dir));
    else {
      const file = new URL(entry.name, dir);
      if (entry.name.endsWith(".html")) htmlFiles.push(file);
      if (/\.(?:html|xml|txt|webmanifest|css|js)$/.test(entry.name)) textFiles.push(file);
    }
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

const formerHost = `${"nicolaslherm"}.${"github"}.io`;
const formerBase = `/${"pyreniq"}-${"public"}`;
for (const file of textFiles) {
  const content = await readFile(file, "utf8");
  for (const forbidden of [formerHost, formerBase]) {
    if (content.includes(forbidden)) failures.push(`Ancienne URL dans ${file.pathname} : ${forbidden}`);
  }
}

const robots = await readFile(new URL("robots.txt", dist), "utf8");
if (!robots.includes(`${publicRoot}sitemap-index.xml`)) {
  failures.push("URL du sitemap incorrecte dans robots.txt");
}

const sitemapIndex = await readFile(new URL("sitemap-index.xml", dist), "utf8");
if (!sitemapIndex.includes(`${publicRoot}sitemap-0.xml`)) {
  failures.push("URL du sitemap enfant incorrecte dans sitemap-index.xml");
}

const sitemap = await readFile(new URL("sitemap-0.xml", dist), "utf8");
for (const route of ["", "confidentialite/", "support/", "suppression-compte/"]) {
  if (!sitemap.includes(`<loc>${publicRoot}${route}</loc>`)) {
    failures.push(`Route absente du sitemap : ${publicRoot}${route}`);
  }
}

const manifest = JSON.parse(await readFile(new URL("site.webmanifest", dist), "utf8"));
if (manifest.start_url !== "/") failures.push("start_url incorrecte dans site.webmanifest");
if (manifest.scope !== "/") failures.push("scope incorrect dans site.webmanifest");
for (const icon of manifest.icons ?? []) {
  try { await access(new URL(icon.src, dist)); }
  catch { failures.push(`Icône de manifeste absente : dist/${icon.src}`); }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Build statique valide : ${required.length} fichiers requis, ${htmlFiles.length} pages HTML contrôlées.`);
