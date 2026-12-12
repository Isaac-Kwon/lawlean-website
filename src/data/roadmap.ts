import { parse } from "yaml";
import raw from "./roadmap.yaml?raw";

export type Status = "done" | "doing" | "planned";
type Text = { en: string; ko: string };
export interface Item { id: string; stage: string; needs?: string[]; name: Text; status: Status; waits?: Text; what: Text; why: Text }
export interface Track { id: string; name: Text; items: Item[] }

export const roadmap: { updated: string; stages: { id: string; name: Text }[]; tracks: Track[] } = parse(raw);

export const statusNames: Record<Status, Text> = {
  done: { en: "done", ko: "완료" },
  doing: { en: "in progress", ko: "진행 중" },
  planned: { en: "planned", ko: "계획" },
};

export const items = roadmap.tracks.flatMap((t) => t.items.map((i) => ({ ...i, track: t.id })));
export const column = (id: string) => roadmap.stages.findIndex((s) => s.id === id);

// Fail the build on a broken chart: unknown stage or item, or an arrow that does not point right.
const byId = new Map(items.map((i) => [i.id, i]));
if (byId.size !== items.length) throw new Error("roadmap: duplicate item id");
for (const i of items) {
  if (column(i.stage) < 0) throw new Error(`roadmap: unknown stage ${i.stage} (${i.id})`);
  for (const n of i.needs ?? []) {
    const from = byId.get(n);
    if (!from) throw new Error(`roadmap: ${i.id} needs unknown item ${n}`);
    if (column(from.stage) >= column(i.stage)) throw new Error(`roadmap: ${i.id} needs ${n}, which is not in an earlier stage`);
  }
}
