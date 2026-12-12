// Links statute phrases and Lean lines: hover or focus previews, click or tap pins and jumps to the Lean.
const root = document.querySelector<HTMLElement>(".sc");
if (root) {
  const parts = [...root.querySelectorAll<HTMLElement>(".sc-part")];
  const lines = [...root.querySelectorAll<HTMLElement>(".sc-linked")];
  const infos = [...root.querySelectorAll<HTMLElement>("[data-info]")];
  const hint = root.querySelector<HTMLElement>(".sc-hint")!;
  const pre = root.querySelector<HTMLElement>(".sc-lean")!;
  const items = root.querySelector<HTMLElement>(".sc-items")!;
  const cond = root.querySelector<HTMLElement>('.sc-part[data-part="cond"]')!;
  const keys = (el: HTMLElement) => el.dataset.keys!.split(" ");
  let pinned = "";

  const show = (key: string) => {
    hint.hidden = key !== "";
    for (const i of infos) i.hidden = i.dataset.info !== key;
    for (const p of parts) p.classList.toggle("on", p.dataset.part === key);
    for (const l of lines) l.classList.toggle("on", keys(l).includes(key));
  };
  const open = (value: boolean) => {
    items.hidden = !value;
    cond.setAttribute("aria-expanded", String(value));
  };
  const jump = (key: string) => {
    const line = lines.find((l) => keys(l).includes(key));
    if (!line) return;
    // Stacked layout: move the page. Side by side: the Lean is already in view.
    if (window.matchMedia("(max-width: 60rem)").matches) line.scrollIntoView({ block: "center" });
    else pre.scrollTop = line.offsetTop - pre.clientHeight / 3;
  };
  const wire = (el: HTMLElement, key: string, click: () => void) => {
    el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") show(key); });
    el.addEventListener("focus", () => show(key));
    el.addEventListener("pointerleave", () => show(pinned));
    el.addEventListener("click", click);
    el.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      click();
    });
  };

  for (const p of parts) {
    const key = p.dataset.part!;
    wire(p, key, () => {
      if (key === "cond") open(items.hidden);
      pinned = key;
      show(key);
      jump(key);
    });
  }
  for (const l of lines) {
    // A line can belong to the whole condition and to one item; the item is the last key.
    const key = keys(l).at(-1)!;
    const click = () => {
      if (key.startsWith("i")) open(true);
      pinned = key;
      show(key);
    };
    wire(l, key, click);
  }
  open(false);
}
