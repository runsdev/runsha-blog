/* Reveal-on-scroll. No animation library — IntersectionObserver plus the CSS
   transitions defined in assets/css/custom.css.

   The hidden starting state is applied by CSS only when <html> has `js-reveal`,
   which layouts/partials/extend-head.html adds before first paint. This file's
   only jobs are to assign each element its stagger index and to add
   `is-revealed` when the element scrolls into view. */
(function () {
  "use strict";

  // Cards and timeline entries rise into view; h2 rules draw themselves in.
  var SELECTOR =
    "article.article-link--card, .prose ol.list-none > li, .prose h2";
  var MAX_STAGGER = 8; // cap so a long list does not end up with a huge delay

  function run() {
    var root = document.documentElement;

    // Tell the head-script failsafe that we made it.
    window.__revealReady = true;

    // If the guard never ran (no IntersectionObserver, or reduced motion),
    // CSS is not hiding anything and there is nothing to do.
    if (!root.classList.contains("js-reveal")) return;

    var els = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
    if (!els.length) return;

    // Stagger index, counted per parent so each grid or timeline starts at 0.
    var counts = [];
    var parents = [];
    els.forEach(function (el) {
      var p = el.parentNode;
      var i = parents.indexOf(p);
      if (i === -1) {
        parents.push(p);
        counts.push(0);
        i = parents.length - 1;
      }
      el.style.setProperty("--reveal-i", Math.min(counts[i], MAX_STAGGER));
      counts[i] += 1;
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    els.forEach(function (el) {
      // Anything already on screen at load reveals immediately, without waiting
      // for a scroll event that may never come on a short page.
      io.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
})();
