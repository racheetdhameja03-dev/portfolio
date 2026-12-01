/* Short portfolio: scroll-turned cube, typed by three AI writers. No dependencies. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  /* The record: only approved claims, with their labels. */
  var ITEMS = [
    { name: "Checks bot", stat: "LIVE · 27 May 2026", tag: ["doc", "Documented"], text: "A scheduled RPA checks every eligible record and sends one exception report. I wrote the concept and requirements; the tech team built it." },
    { name: "5% → 100%", stat: "QA coverage", tag: ["rep", "Reported"], text: "Coverage of eligible records went from sampled checks to every record. Coverage, not a claim of perfect accuracy." },
    { name: "Error flagging", stat: "15–20 min → <1 min", tag: ["rep", "Reported"], text: "An AI agent I built flags contract discrepancies each day, so people only review what needs a look." },
    { name: "Knowledge agent", stat: "Built on Glean", tag: ["rep", "In agent inventory"], text: "Finds past answers in years of team conversations, summarises them, and asks a follow-up when context is thin." },
    { name: "Smart routing", stat: "Morning worklists", tag: ["rep", "In agent inventory"], text: "Sends work to the right person by availability, workload and skill, then builds each morning's assignment list." },
    { name: "Review workflow", stat: "Rolled out · Oct 2025", tag: ["doc", "Documented"], text: "Brought scattered contract checks into one review view. Acknowledged by director-level leadership." },
    { name: "AI enablement", stat: "~150 people", tag: ["rep", "Estimate"], text: "As AI Maven for Finance, I co-led agent-building training and helped colleagues build their own agents." },
    { name: "Tr[AI]lblazer", stat: "of the Year 2026", tag: ["doc", "Documented"], text: "Cvent India Companywide award, 8 February 2026. Also: Problem Solver recognition, 2025." }
  ];
  var WRITERS = ["Claude", "ChatGPT", "Gemini"];
  var N = ITEMS.length;

  // plain-text record (screen readers, reduced motion)
  $("#record").innerHTML = ITEMS.map(function (it) {
    return "<li><b>" + esc(it.name) + "</b>" + esc(it.stat) + " · " + esc(it.text) + " (" + it.tag[1] + ")</li>";
  }).join("");
  $("#stepAll").textContent = pad(N);

  /* chapter nav */
  var chapLinks = $$(".chap a");
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        chapLinks.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-50% 0px -49% 0px" });
    ["intro", "problem", "built", "contact"].forEach(function (id) { co.observe(document.getElementById(id)); });
  }
  /* ring of screens (Grilled Pixels style): abstract illustrations of the workflows, spinning with scroll */
  var ring = $("#ring");
  if (ring) {
    var SCREENS = ["Exception report", "Morning worklist", "QA checks · 4×/day", "Knowledge search", "Routing rules", "ERP exceptions", "Contract review", "AI training", "Data extraction", "Excel bot"];
    var R = 285, step = 360 / SCREENS.length;
    ring.innerHTML = SCREENS.map(function (t, i) {
      var rows = "";
      for (var k = 0; k < 5; k++) rows += '<span class="' + (k === (i * 3) % 5 ? "f" : k === (i + 2) % 5 ? "ok" : "") + '" style="width:' + (55 + ((i * 7 + k * 13) % 45)) + '%"></span>';
      var chart = "";
      if (i % 2) for (var c = 0; c < 6; c++) chart += '<b style="height:' + (25 + ((i * 11 + c * 17) % 70)) + '%"></b>';
      return '<div class="scr" style="transform:rotateY(' + (i * step) + 'deg) translateZ(' + R + 'px)"><div class="scr__bar"><span>' + esc(t.toUpperCase()) + '</span><i></i></div>' +
        (chart ? '<div class="scr__chart">' + chart + '</div>' : '<div class="scr__rows">' + rows + '</div>') + '</div>';
    }).join("");
    var spin = 0, lastT = performance.now();
    (function turn(now) {
      if (!reduce) spin += Math.min(0.05, (now - lastT) / 1000) * 9; lastT = now;
      ring.style.transform = "rotateX(-12deg) rotateY(" + (-(spin + window.scrollY * 0.12)).toFixed(2) + "deg)";
      if (!reduce) requestAnimationFrame(turn);
    })(lastT);
  }

  if (reduce) return;

  /* names list (outlined, Belen Jones style) */
  var names = $("#names");
  names.innerHTML = ITEMS.map(function (it) { return "<li>" + esc(it.name) + "</li>"; }).join("");
  var nameEls = $$("li", names);

  /* cube */
  var cube = $("#cube"), faces = $$(".face", cube), writers = $$("#writers span"), built = $("#built");
  var cur = -1, typer = null;
  function faceHTML(i) {
    var it = ITEMS[i];
    return '<div class="face__by"><span>✎ written by <b>' + WRITERS[i % 3] + '</b></span><span>' + pad(i + 1) + " / " + pad(N) + '</span></div>' +
      '<div class="face__body"><h3 class="face__t">' + esc(it.name) + '</h3><p class="face__type"></p></div>' +
      '<div class="face__foot"><span class="face__stat">' + esc(it.stat) + '</span><span class="tag tag--' + it.tag[0] + '">' + esc(it.tag[1]) + "</span></div>";
  }
  function fill(i) {
    if (i < 0 || i >= N) return;
    var f = faces[i % 4];
    if (f.getAttribute("data-i") === String(i)) return;
    f.setAttribute("data-i", i); f.classList.remove("is-typed");
    f.innerHTML = faceHTML(i);
    f.querySelector(".face__type").textContent = "";
  }
  function type(i) {
    clearInterval(typer);
    var f = faces[i % 4], p = f.querySelector(".face__type"), txt = ITEMS[i].text, k = 0;
    if (f.classList.contains("is-typed")) return;
    p.textContent = "";
    typer = setInterval(function () {
      k += 2; p.textContent = txt.slice(0, k);
      if (k >= txt.length) { clearInterval(typer); f.classList.add("is-typed"); }
    }, 22);
  }
  function setStep(i) {
    if (i === cur) return;
    cur = i;
    fill(i - 1); fill(i); fill(i + 1);
    type(i);
    writers.forEach(function (w, k) { w.classList.toggle("is-on", k === i % 3); });
    nameEls.forEach(function (n, k) { n.classList.toggle("is-on", k === i); n.classList.toggle("is-done", k < i); });
    $("#stepNo").textContent = pad(i + 1);
  }

  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function paint() {
    var vh = window.innerHeight;
    var range = built.offsetHeight - vh;
    var p = range > 0 ? clamp(-built.getBoundingClientRect().top / range, 0, 1) : 0;
    var pos = p * (N - 1);                       // 0 .. N-1
    var base = Math.floor(pos), frac = pos - base;
    // hold on each face, then turn quickly: feels like one turn per scroll
    var turn = ease(clamp((frac - 0.55) / 0.45, 0, 1));
    var angle = (base + turn) * 90;
    cube.style.transform = "rotateX(" + angle.toFixed(2) + "deg)";
    setStep(Math.min(N - 1, turn > 0.5 ? base + 1 : base));
    // keep the active name centred
    var h = nameEls[0] ? nameEls[0].offsetHeight : 80;
    names.style.transform = "translateY(" + (-(base + turn) * h - h / 2).toFixed(1) + "px)";
  }
  window.addEventListener("scroll", function () { requestAnimationFrame(paint); }, { passive: true });
  window.addEventListener("resize", paint);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(paint);
  paint();
})();
