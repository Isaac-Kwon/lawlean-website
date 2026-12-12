// Article 15 comparison: pointing at, tapping or focusing a marked word lights up the same element in the
// statute, in the Lean and in the glossary, and the panel explains it. Markup: scripts/article15.mjs.
(function () {
  function init() {
    var root = document.querySelector("[data-a15]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var info = root.querySelector(".a15-info");
    var body = info.querySelector(".a15-info-body");
    var clearBtn = info.querySelector(".a15-clear");
    var entries = {};
    document.querySelectorAll("[data-entry]").forEach(function (e) { entries[e.dataset.entry] = e; });
    var byKey = {};
    document.querySelectorAll("[data-k]").forEach(function (n) {
      n.dataset.k.split(" ").forEach(function (k) { (byKey[k] = byKey[k] || []).push(n); });
    });
    var lit = [];
    var pinned = null;
    info.hidden = false;

    function reset() {
      lit.forEach(function (n) { n.classList.remove("on", "rel", "cur"); });
      lit = [];
      body.textContent = "";
      root.classList.remove("a15-has");
      clearBtn.hidden = true;
    }
    function light(n, cls) { n.classList.add(cls); lit.push(n); }

    function show(node) {
      reset();
      root.classList.add("a15-has");
      light(node, "cur");
      if (node.dataset.note) {
        var p = document.createElement("p");
        p.className = "a15-entry-h";
        p.textContent = node.textContent;
        body.appendChild(p);
        var e = entries["note:" + node.dataset.note];
        if (e) body.appendChild(e.cloneNode(true));
      } else {
        var keys = node.dataset.k.split(" ");
        var unit = node.closest(".a15-u");
        keys.forEach(function (k) {
          (byKey[k] || []).forEach(function (n) { light(n, "on"); });
          var e = entries[k];
          if (!e) return;
          var c = e.cloneNode(true);
          c.querySelectorAll("[tabindex]").forEach(function (x) { x.removeAttribute("tabindex"); });
          body.appendChild(c);
          if (unit && e.dataset.rel)
            e.dataset.rel.split(" ").forEach(function (r) {
              unit.querySelectorAll("[data-k]").forEach(function (n) {
                if (n.dataset.k.split(" ").indexOf(r) >= 0 && !n.classList.contains("on")) light(n, "rel");
              });
            });
        });
      }
      clearBtn.hidden = !pinned;
    }

    function target(ev) {
      var t = ev.target.closest && ev.target.closest("[data-k], [data-note]");
      return t && document.contains(t) && !info.contains(t) ? t : null;
    }

    document.addEventListener("pointerover", function (ev) {
      if (ev.pointerType === "touch") return;
      var t = target(ev);
      if (t) show(t);
    });
    document.addEventListener("pointerout", function (ev) {
      if (ev.pointerType === "touch" || !target(ev)) return;
      if (pinned) show(pinned); else reset();
    });
    var pressing = false;
    document.addEventListener("pointerdown", function () { pressing = true; });
    document.addEventListener("click", function (ev) {
      pressing = false;
      var t = target(ev);
      if (!t) return;
      pinned = pinned === t ? null : t;
      if (pinned) show(t); else reset();
    });
    document.addEventListener("focusin", function (ev) {
      var t = target(ev);
      if (!t || pressing) return;
      pinned = t;
      show(t);
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && (pinned || lit.length)) { pinned = null; reset(); }
      if ((ev.key === "Enter" || ev.key === " ") && target(ev)) ev.preventDefault();
    });
    clearBtn.addEventListener("click", function () { pinned = null; reset(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
