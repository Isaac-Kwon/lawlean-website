// Reads the lawlean.export/v1 fixture (same layout as lawlean-data).
import unitsRaw from "./fixtures/export/laws/L011357/units.jsonl?raw";
import humanRaw from "./fixtures/export/laws/L011357/lean/human.lean?raw";
import index from "./fixtures/export/laws/L011357/lean/index.json";

export interface Unit {
  uid: string;
  kind: string;
  title: string;
  text: string;
  tags: string[];
}

export const units: Unit[] = unitsRaw.trim().split("\n").map((l) => JSON.parse(l));
export const unit = (uid: string) => {
  const u = units.find((x) => x.uid === uid);
  if (!u) throw new Error(`fixture: no unit ${uid}`);
  return u;
};
export const leanLines = humanRaw.replace(/\n$/, "").split("\n");

/** Lines of one declaration in human.lean, with the doc comment above it. */
export function decl(name: string): string[] {
  const d = index.decls.find((x) => x.name.endsWith("." + name));
  if (!d) throw new Error(`fixture: no declaration ${name}`);
  let start = d.human.start - 1;
  while (start > 0 && leanLines[start - 1].startsWith("/--")) start -= 1;
  return leanLines.slice(start, d.human.end);
}
