(function () {
  var tries = 0;
  function slug(t) { return "g-" + t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function init() {
    var heads = Array.prototype.slice.call(document.querySelectorAll("[data-vt-confirmed-representatives] > h4.vt-confirmed-representative-heading, .vt-confirmed-direct-primitive-rows > h4.vt-confirmed-representative-heading"));
    if (!heads.length) { if (tries++ < 80) setTimeout(init, 50); return; }
    var jump = document.getElementById("lib-jump");
    var variants = Array.prototype.slice.call(document.querySelectorAll(".vt-confirmed-direct-primitive-rows .vt-confirmed-variant"));
    var groups = heads.map(function (h) {
      var id = slug(h.textContent.trim()); h.id = id;
      var items = [], n = h.nextElementSibling;
      while (n && n.tagName !== "H4") { if (n.classList.contains("vt-confirmed-variant")) items.push(n); n = n.nextElementSibling; }
      var a = document.createElement("a"); a.href = "#" + id;
      var label = h.textContent.trim().replace(/\s*&\s*/g, " & ");
      a.innerHTML = "<span></span><b></b>"; a.firstChild.textContent = label; a.lastChild.textContent = items.length;
      a.addEventListener("click", function (e) { e.preventDefault(); h.scrollIntoView({ block: "start" }); });
      jump.appendChild(a);
      return { head: h, items: items, link: a };
    });
    var overview = document.querySelector(".vt-confirmed-primitive-grid-overview");
    var overviewCount = overview ? overview.querySelectorAll("[data-vt-library-component]").length : 0;
    document.getElementById("stat-examples").textContent = String(variants.length + overviewCount);
    document.getElementById("stat-groups").textContent = String(groups.length + (overview ? 1 : 0));
    var text = new Map();
    variants.forEach(function (v) {
      var cap = v.querySelector(":scope > span");
      text.set(v, ((v.getAttribute("data-vt-library-component") || "") + " " + (cap ? cap.textContent : "")).toLowerCase());
    });
    var input = document.getElementById("lib-filter"), empty = document.getElementById("lib-empty");
    function apply() {
      var q = input.value.trim().toLowerCase(), shown = 0;
      groups.forEach(function (g) {
        var vis = 0;
        g.items.forEach(function (v) { var ok = !q || text.get(v).indexOf(q) !== -1; v.hidden = !ok; if (ok) vis++; });
        g.head.hidden = vis === 0; g.link.hidden = vis === 0; g.link.lastChild.textContent = vis; shown += vis;
      });
      if (overview) overview.hidden = !!q;
      empty.hidden = !(q && shown === 0);
    }
    input.addEventListener("input", apply);
  }
  init();
})();

/* Uniform split-rail icons: size every glyph to the same visual box and centre it by its painted bounds. */
(function () {
  var TARGET = 32;
  function fit(svg) {
    if (svg.dataset.libFit) return;
    var r = svg.getBoundingClientRect();
    if (r.width < 34 || svg.closest(".vt-studio-stepper-button")) return;
    var host = svg.closest("[class*='split'],[class*='rail']");
    if (!host) return;
    var bb; try { bb = svg.getBBox(); } catch (e) { return; }
    if (!bb.width && !bb.height) return;
    var vb = svg.viewBox.baseVal; if (!vb || !vb.width) return;
    var scale = r.width / vb.width, pad = 1;
    var side = Math.max(bb.width, bb.height) + pad * 2;
    var cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    svg.setAttribute("viewBox", [cx - side / 2, cy - side / 2, side, side].join(" "));
    svg.dataset.libFit = "1";
    svg.style.width = svg.style.height = TARGET * (side / (side - pad * 2)) + "px";
    svg.style.strokeWidth = (3 / (TARGET / (side - pad * 2))) + "";
    svg.style.overflow = "visible";
    svg.style.margin = "auto";
  }
  function run() { document.querySelectorAll(".vt-confirmed-direct-primitive-rows svg").forEach(fit); }
  var t; var mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 30); });
  function start() { run(); var root = document.getElementById("root"); if (root) mo.observe(root, { childList: true, subtree: true }); }
  if (document.readyState === "complete") setTimeout(start, 300); else window.addEventListener("load", function () { setTimeout(start, 300); });
})();
