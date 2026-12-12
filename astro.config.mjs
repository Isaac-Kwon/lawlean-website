import { defineConfig } from "astro/config";

// SITE_URL is the public address of this site, path included.
const site = new URL(process.env.SITE_URL ?? "https://isaack.dev/lawlean-website/");

export default defineConfig({
  site: site.origin,
  base: site.pathname,
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
