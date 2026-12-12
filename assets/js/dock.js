/* "Dock" homepage behaviour. No framework.

   Without this script every window is visible and stacked in normal flow. On
   load it adds `is-js` to the root, which turns on the desktop stage (from
   62rem up) and shows the dock and the sidebar filter.

   State: `order` is the stack of open window ids, back to front. The last one
   is the front window (`is-act`, highest z-index). */
(function () {
  "use strict";

  var root = document.querySelector("[data-dock]");
  if (!root) return;

  var IDS = ["about", "projects", "earlier", "writing", "links"];
  var wins = {};
  var dockBtns = {};
  var closeBtns = {};
  IDS.forEach(function (id) {
    wins[id] = root.querySelector('[data-win="' + id + '"]');
    dockBtns[id] = root.querySelector('[data-dock-btn="' + id + '"]');
    closeBtns[id] = root.querySelector('[data-close="' + id + '"]');
  });

  var order = ["about", "projects"];
  var hops = {};

  function render() {
    var front = order[order.length - 1];
    IDS.forEach(function (id) {
      var open = order.indexOf(id) !== -1;
      var win = wins[id];
      win.classList.toggle("is-off", !open);
      win.classList.toggle("is-act", open && id === front);
      win.style.zIndex = open ? order.indexOf(id) + 1 : 0;
      dockBtns[id].setAttribute("aria-pressed", open ? "true" : "false");
      dockBtns[id].querySelector(".dock__dt").classList.toggle("is-on", open);
    });
  }

  function raise(id) {
    order = order.filter(function (x) {
      return x !== id;
    });
    order.push(id);
  }

  IDS.forEach(function (id) {
    var win = wins[id];

    // Clicking or focusing anywhere inside an open window brings it forward.
    function focusWin() {
      if (order.indexOf(id) !== -1 && order[order.length - 1] !== id) {
        raise(id);
        render();
      }
    }
    win.addEventListener("mousedown", focusWin);
    win.addEventListener("focusin", focusWin);

    closeBtns[id].addEventListener("click", function () {
      order = order.filter(function (x) {
        return x !== id;
      });
      render();
    });

    // Dock: open a closed window, or raise an open one, and hop the icon.
    dockBtns[id].addEventListener("click", function () {
      raise(id);
      render();
      hops[id] = (hops[id] || 0) + 1;
      var ic = dockBtns[id].querySelector(".dock__ic");
      ic.classList.remove("ha", "hb");
      // Alternate two identical keyframes so a repeat click restarts the hop.
      ic.classList.add(hops[id] % 2 ? "ha" : "hb");
    });
  });

  // Projects: filter by kind and replay the row stagger.
  var rows = root.querySelector("[data-rows]");
  var items = Array.prototype.slice.call(rows.children);
  var shown = root.querySelector("[data-shown]");
  var total = items.length;
  var kindBtns = Array.prototype.slice.call(root.querySelectorAll(".dock__sb"));
  var kind = "all";
  var tick = 0;

  kindBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-kind");
      if (next === kind) return;
      kind = next;
      tick += 1;
      var n = 0;
      items.forEach(function (li) {
        var match = kind === "all" || li.getAttribute("data-kind") === kind;
        li.hidden = !match;
        if (match) {
          li.style.setProperty("--i", n);
          n += 1;
        }
      });
      kindBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      shown.textContent =
        n === total
          ? "All " + total + " projects, newest first"
          : n + " of " + total + " projects";
      // Swapping between two identical keyframes restarts the animation.
      rows.classList.toggle("dock__rows--a", tick % 2 === 0);
      rows.classList.toggle("dock__rows--b", tick % 2 === 1);
      var scroller = rows.parentNode;
      scroller.scrollTop = 0;
    });
  });

  root.classList.add("is-js");
  render();
})();
