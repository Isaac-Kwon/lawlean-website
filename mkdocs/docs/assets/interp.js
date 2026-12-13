// SPDX-License-Identifier: Apache-2.0
// Article 15 comparison: statute on the left, Lean on the right. The statute scrolls with the page; the Lean
// stays on screen and follows the unit being read. Pointing at, tapping or focusing a part of
// one side shows where it is on the other: the element lights up, that side scrolls to it and lines join
// the two. The panel explains the element. Markup: scripts/interpretation.mjs.
(function () {
  function init() {
    var root = document.querySelector("[data-ix]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    var info = root.querySelector(".ix-info");
    var body = info.querySelector(".ix-info-body");
    var clearBtn = info.querySelector(".ix-clear");
    var entries = {};
    document.querySelectorAll("[data-entry]").forEach(function (e) { entries[e.dataset.entry] = e; });
    var byKey = {};
    document.querySelectorAll("[data-k]").forEach(function (n) {
      n.dataset.k.split(" ").forEach(function (k) { (byKey[k] = byKey[k] || []).push(n); });
    });
    var split = root.querySelector(".ix-split");
    var textPane = root.querySelector(".ix-text");
    var leanPane = root.querySelector(".ix-lean");
    var wires = root.querySelector(".ix-wires");
    var lit = [];
    var pinned = null;
    var from = null;
    var to = [];
    var timer = 0;
    info.hidden = false;

    var side = root.querySelector(".ix-side");
    var units = Array.prototype.slice.call(textPane.querySelectorAll("[data-u]"));
    var blocks = units.map(function (u) { return leanPane.querySelector('[data-u="' + u.dataset.u + '"]'); });
    var at = -1;
    var scrolled = 0;
    var queued = false;

    // Scroll the Lean to what the reader is at: the unit crossing a reading line, interpolated towards the next
    // one. The line starts near the top of the screen and moves down with the scroll, so that the first and the
    // last unit are both reached.
    function follow() {
      queued = false;
      var wide = getComputedStyle(wires).display !== "none";
      var top = wide ? parseFloat(getComputedStyle(side).top) || 0 : 48;
      var room = wide ? side.offsetHeight : window.innerHeight - side.offsetHeight;
      var text = textPane.getBoundingClientRect();
      var done = Math.min(1, Math.max(0, (top - text.top) / Math.max(1, text.bottom - text.top - (room - top) - 80)));
      var line = top + 60 + Math.max(0, room - top - 140) * done;
      var tops = units.map(function (u) { return u.getBoundingClientRect().top; });
      var n = 0;
      while (n + 1 < units.length && tops[n + 1] <= line) n++;
      var next = Math.min(n + 1, units.length - 1);
      var part = next > n ? Math.min(1, Math.max(0, (line - tops[n]) / (tops[next] - tops[n]))) : 0;
      var base = leanPane.getBoundingClientRect().top - leanPane.scrollTop;
      var a = blocks[n].getBoundingClientRect().top - base;
      var b = blocks[next].getBoundingClientRect().top - base;
      var offset = wide ? Math.min(Math.max(0, line - top - 60), leanPane.clientHeight / 2) : 8;
      leanPane.scrollTop = tops[0] > line ? 0 : a + (b - a) * part - offset;
      if (at !== n) {
        if (at >= 0) { units[at].classList.remove("at"); blocks[at].classList.remove("at"); }
        at = n;
        units[n].classList.add("at");
        blocks[n].classList.add("at");
      }
      draw();
    }
    function onPageScroll() {
      scrolled = Date.now();
      if (!pinned && lit.length) reset();
      if (!queued) { queued = true; requestAnimationFrame(follow); }
    }

    function all(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
    function has(n, keys) { return n.dataset.k.split(" ").some(function (k) { return keys.indexOf(k) >= 0; }); }

    // Scroll one pane (never the page) until n is inside it.
    function reveal(pane, n) {
      var p = pane.getBoundingClientRect();
      var r = n.getBoundingClientRect();
      if (r.top < p.top + 8 || r.bottom > p.bottom - 8)
        pane.scrollTo({ top: pane.scrollTop + r.top - p.top - Math.min(p.height / 3, 120), behavior: "smooth" });
      var pre = n.closest("pre");
      if (!pre) return;
      var b = pre.getBoundingClientRect();
      if (r.left < b.left || r.right > b.right) pre.scrollLeft += r.left - b.left - 24;
    }

    function seen(n, pane) {
      var p = pane.getBoundingClientRect();
      var r = n.getClientRects()[0];
      if (!r || r.bottom <= p.top || r.top >= p.bottom) return null;
      var pre = n.closest("pre");
      if (pre) {
        var b = pre.getBoundingClientRect();
        if (r.right <= b.left || r.left >= b.right) return null;
      }
      return r;
    }

    // Lines from the pointed part to its counterparts that are in view (side-by-side layout only).
    function draw() {
      while (wires.firstChild) wires.removeChild(wires.firstChild);
      if (!from || getComputedStyle(wires).display === "none") return;
      var leftward = leanPane.contains(from);
      var a = seen(from, leftward ? leanPane : textPane);
      if (!a) return;
      var o = split.getBoundingClientRect();
      // Three lines at most; every match stays highlighted.
      to.slice(0, 3).forEach(function (n) {
        var b = seen(n, leftward ? textPane : leanPane);
        if (!b) return;
        var l = leftward ? b : a;
        var r = leftward ? a : b;
        var x1 = l.right - o.left, y1 = l.bottom - o.top - 2;
        var x2 = r.left - o.left, y2 = r.bottom - o.top - 2;
        var mid = (x2 - x1) / 2;
        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M" + x1 + " " + y1 + "C" + (x1 + mid) + " " + y1 + " " + (x2 - mid) + " " + y2 + " " + x2 + " " + y2);
        wires.appendChild(path);
      });
    }

    // Mark the other side of `node` and bring it into view.
    function connect(node) {
      var inText = textPane.contains(node);
      if (!inText && !leanPane.contains(node)) return;
      var here = node.closest("[data-u]");
      if (!here) return;
      var other = inText ? leanPane : textPane;
      var block = other.querySelector('[data-u="' + here.dataset.u + '"]');
      light(here, "here");
      light(block, "here");
      var goal = block;
      if (node.dataset.k) {
        var keys = node.dataset.k.split(" ");
        var match = function (el) { return all(el, "[data-k]").filter(function (n) { return has(n, keys); }); };
        to = match(block);
        if (to.length) goal = to[0];
        from = node;
        to.forEach(function (n) { light(n, "to"); });
        // Nothing of this element is written in the unit's other side: point at the unit as a whole.
        if (!to.length) to = [block.querySelector(".ix-c-lab, .ix-lab")];
      }
      clearTimeout(timer);
      timer = setTimeout(function () { reveal(other, goal); draw(); }, 80);
      draw();
    }

    function reset() {
      lit.forEach(function (n) { n.classList.remove("on", "rel", "cur", "here", "to"); });
      lit = [];
      clearTimeout(timer);
      from = null;
      to = [];
      draw();
      body.textContent = "";
      root.classList.remove("ix-has");
      clearBtn.hidden = true;
    }
    function light(n, cls) { n.classList.add(cls); lit.push(n); }

    function show(node) {
      reset();
      root.classList.add("ix-has");
      light(node, "cur");
      connect(node);
      if (!node.dataset.k && !node.dataset.note) {
        // A whole unit: the two blocks are marked, nothing to explain.
        root.classList.remove("ix-has");
      } else if (node.dataset.note) {
        var p = document.createElement("p");
        p.className = "ix-entry-h";
        p.textContent = node.textContent;
        body.appendChild(p);
        var e = entries["note:" + node.dataset.note];
        if (e) body.appendChild(e.cloneNode(true));
      } else {
        var keys = node.dataset.k.split(" ");
        var here = node.closest("[data-u]");
        var units = here ? all(split, '[data-u="' + here.dataset.u + '"]') : [];
        keys.forEach(function (k) {
          (byKey[k] || []).forEach(function (n) { light(n, "on"); });
          var e = entries[k];
          if (!e) return;
          var c = e.cloneNode(true);
          c.querySelectorAll("[tabindex]").forEach(function (x) { x.removeAttribute("tabindex"); });
          body.appendChild(c);
          if (e.dataset.rel)
            e.dataset.rel.split(" ").forEach(function (r) {
              units.forEach(function (u) {
                all(u, "[data-k]").forEach(function (n) {
                  if (n.dataset.k.split(" ").indexOf(r) >= 0 && !n.classList.contains("on")) light(n, "rel");
                });
              });
            });
        });
      }
      clearBtn.hidden = !pinned;
    }

    function target(ev) {
      var t = ev.target.closest && ev.target.closest("[data-k], [data-note], [data-u]");
      return t && document.contains(t) && !info.contains(t) ? t : null;
    }

    document.addEventListener("pointerover", function (ev) {
      if (ev.pointerType === "touch" || Date.now() - scrolled < 150) return;
      var t = target(ev);
      // A kept selection is not replaced by merely passing over a unit.
      if (t && !(pinned && !t.dataset.k && !t.dataset.note)) show(t);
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
    root.addEventListener("scroll", draw, true);
    window.addEventListener("scroll", onPageScroll, { passive: true });
    window.addEventListener("resize", onPageScroll);
    follow();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
