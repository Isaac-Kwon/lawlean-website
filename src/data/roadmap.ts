import { parse } from "yaml";
import raw from "./roadmap.yaml?raw";

export type Status = "done" | "doing" | "planned";
type Text = { en: string; ko: string };
export interface Item { name: Text; status: Status; gives: Text }
export interface Stage extends Item { id: string }
export interface Track { id: string; name: Text; items: Item[] }

export const roadmap: { updated: string; trunk: Stage[]; tracks: Track[] } = parse(raw);

export const statusNames: Record<Status, Text> = {
  done: { en: "done", ko: "완료" },
  doing: { en: "in progress", ko: "진행 중" },
  planned: { en: "planned", ko: "계획" },
};

export const trackStatus = (t: Track): Status =>
  t.items.every((i) => i.status === "done") ? "done" : t.items.every((i) => i.status === "planned") ? "planned" : "doing";
