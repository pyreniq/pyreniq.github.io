import { access, readFile, readdir } from "node:fs/promises";

const dist = new URL("../dist/", import.meta.url);
const required = [
  "index.html",
  "confidentialite/index.html",
  "support/index.html",
  "suppression-compte/index.html",
  "privacy.html",
  "support.html",
  "googlecadc69606ef42831.html",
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

const googleVerification = await readFile(new URL("googlecadc69606ef42831.html", dist), "utf8");
if (googleVerification.trim() !== "google-site-verification: googlecadc69606ef42831.html") {
  failures.push("Fichier de vérification Google Search Console invalide");
}

const index = await readFile(new URL("index.html", dist), "utf8");
for (const marker of [
  "<title>Coach trail IA et préparation ultra-trail — PyrénIQ</title>",
  "application française de coach trail IA",
  "name=\"description\"",
  "name=\"robots\" content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\"",
  "rel=\"canonical\"",
  "name=\"apple-itunes-app\"",
  "rel=\"sitemap\"",
  "application/ld+json",
  "property=\"og:url\"",
  "property=\"og:image\"",
  "property=\"og:image:alt\"",
  "name=\"twitter:card\"",
  "name=\"twitter:image\"",
  "name=\"twitter:image:alt\"",
  "site.webmanifest",
]) {
  if (!index.includes(marker)) failures.push(`Marqueur absent de l’accueil : ${marker}`);
}

const descriptions = [...index.matchAll(/<meta name="description" content="([^"]+)"/g)];
if (descriptions.length !== 1) failures.push("L’accueil doit contenir une seule meta description");
else if (descriptions[0][1].length < 140 || descriptions[0][1].length > 160) {
  failures.push(`Longueur de meta description incorrecte : ${descriptions[0][1].length}`);
}

const h1s = [...index.matchAll(/<h1(?:\s[^>]*)?>/g)];
if (h1s.length !== 1) failures.push(`Nombre de H1 incorrect sur l’accueil : ${h1s.length}`);

for (const anchor of ["fonctionnement", "coach", "objectif", "courses", "faq"]) {
  if (!index.includes(`id="${anchor}"`)) failures.push(`Ancre de section absente : #${anchor}`);
  if (!index.includes(`href="/#${anchor}"`) && !index.includes(`href="#${anchor}"`)) {
    failures.push(`Lien interne absent vers #${anchor}`);
  }
}

const faqDetails = [...index.matchAll(/<details class="faq-item">/g)].length;
if (faqDetails < 8 || faqDetails > 12) failures.push(`Nombre de questions FAQ incorrect : ${faqDetails}`);

const jsonLdScripts = [...index.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
if (jsonLdScripts.length !== 1) failures.push(`Nombre de scripts JSON-LD incorrect : ${jsonLdScripts.length}`);
else {
  try {
    const jsonLd = JSON.parse(jsonLdScripts[0][1]);
    const graph = Array.isArray(jsonLd["@graph"]) ? jsonLd["@graph"] : [jsonLd];
    const types = new Set(graph.map((node) => node["@type"]));
    for (const type of ["SoftwareApplication", "Organization", "WebSite", "FAQPage", "BreadcrumbList"]) {
      if (!types.has(type)) failures.push(`Schéma JSON-LD absent : ${type}`);
    }
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    if (faq && faq.mainEntity?.length !== faqDetails) {
      failures.push("La FAQ visible et la FAQ JSON-LD ne contiennent pas le même nombre de questions");
    }
  } catch (error) {
    failures.push(`JSON-LD invalide : ${error.message}`);
  }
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

const primaryPages = [
  ["index.html", publicRoot],
  ["confidentialite/index.html", `${publicRoot}confidentialite/`],
  ["support/index.html", `${publicRoot}support/`],
  ["suppression-compte/index.html", `${publicRoot}suppression-compte/`],
];
for (const [file, canonical] of primaryPages) {
  const html = await readFile(new URL(file, dist), "utf8");
  for (const marker of [
    `rel="canonical" href="${canonical}"`,
    `property="og:url" content="${canonical}"`,
    "name=\"description\"",
    "property=\"og:title\"",
    "property=\"og:description\"",
    "name=\"twitter:title\"",
    "name=\"twitter:description\"",
  ]) {
    if (!html.includes(marker)) failures.push(`Métadonnée absente de ${file} : ${marker}`);
  }
  if ([...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length !== 1) {
    failures.push(`La page ${file} doit contenir exactement un H1`);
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
if (manifest.id !== "/") failures.push("id incorrect dans site.webmanifest");
if (manifest.lang !== "fr-FR") failures.push("lang incorrecte dans site.webmanifest");
if (!manifest.categories?.includes("sports")) failures.push("Catégorie sports absente du manifeste");
if (!manifest.related_applications?.some((app) => app.platform === "itunes" && app.id === "6784135539")) {
  failures.push("Application App Store absente du manifeste");
}
for (const icon of manifest.icons ?? []) {
  try { await access(new URL(icon.src, dist)); }
  catch { failures.push(`Icône de manifeste absente : dist/${icon.src}`); }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Build statique valide : ${required.length} fichiers requis, ${htmlFiles.length} pages HTML contrôlées.`);
