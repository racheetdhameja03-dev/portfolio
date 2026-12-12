/* Short portfolio: typed hero sentence (the globe lives in globe.js), the scroll-turned cube,
   the builds strip and the photo behind "Say hello". */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  var MAIL = "racheetdhameja03@gmail.com", IN = "https://www.linkedin.com/in/racheet-dhameja-704676246/";

  /* ================= 1 · hero sentence, typed ================= */
  (function typeHero() {
    var h1 = $("#heroLine");
    if (!h1) return;
    h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
    // split into words → letters, keeping .nowrap groups together
    function splitNode(node, out) {
      if (node.nodeType === 3) {
        return node.textContent.split(/(\s+)/).map(function (part) {
          if (!part) return "";
          if (/^\s+$/.test(part)) return " ";
          return '<span class="w">' + part.split("").map(function (ch) { return '<span class="ch" aria-hidden="true">' + esc(ch) + "</span>"; }).join("") + "</span>";
        }).join("");
      }
      var inner = Array.prototype.map.call(node.childNodes, function (n) { return splitNode(n); }).join("");
      return '<span class="' + node.className + '">' + inner + "</span>";
    }
    h1.innerHTML = Array.prototype.map.call(h1.childNodes, function (n) { return splitNode(n); }).join("") + '<span class="caret" aria-hidden="true"></span>';
    h1.classList.add("split");
    var chars = $$(".ch", h1), caret = $(".caret", h1);
    if (reduce) { chars.forEach(function (c) { c.classList.add("on"); }); caret.style.opacity = 0; return; }
    function place(k) {
      var c = chars[clamp(k, 0, chars.length - 1)], after = k >= 0;
      var x = c.offsetLeft + (after ? c.offsetWidth : 0), y = c.offsetTop;
      caret.style.height = c.offsetHeight * .82 + "px";
      caret.style.transform = "translate(" + x + "px," + (y + c.offsetHeight * .1) + "px)";
    }
    var k = -1;
    caret.style.opacity = 1;
    place(-1);
    function step() {
      k++;
      if (k >= chars.length) {
        caret.classList.add("blink");
        setTimeout(function () { caret.classList.remove("blink"); caret.style.opacity = 0; }, 3200);
        return;
      }
      chars[k].classList.add("on");
      place(k);
      var ch = chars[k].textContent, d = 28 + Math.random() * 38;
      if (/[,.]/.test(ch)) d += 220;
      setTimeout(step, d);
    }
    caret.classList.add("blink");
    setTimeout(function () { caret.classList.remove("blink"); step(); }, 900);
    addEventListener("resize", function () { place(Math.max(0, Math.min(k, chars.length - 1))); });
  })();

  /* ================= 2 · the cube ================= */
  /* Every step: what the cube face shows, what the panel says. Only approved claims, with their labels. */
  var STEPS = [
    { ch: "Intro", bg: "Intro", face: "photo",
      k: "Hello", t: "I automate the boring parts of finance operations.",
      x: "I'm <strong>Racheet Dhameja</strong>: ex-Cvent finance operations, now an MBA candidate at NMIMS Bengaluru. I find repetitive work and turn it into AI workflows and automation, with people still signing off." },
    { ch: "Problem", bg: "The problem", face: "pixel",
      k: "The problem", t: 'Most businesses don\'t have a people problem.<span class="pixel">They have a repetition problem.</span>',
      list: ["Checking the same things by hand", "QA that only samples a few records", "Sorting the morning work manually", "Answers buried in old chats", "Exceptions found too late"] },
    { ch: "Built", bg: "Checks bot", face: "typed", stat: "LIVE · 27 May 2026", tag: ["doc", "Documented"],
      k: "What I built · 01", t: "Post-implementation checks bot",
      x: "Quality checks were manual and sample-based. I wrote the <strong>concept and business requirements</strong>; the technical team built the RPA. It now checks every eligible record four times a day and sends one exception report.",
      type: "Scheduled RPA · every eligible record · one consolidated exception report." },
    { ch: "Built", bg: "5% → 100%", face: "typed", stat: "QA coverage", tag: ["rep", "Reported"],
      k: "What I built · 02", t: "From sampling to every record",
      x: "Reported coverage of eligible records went from about <strong>5% (sampled)</strong> to <strong>100%</strong> after the checks bot went live. Coverage is what gets checked, not a claim of perfect accuracy.",
      type: "Coverage of eligible records: 5% → 100% (reported)." },
    { ch: "Built", bg: "Error flagging", face: "typed", stat: "15–20 min → <1 min", tag: ["rep", "Reported"],
      k: "What I built · 03", t: "Daily error-flagging agent",
      x: "An AI agent I designed and created applies standard checks to implemented contracts and flags only the exceptions for a person to confirm.",
      type: "Implemented record → validation → flagged exceptions → human review." },
    { ch: "Built", bg: "Knowledge agent", face: "typed", stat: "Built on Glean", tag: ["rep", "In agent inventory"],
      k: "What I built · 04", t: "Team knowledge agent",
      x: "Answers were buried in years of team conversations. My workflow finds relevant past answers, summarises them, and asks a follow-up question when context is thin.",
      type: "Question → enterprise search → summary → answer or clarifying question." },
    { ch: "Built", bg: "Smart routing", face: "typed", stat: "Morning worklists", tag: ["rep", "In agent inventory"],
      k: "What I built · 05", t: "Availability-aware routing",
      x: "Routing that weighs availability, workload and specialisation, extended into structured Excel assignment lists each morning. No more sorting contracts by hand.",
      type: "Incoming work → specialist routing → capacity split → morning worklist." },
    { ch: "Built", bg: "Review workflow", face: "typed", stat: "Rolled out · Oct 2025", tag: ["doc", "Documented"],
      k: "What I built · 06", t: "One contract-review view",
      x: "Critical checks were spread across screens. I championed one consolidated review view and rolled it out, acknowledged by director-level leadership.",
      type: "Three scattered screens → one review view." },
    { ch: "Built", bg: "AI enablement", face: "typed", stat: "~150 people", tag: ["rep", "Estimate"],
      k: "What I built · 07", t: "Helping a finance org use AI",
      x: "As the designated <strong>AI Maven for Finance</strong>, I co-led agent-building training and helped colleagues build their own agents. Around 150 people trained or supported (my estimate).",
      type: "Training · agent building · platform feedback and testing." },
    { ch: "Built", bg: "Tr[AI]lblazer", face: "image", stat: "of the Year 2026", tag: ["doc", "Documented"],
      k: "Recognition", t: "Tr[AI]lblazer of the Year",
      x: "Cvent India Companywide 2026, awarded 8 February 2026. Also: Problem Solver recognition, 2025." },
    { ch: "Contact", bg: "Say hi", face: "contact",
      k: "Get in touch", t: "Got a process that eats hours every week?",
      x: "Repetitive work, reporting, exception handling, process bottlenecks. Tell me about one and we'll start with a short discovery conversation.",
      cta: true }
  ];
  var WRITERS = ["Claude", "ChatGPT", "Gemini"];
  var N = STEPS.length;
  function strip(h) { var d = document.createElement("div"); d.innerHTML = h; return d.textContent; }

  // the text version
  $("#recordList").innerHTML = STEPS.map(function (s) {
    return "<li><b>" + esc(strip(s.t)) + "</b>" + (s.x ? strip(s.x) : "") + (s.list ? " " + s.list.join(". ") + "." : "") + (s.stat ? " (" + esc(s.stat) + (s.tag ? ", " + s.tag[1] : "") + ")" : "") + "</li>";
  }).join("");

  if (!reduce) (function cube() {
    $("#hudAll").textContent = pad(N);
    var show = $("#show"), cube = $("#cube"), faces = $$(".face", cube), panel = $("#panel"), writers = $$("#writers span");
    show.style.height = (N * 70 + 60) + "vh";

    // chapter jump links
    var chapters = [];
    STEPS.forEach(function (s, i) { if (!chapters.some(function (c) { return c.ch === s.ch; })) chapters.push({ ch: s.ch, i: i }); });
    $("#steps").innerHTML = chapters.map(function (c) { return '<a href="#" data-i="' + c.i + '">' + c.ch + "</a>"; }).join("");
    var stepLinks = $$("#steps a");
    stepLinks.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var i = +a.getAttribute("data-i"), range = show.offsetHeight - window.innerHeight;
        var top = show.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + range * (i / (N - 1)) + 2, behavior: "smooth" });
      });
    });

    function faceHTML(i) {
      var s = STEPS[i], top = '<div class="f__top"><span>' + (s.face === "typed" ? "✎ written by <b>" + WRITERS[i % 3] + "</b>" : esc(s.k)) + "</span><span>" + pad(i + 1) + " / " + pad(N) + "</span></div>";
      if (s.face === "photo") return top + '<img src="../assets/racheet-polo.webp" alt=""><div class="f__name">RACHEET<br>DHAMEJA<i class="sq"></i></div>';
      if (s.face === "pixel") return top + '<div class="f__mid"><div class="f__pix">Repetition<br>problem.</div><div class="f__icons"><span>✓</span><span>%</span><span>⇄</span><span>?</span><span>!</span></div></div><div class="f__bot"><span class="f__stat">5 time sinks</span></div>';
      if (s.face === "image") return '<img src="../assets/award-stage.jpg" alt="">' + top.replace('class="f__top"', 'class="f__top" style="position:absolute;top:clamp(16px,2vw,26px);left:clamp(16px,2vw,26px);right:clamp(16px,2vw,26px)"') +
        '<div class="f__over"><div class="f__big">Tr[AI]lblazer<br>of the year</div><div class="f__bot"><span class="f__stat">2026</span><span class="tag tag--doc">Documented</span></div></div>';
      if (s.face === "contact") return top + '<div class="f__mid"><div class="f__big">Say hi<i class="sq"></i></div><div class="f__mail">' + MAIL + '</div></div><div class="f__bot"><span class="f__stat">RD</span><span class="tag tag--doc">Open to projects</span></div>';
      return top + '<div class="f__mid"><div class="f__big">' + esc(s.bg) + '</div><p class="f__type"></p></div><div class="f__bot"><span class="f__stat">' + esc(s.stat) + '</span><span class="tag tag--' + s.tag[0] + '">' + esc(s.tag[1]) + "</span></div>";
    }
    function fill(i) {
      if (i < 0 || i >= N) return;
      var f = faces[i % 4];
      if (f.getAttribute("data-i") === String(i)) return;
      f.setAttribute("data-i", i);
      f.className = "face face--" + STEPS[i].face;
      f.innerHTML = faceHTML(i);
    }
    var typer = null;
    function type(i) {
      clearInterval(typer);
      var s = STEPS[i], f = faces[i % 4], p = $(".f__type", f);
      if (!p || f.classList.contains("is-typed")) return;
      var k = 0; p.textContent = "";
      typer = setInterval(function () { k += 2; p.textContent = s.type.slice(0, k); if (k >= s.type.length) { clearInterval(typer); f.classList.add("is-typed"); } }, 24);
    }
    function panelHTML(i) {
      var s = STEPS[i], h = '<p class="p__k"><b>' + pad(i + 1) + "</b>" + esc(s.k) + (s.tag ? ' <span class="tag tag--' + s.tag[0] + '">' + esc(s.tag[1]) + "</span>" : "") + "</p>";
      h += '<h3 class="p__t">' + s.t + "</h3>";
      if (s.x) h += '<p class="p__x">' + s.x + "</p>";
      if (s.list) h += '<ul class="p__list">' + s.list.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>";
      if (s.cta) h += '<div class="p__btns"><a class="btn" href="mailto:' + MAIL + '?subject=A%20process%20worth%20automating">Email me ↗</a><a class="btn" href="' + IN + '" target="_blank" rel="noopener">LinkedIn ↗</a><a class="btn" href="../detailed/">Full portfolio →</a></div>';
      return h;
    }
    var cur = -1;
    function setStep(i) {
      if (i === cur) return;
      cur = i;
      fill(i - 1); fill(i); fill(i + 1);
      type(i);
      panel.innerHTML = panelHTML(i);
      panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap");
      var typed = STEPS[i].face === "typed";
      $("#writers").classList.toggle("is-off", !typed);
      writers.forEach(function (w, k) { w.classList.toggle("is-on", typed && k === i % 3); });
      var ch = STEPS[i].ch;
      stepLinks.forEach(function (a) { a.classList.toggle("is-on", a.textContent === ch); });
      $("#hudNo").textContent = pad(i + 1); $("#hudName").textContent = STEPS[i].bg;
    }

    function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function paint() {
      var vh = window.innerHeight, range = show.offsetHeight - vh;
      var p = range > 0 ? clamp(-show.getBoundingClientRect().top / range, 0, 1) : 0;
      var pos = p * (N - 1), base = Math.floor(pos), frac = pos - base;
      if (base >= N - 1) { base = N - 1; frac = 0; }
      var turn = ease(clamp((frac - 0.5) / 0.5, 0, 1));          // hold each face, then turn
      cube.style.transform = "rotateX(" + ((base + turn) * 90).toFixed(2) + "deg) rotateY(" + (-14 + Math.sin((base + turn) * 1.3) * 6).toFixed(2) + "deg)";
      setStep(turn > 0.5 ? base + 1 : base);
      $("#hudBar").style.width = (p * 100).toFixed(1) + "%";
    }
    window.addEventListener("scroll", function () { requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener("resize", paint);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(paint);
    paint();
  })();

  /* ================= 3 · builds strip ================= */
  (function strip() {
    var track = $("#track");
    if (!track || !window.RDTiles) return;
    window.RDTiles.build().then(function (tiles) {
      track.innerHTML = tiles.filter(function (t) { return t.id !== "hello"; }).map(function (t) {
        return '<figure><img src="' + t.canvas.toDataURL("image/jpeg", 0.9) + '" alt="' + esc(t.title) + '" width="640" height="640" draggable="false"><figcaption class="micro">' + esc(t.title) + "</figcaption></figure>";
      }).join("");
      update();
    });
    var prev = $(".arrow-btn.prev"), next = $(".arrow-btn.next");
    function update() {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    }
    track.addEventListener("scroll", update, { passive: true });
    $$(".arrow-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var fig = $("figure", track), w = fig ? fig.offsetWidth + 10 : 300;
        track.scrollBy({ left: +b.getAttribute("data-dir") * w * 2, behavior: "smooth" });
      });
    });
    // drag to scroll with the mouse
    var down = false, sx = 0, sl = 0;
    track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add("dragging"); });
    addEventListener("pointermove", function (e) { if (down) track.scrollLeft = sl - (e.clientX - sx); });
    addEventListener("pointerup", function () {
      if (!down) return; down = false; track.classList.remove("dragging");
      // let snap settle on the nearest card
      var fig = $("figure", track), w = fig ? fig.offsetWidth + 10 : 300;
      track.scrollTo({ left: Math.round(track.scrollLeft / w) * w, behavior: "smooth" });
    });
  })();

  /* ================= 4 · photo behind "Say hello" drifts with the mouse ================= */
  (function drift() {
    var box = $("#contact"), ph = $("#contact .photo");
    if (!box || !ph || reduce) return;
    var tx = 0, ty = 0, x = 0, y = 0, running = false;
    box.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width / 2) * 0.55;
      ty = (e.clientY - r.top - r.height / 2) * 0.55;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    box.addEventListener("pointerleave", function () { tx = 0; ty = 0; });
    function loop() {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      ph.style.setProperty("--px", x.toFixed(1) + "px");
      ph.style.setProperty("--py", y.toFixed(1) + "px");
      ph.style.setProperty("--pr", (x * 0.03).toFixed(2) + "deg");
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) requestAnimationFrame(loop); else running = false;
    }
  })();
})();
