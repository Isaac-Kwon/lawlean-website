// SPDX-License-Identifier: Apache-2.0
import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 4331);
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: ["civil-check.spec.mjs", "overflow.spec.mjs", "logo.spec.mjs", "logo-drawer.spec.mjs", "repo-link.spec.mjs", "labels.spec.mjs"],
  outputDir: "test-results",
  reporter: [["list"]],
  fullyParallel: true,
  use: { baseURL: `http://127.0.0.1:${PORT}/`, trace: "off" },
  // Builds the Astro pages with the site at the server root, then serves them. No mkdocs needed.
  webServer: {
    command: `node tests/e2e/serve.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/self-check/`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
