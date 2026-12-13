// SPDX-License-Identifier: Apache-2.0
// The canonical address. Canonical and social-card URLs use it on every deploy.
export const CANONICAL = "https://lawlean.isaack.dev/";

// Where this build is served from, which sets the base of links and assets.
// SITE_URL wins, then Vercel (domain root), then the GitHub Pages copy.
const { SITE_URL, VERCEL } = process.env;
export const base = (SITE_URL ? new URL(SITE_URL).pathname : VERCEL ? "/" : "/lawlean-website/").replace(/\/?$/, "/");
