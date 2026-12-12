import { defineConfig } from "astro/config";

// Public address of this site, path included. SITE_URL wins. A Vercel build is
// served at the root of its production domain. Otherwise: GitHub Pages.
const { SITE_URL, VERCEL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
const vercelUrl = VERCEL && VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}/`;
const site = new URL(SITE_URL || vercelUrl || "https://isaack.dev/lawlean-website/");

export default defineConfig({
  site: site.origin,
  base: site.pathname,
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
