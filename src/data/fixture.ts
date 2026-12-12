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

/**
 * One declaration of the generated human.lean, prepared for the page. Code is unchanged: only the
 * first comment line is kept, and the long condition line is wrapped before each "∨" and first "∃".
 */
export function decl(name: string): string[] {
  const d = index.decls.find((x) => x.name.endsWith("." + name));
  if (!d) throw new Error(`fixture: no declaration ${name}`);
  const lines = leanLines.slice(d.human.start - 1, d.human.end);
  const header = lines.find((l) => l.startsWith("--|"));
  const code = lines.filter((l) => !l.trimStart().startsWith("--|"));
  return [...(header ? [header] : []), ...code.flatMap(wrap)];
}

function wrap(line: string): string[] {
  if (!line.trimStart().startsWith("cond :=") || !line.includes(" ∨ ")) return [line];
  return line.split(/(?<= ∧ \()(?=\(∃)| (?=∨ )/).map((part, i) => (i ? "      " + part : part));
}
