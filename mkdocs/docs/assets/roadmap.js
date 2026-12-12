// Highlighting, the detail panel and the filters of the roadmap chart (scripts/roadmap.mjs).
// Without this file the chart and the list under it are still complete.

const root = document.querySelector("[data-gantt]");
if (root) {
  const { items, none } = JSON.parse(root.querySelector(".gt-data").textContent);
  const panel = root.querySelector(".gt-panel");
  const hint = panel.querySelector(".gt-hint");
  const detail = panel.querySelector(".gt-detail");
  const scroller = root.querySelector(".gt-scroll");
  const cards = [...root.querySelectorAll(".gt-card")];
  const paths = [...root.querySelectorAll(".gt-edges path")];
  const card = (id) => cards.find((c) => c.dataset.id === id);
  let pinned = "";

  const closure = (id, key) => {
    const seen = new Set();
    const walk = (at) => items[at][key].forEach((n) => { if (!seen.has(n)) { seen.add(n); walk(n); } });
    walk(id);
    return seen;
  };

  const links = (ids) => ids.length
    ? ids.flatMap((id) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "gt-link";
        b.textContent = items[id].name;
        b.onclick = () => { pin(id); card(id).focus({ preventScroll: true }); reveal(card(id)); };
        return [b, " "];
      })
    : [none];

  const show = (id) => {
    const info = items[id];
    root.classList.toggle("has-focus", !!info);
    hint.hidden = !!info;
    detail.hidden = !info;
    const up = info ? closure(id, "needs") : new Set();
    const down = info ? closure(id, "unblocks") : new Set();
    for (const c of cards) {
      const k = c.dataset.id;
      c.classList.toggle("sel", k === id);
      c.classList.toggle("up", up.has(k));
      c.classList.toggle("down", down.has(k));
    }
    for (const p of paths) {
      const { from, to } = p.dataset;
      const isUp = up.has(from) && (to === id || up.has(to));
      const isDown = down.has(to) && (from === id || down.has(from));
      p.classList.toggle("up", isUp);
      p.classList.toggle("down", isDown);
      // Highlighted lines are drawn over the others.
      if (isUp || isDown) p.parentNode.appendChild(p);
    }
    if (!info) return;
    const set = (sel, ...content) => detail.querySelector(sel).replaceChildren(...content);
    set("h2", info.name);
    detail.querySelector(".gt-dot").className = `gt-dot ${info.status}`;
    set(".gt-meta span", `${info.statusName} · ${info.place}`);
    set(".gt-what", info.what);
    detail.querySelector(".gt-waits").hidden = !info.waits;
    set(".gt-waits span", info.waits ?? "");
    set(".gt-why", info.why);
    set(".gt-tech-label", info.techLabel);
    set(".gt-tech", info.tech);
    set(".gt-needs", ...links(info.needs));
    set(".gt-unblocks", ...links(info.unblocks));
  };
  const pin = (id) => { pinned = id; show(id); };

  // Keep the selected card clear of the sticky track column and of the panel.
  function reveal(c) {
    const box = c.getBoundingClientRect();
    const side = root.querySelector(".gt-side").getBoundingClientRect().right;
    const right = scroller.getBoundingClientRect().right;
    if (box.left < side) scroller.scrollLeft -= side - box.left + 20;
    else if (box.right > right) scroller.scrollLeft += box.right - right + 20;
    const over = box.bottom - panel.getBoundingClientRect().top;
    if (over > 0) window.scrollBy(0, over + 12);
    else {
      const head = document.querySelector(".md-header")?.getBoundingClientRect().bottom ?? 0;
      if (box.top < head) window.scrollBy(0, box.top - head - 12);
    }
  }

  panel.hidden = false;
  for (const c of cards) {
    const id = c.dataset.id;
    c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(id); });
    c.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(pinned); });
    c.addEventListener("focus", () => { if (c.matches(":focus-visible")) { show(id); reveal(c); } });
    c.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      pin(pinned === id ? "" : id);
      if (pinned) reveal(c);
    });
  }
  // Keyboard focus leaving the chart falls back to the pinned item; the panel's own links keep it.
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) show(pinned); });
  detail.querySelector(".gt-close").onclick = () => pin("");
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") pin(""); });
  scroller.addEventListener("click", (e) => { if (!e.target.closest(".gt-card")) pin(""); });

  // Filters dim what does not match; the layout never moves.
  const filters = document.querySelector(".gt-filters");
  if (filters) {
    filters.hidden = false;
    const buttons = [...filters.querySelectorAll("button[data-status]")];
    const select = filters.querySelector("select");
    let status = "";
    const apply = () => {
      const track = select.value;
      const off = (c) => (!!status && c.dataset.status !== status) || (!!track && c.dataset.track !== track);
      for (const c of cards) c.classList.toggle("off", off(c));
      // By status a line needs both ends; by track one end is enough, to show what crosses over.
      for (const p of paths) {
        const ends = [card(p.dataset.from), card(p.dataset.to)];
        p.classList.toggle("off", status ? ends.some(off) : ends.every(off));
      }
    };
    for (const b of buttons) b.onclick = () => {
      status = b.dataset.status;
      for (const o of buttons) o.setAttribute("aria-pressed", String(o === b));
      apply();
    };
    select.onchange = apply;
  }
}
