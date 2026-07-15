import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const site = process.env.PUBLIC_SITE_URL ?? "https://pyreniq.github.io";
const base = process.env.PUBLIC_BASE_PATH ?? "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  output: "static",
  integrations: [sitemap()],
  build: { assets: "assets" },
});
