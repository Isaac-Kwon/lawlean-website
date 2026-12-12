export type Lang = "en" | "ko";

export const REPO_URL = "https://github.com/Isaac-Kwon/lawlean";

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export type Page = "" | "analysis/" | "lean/" | "roadmap/";
export const pageUrl = (lang: Lang, page: Page = "") => `${BASE}${lang === "ko" ? "ko/" : ""}${page}`;

// Documentation is built by mkdocs into the same output (mkdocs/, scripts/build-docs.mjs).
export const docsUrl = (lang: Lang) => `${BASE}${lang === "ko" ? "ko/" : ""}docs/`;

export const fill = (html: string, lang: Lang) => html.replaceAll("%DOCS%", docsUrl(lang));
