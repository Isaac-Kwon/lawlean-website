import { defineConfig } from "astro/config";

// The canonical address. Canonical and social-card URLs use it on every deploy.
const CANONICAL = "https://lawlean.isaack.dev/";

// Where this build is served from, which sets the base of links and assets.
// SITE_URL wins, then Vercel (domain root), then the GitHub Pages copy.
const { SITE_URL, VERCEL } = process.env;
const base = SITE_URL ? new URL(SITE_URL).pathname : VERCEL ? "/" : "/lawlean-website/";

export default defineConfig({
  site: CANONICAL,
  base,
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
