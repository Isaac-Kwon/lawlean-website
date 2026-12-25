// SPDX-License-Identifier: Apache-2.0
// Labels page: an address of a finer label (…#codebook/label) opens that label's fold. Without this file the
// folds still open by hand.
(function () {
  function reveal() {
    var id = location.hash.slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (e) { return; }
    var target = document.getElementById(id);
    var row = target && target.closest(".lg-label");
    var fold = row && row.querySelector("details.lg-fold");
    if (!fold || fold.open) return;
    fold.open = true;
    target.scrollIntoView();
  }
  window.addEventListener("hashchange", reveal);
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    // Also when the same address is followed again after the fold was closed by hand.
    if (e.target.closest("a[href*='#']")) { setTimeout(reveal, 0); return; }
    var name = e.target.closest(".lg-label > .lg-name");
    if (name && !String(window.getSelection())) {
      var fold = name.parentNode.querySelector("details.lg-fold");
      fold.open = !fold.open;
    }
  });
  reveal();
})();
