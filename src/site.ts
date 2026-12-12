export type Lang = "en" | "ko";

export const REPO_URL = "https://github.com/Isaac-Kwon/lawlean";

// Framework documentation is built from the lawlean repository.
const DOCS_ROOT = "https://isaack.dev/lawlean/";
export const docsUrl = (lang: Lang) => `${DOCS_ROOT}${lang === "ko" ? "ko/" : ""}docs/`;

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export type Page = "" | "analysis/" | "lean/" | "roadmap/";
export const pageUrl = (lang: Lang, page: Page = "") => `${BASE}${lang === "ko" ? "ko/" : ""}${page}`;

export const fill = (html: string, lang: Lang) => html.replaceAll("%DOCS%", docsUrl(lang));
