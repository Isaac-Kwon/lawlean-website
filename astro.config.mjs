import { defineConfig } from "astro/config";
import { CANONICAL, base } from "./scripts/base.mjs";

export default defineConfig({
  site: CANONICAL,
  base,
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
