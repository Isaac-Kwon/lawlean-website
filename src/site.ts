// SPDX-License-Identifier: Apache-2.0
export type Lang = "en" | "ko";

export const REPO_URL = "https://github.com/Isaac-Kwon/lawlean";

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");
// Files in public/ (favicon, logo), under this build's base.
export const assetUrl = (path: string) => `${BASE}${path}`;
export const VIEWER_URL = "https://isaack.dev/lawlean-viewer/";

export type Page = "" | "analysis/" | "showcase/" | "lean/" | "self-check/" | "roadmap/";
export const pageUrl = (lang: Lang, page: Page = "") => `${BASE}${lang === "ko" ? "ko/" : ""}${page}`;

// Documentation is built by mkdocs into the same output (mkdocs/, scripts/build-docs.mjs).
export const docsUrl = (lang: Lang) => `${BASE}${lang === "ko" ? "ko/" : ""}docs/`;
// The roadmap ("roadmap/") is a mkdocs page too (mkdocs/docs/roadmap.*.md).
// The Article 15 page (mkdocs/docs/interpretation-example.*.md).
export const exampleUrl = (lang: Lang) => `${BASE}${lang === "ko" ? "ko/" : ""}interpretation-example/`;
