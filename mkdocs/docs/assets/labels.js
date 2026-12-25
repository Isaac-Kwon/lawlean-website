// SPDX-License-Identifier: Apache-2.0
// Labels page: a link to a label inside a folded group opens the group first. Without this file the groups
// still open by hand (and current browsers open them for a fragment link by themselves).
(function () {
  function reveal() {
    var id = location.hash.slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (e) { return; }
    var target = document.getElementById(id);
    var fold = target && target.closest("details.lg-fold");
    if (!fold || fold.open) return;
    fold.open = true;
    target.scrollIntoView();
  }
  window.addEventListener("hashchange", reveal);
  // Also when the same hash is clicked again after the group was closed by hand.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href*='#']");
    if (a) setTimeout(reveal, 0);
  });
  reveal();
})();
