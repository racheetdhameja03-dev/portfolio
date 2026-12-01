/* Cover page: little bots write Racheet's record in handwriting around two doors. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* What gets written. Only facts from the approved brief. *word* = red ink. u: underline. */
  var LINES = [
    { t: "Tr[AI]lblazer of the Year *2026* ★", u: "red" },
    { t: "Checks bot went *LIVE* · 27 May 2026", u: "ink" },
    { t: "QA coverage 5% → *100%* (reported)" },
    { t: "Daily checks: 15–20 min → *<1 min*" },
    { t: "~150 people trained on AI ✿" },
    { t: "Searching for problems to automate!", u: "red" },
    { t: "AI Maven · Finance & Contracts" },
    { t: "Ex-Cvent · Contracts Mgmt, Finance" },
    { t: "MBA @ NMIMS Bengaluru", u: "ink" },
    { t: "BBA · CGPA *8.89* / 10" },
    { t: "1,100+ bank guarantees @ NHPC" },
    { t: "Problem Solver recognition 2025" },
    { t: "Class Representative ☺" },
    { t: "Knowledge agent on Glean" },
    { t: "Smart routing + morning worklists" },
    { t: "Review workflow rolled out · Oct 2025" },
    { t: "Finance first. AI as the tool.", u: "ink" },
    { t: "AI-assisted builder ✎" },
    { t: "Order-to-cash · QA · exceptions" },
    { t: "Bengaluru ☀" },
    { t: "Salesforce · Oracle EBS · Ironclad" },
    { t: "Power BI dashboards ×2 (MBA)" },
    { t: "Job Hunt OS · prototype ✎" },
    { t: "Multi-room event platform" },
    { t: "Financial modelling & valuation" },
    { t: "Debating · Head of Equity" },
    { t: "Excel task: 10–12 min → *30–45 sec*" },
    { t: "4 checks a day, every record", u: "ink" },
    { t: "Concept → requirements → *LIVE*" },
    { t: "coffee lover ☕" },
    { t: "types at *90 WPM*" }
  ];

  /* little sketches the bots draw in the gaps (viewBox 0 0 60 40) */
  var DOODLES = [
    { d: "M30 3 L36 15 L50 17 L40 26 L42 39 L30 32 L18 39 L20 26 L10 17 L24 15 Z", red: true },
    { d: "M6 36 H56 M12 36 V26 M24 36 V16 M36 36 V22 M48 36 V6 M44 10 L48 5 L52 10", red: false },
    { d: "M8 8 h12 v12 h-12z M11 14 l3 3 l6 -8 M26 14 H54 M8 26 h12 v12 h-12z M11 32 l3 3 l6 -8 M26 32 H50", red: false },
    { d: "M30 6 a12 12 0 0 1 7 22 v5 h-14 v-5 a12 12 0 0 1 7 -22 M25 37 h10 M30 0 v-2 M14 8 l-3 -3 M46 8 l3 -3", red: false },
    { d: "M4 28 C 16 2, 34 46, 50 14 M42 12 L51 13 L50 22", red: true },
    { d: "M30 10 a10 10 0 1 1 -0.1 0 M30 2 v6 M30 32 v6 M12 20 h6 M42 20 h6 M17 8 l4 4 M39 28 l4 4 M43 8 l-4 4 M21 28 l-4 4", red: false },
    { d: "M10 22 C 10 8, 28 8, 30 18 C 32 8, 50 8, 50 22 C 50 32, 30 40, 30 40 C 30 40, 10 32, 10 22 Z", red: true }
  ];

  /* The writers. Android robot: Google, CC BY 3.0. The other two are original drawings. */
  var PEN = '<path d="M41 40 L52 54" stroke="#15141A" stroke-width="3.2" stroke-linecap="round"/><path d="M50.5 51.5 L53 56 L48.5 54z" fill="#15141A"/>';
  var WRITERS = [
    { tag: "android", svg: '<svg viewBox="0 0 46 58"><g fill="#3DDC84"><path d="M8 21a15 15 0 0 1 30 0z"/><rect x="8" y="23" width="30" height="21" rx="4"/><rect x="1" y="23" width="5.5" height="16" rx="2.75"/><rect x="39.5" y="23" width="5.5" height="16" rx="2.75"/><rect x="14" y="40" width="6" height="12" rx="3"/><rect x="26" y="40" width="6" height="12" rx="3"/></g><path d="M13 8l3 5M33 8l-3 5" stroke="#3DDC84" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="15" r="1.8" fill="#fff"/><circle cx="29" cy="15" r="1.8" fill="#fff"/>' + PEN + '</svg>' },
    { tag: "gemini-ish", svg: '<svg viewBox="0 0 46 58"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4F7DF7"/><stop offset="1" stop-color="#B07CF6"/></linearGradient></defs><path d="M23 2 C25 18 30 23 44 25 C30 27 25 32 23 48 C21 32 16 27 2 25 C16 23 21 18 23 2z" fill="url(#gg)"/><circle cx="19" cy="24" r="2.2" fill="#fff"/><circle cx="27" cy="24" r="2.2" fill="#fff"/><path d="M19.5 30q3.5 3 7 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M18 46v8M28 46v8" stroke="#15141A" stroke-width="2.6" stroke-linecap="round"/>' + PEN + '</svg>' },
    { tag: "gpt-ish", svg: '<svg viewBox="0 0 46 58"><circle cx="23" cy="24" r="20" fill="#15141A"/><path d="M15 31c-4-6 1-14 8-13s10 9 5 13-11 0-9-5 8-5 9-1" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="17" cy="15" r="1.9" fill="#fff"/><circle cx="29" cy="15" r="1.9" fill="#fff"/><path d="M17 43v11M29 43v11" stroke="#15141A" stroke-width="2.6" stroke-linecap="round"/>' + PEN + '</svg>' },
    { tag: "claude-ish", svg: '<svg viewBox="0 0 46 58"><g stroke="#D97757" stroke-width="3.2" stroke-linecap="round"><path d="M23 2v8M23 38v8M3 24h8M35 24h8M9 10l5 5M32 33l5 5M37 10l-5 5M14 33l-5 5"/></g><circle cx="23" cy="24" r="12" fill="#D97757"/><circle cx="19" cy="22" r="2" fill="#fff"/><circle cx="27" cy="22" r="2" fill="#fff"/><path d="M19.5 28q3.5 3 7 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M18 45v9M28 45v9" stroke="#15141A" stroke-width="2.6" stroke-linecap="round"/>' + PEN + '</svg>' },
    { tag: "reddit-ish", svg: '<svg viewBox="0 0 46 58"><path d="M23 12 L27 3" stroke="#15141A" stroke-width="2" stroke-linecap="round"/><circle cx="29" cy="3" r="3" fill="#FF4500"/><ellipse cx="23" cy="26" rx="19" ry="14" fill="#FF4500"/><circle cx="6" cy="17" r="4" fill="#FF4500"/><circle cx="40" cy="17" r="4" fill="#FF4500"/><ellipse cx="17" cy="24" rx="3" ry="3.4" fill="#fff"/><ellipse cx="29" cy="24" rx="3" ry="3.4" fill="#fff"/><path d="M17 31q6 4 12 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M17 40v14M29 40v14" stroke="#15141A" stroke-width="2.6" stroke-linecap="round"/>' + PEN + '</svg>' }
  ];
  var TIP = { x: 53, y: 56 };   // pen tip inside the 46x58 writer box (scaled below)

  var page = $("#page"), canvas = $("#canvas"), writersEl = $("#writers");
  var measureCtx = document.createElement("canvas").getContext("2d");
  var placed = [], bots = [], running = false, lastW = 0;

  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function plain(t) { return t.replace(/\*/g, ""); }
  function html(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*([^*]+)\*/g, "<em>$1</em>"); }
  function rel(el) { var p = page.getBoundingClientRect(), r = el.getBoundingClientRect(); return { l: r.left - p.left, t: r.top - p.top, r: r.right - p.left, b: r.bottom - p.top }; }

  function layout() {
    canvas.innerHTML = ""; placed = [];
    var W = page.clientWidth, H = page.clientHeight;
    var row = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--row")) || 44;
    var fs = row >= 40 ? Math.min(24, Math.max(18, W / 64)) : 16;
    measureCtx.font = "700 " + fs + "px Gaegu";
    var head = rel($(".top")), foot = rel($(".foot"));
    var pad = 14, xMin = Math.max(16, parseFloat(getComputedStyle(page).paddingLeft) || 0) + 62, xMax = W - 18;
    var doorsR = rel($(".doors__row"));
    var blocks = [doorsR, rel($(".ask"))].map(function (b) { return { l: b.l - 22, r: b.r + 22, t: b.t - 16, b: b.b + 18 }; });
    var R = rnd(W * 7 + 13);
    // handwritten notes pointing at each door (written first, in red)
    var notes = [];
    (function () {
      var mid = doorsR.t + (doorsR.b - doorsR.t) * 0.42;
      var k = Math.round((mid + 6 - 14) / row), base = 14 + k * row - 1 - 5;
      var tl = "in a hurry? →", tr = "← nerd mode";
      var wl = measureCtx.measureText(tl).width + 6, wr = measureCtx.measureText(tr).width + 6;
      var xl = doorsR.l - 30 - wl, xr = doorsR.r + 30;
      if (xl >= xMin) notes.push({ line: { t: tl }, x: xl, y: base, w: wl, fs: fs, rot: -4, note: true });
      if (xr + wr <= xMax) notes.push({ line: { t: tr }, x: xr, y: base + row, w: wr, fs: fs, rot: 3, note: true });
      notes.forEach(function (n) { blocks.push({ l: n.x - 20, r: n.x + n.w + 20, t: n.y - fs - 6, b: n.y + 10 }); });
    })();
    // free intervals on every ruled line between header and footer
    var rows = [];
    for (var k = 1; ; k++) {
      var base = 14 + k * row - 1 - 5;            // text baseline sits just above the ruled line
      var top = base - fs * 0.95, bot = base + fs * 0.3;
      if (bot > foot.t - 4) break;
      if (top < head.b + 2) continue;
      var segs = [[xMin, xMax]];
      blocks.forEach(function (b) {
        if (bot < b.t || top > b.b) return;
        var next = [];
        segs.forEach(function (s) {
          if (b.r <= s[0] || b.l >= s[1]) { next.push(s); return; }
          if (b.l > s[0]) next.push([s[0], b.l]);
          if (b.r < s[1]) next.push([b.r, s[1]]);
        });
        segs = next;
      });
      rows.push({ y: base, segs: segs });
    }
    function freeAt(r, x0, x1) { return rows[r] && rows[r].segs.some(function (s) { return s[0] <= x0 && s[1] >= x1; }); }
    function take(r, x0, x1) {
      var out = [];
      rows[r].segs.forEach(function (s) {
        if (s[1] <= x0 || s[0] >= x1) { out.push(s); return; }
        if (x0 - 30 - s[0] > 60) out.push([s[0], x0 - 30]);
        if (s[1] - (x1 + 30) > 60) out.push([x1 + 30, s[1]]);
      });
      rows[r].segs = out;
    }
    function wrap(text, maxW) {
      var words = text.split(" "), lines = [], cur = "";
      words.forEach(function (w) {
        var t = cur ? cur + " " + w : w;
        if (cur && measureCtx.measureText(plain(t)).width > maxW) { lines.push(cur); cur = w; } else cur = t;
      });
      if (cur) lines.push(cur);
      return lines;
    }
    // try spots in a shuffled order so the page fills unevenly, like real writing
    function spots() {
      var list = [];
      rows.forEach(function (rw, r) { rw.segs.forEach(function (s) { list.push({ r: r, a: s[0], b: s[1] }); }); });
      for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
      return list;
    }
    LINES.forEach(function (line, n) {
      var full = measureCtx.measureText(plain(line.t)).width + 6;
      var tries = [[line.t]];
      [230, 170].forEach(function (mw) { if (full > mw) tries.push(wrap(line.t, mw)); });
      for (var t = 0; t < tries.length; t++) {
        var parts = tries[t];
        var ws = parts.map(function (p) { return measureCtx.measureText(plain(p)).width + 6; });
        var mw = Math.max.apply(null, ws);
        var list = spots();
        for (var s = 0; s < list.length; s++) {
          var sp = list[s];
          if (sp.b - sp.a < mw + pad) continue;
          var x = sp.a + R() * (sp.b - sp.a - mw);
          var ok = true;
          for (var q = 1; q < parts.length; q++) if (!freeAt(sp.r + q, x, x + mw)) { ok = false; break; }
          if (!ok) continue;
          var rot = (R() - 0.5) * (parts.length > 1 ? 2.4 : 5);
          parts.forEach(function (p, q) {
            take(sp.r + q, x, x + ws[q]);
            placed.push({ line: { t: p, u: q === parts.length - 1 ? line.u : null }, x: x, y: rows[sp.r + q].y, w: ws[q], fs: fs, rot: rot, n: n });
          });
          return;
        }
      }
    });
    // doodles fill some of the remaining gaps
    var dw = Math.round(fs * 2.4), dh = Math.round(dw * 0.66);
    DOODLES.forEach(function (dd) {
      var list = spots();
      for (var s = 0; s < list.length; s++) {
        var sp = list[s];
        if (sp.b - sp.a < dw + pad) continue;
        var x = sp.a + R() * (sp.b - sp.a - dw);
        take(sp.r, x, x + dw);
        placed.push({ doodle: dd, line: { t: "" }, x: x, y: rows[sp.r].y, w: dw, h: dh, fs: fs, rot: (R() - 0.5) * 16 });
        return;
      }
    });
    placed = notes.concat(placed);
    placed.forEach(function (p) {
      var el = document.createElement("span");
      el.className = "ink" + (p.note ? " ink--note" : "");
      if (p.doodle) {
        el.style.cssText = "left:" + p.x.toFixed(1) + "px;top:" + (p.y - p.h + 4).toFixed(1) + "px;width:" + p.w + "px;height:" + p.h + "px;transform:rotate(" + p.rot.toFixed(1) + "deg)";
        el.innerHTML = '<svg class="doodle' + (p.doodle.red ? " doodle--red" : "") + '" viewBox="0 0 60 40" width="' + p.w + '" height="' + p.h + '"><path d="' + p.doodle.d + '"/></svg>';
        canvas.appendChild(el); p.el = el; p.line = { t: "doodle" };
        return;
      }
      el.style.cssText = "left:" + p.x.toFixed(1) + "px;top:" + (p.y - p.fs * 0.82).toFixed(1) + "px;--fs:" + p.fs.toFixed(1) + "px;transform:rotate(" + p.rot.toFixed(2) + "deg)";
      el.innerHTML = html(p.line.t);
      if (p.line.u) el.insertAdjacentHTML("beforeend", '<svg class="ink__u ink__u--' + p.line.u + '" viewBox="0 0 200 10" preserveAspectRatio="none"><path d="M2 6 Q 25 1 50 6 T 100 6 T 150 6 T 198 5"/></svg>');
      canvas.appendChild(el); p.el = el;
    });
    lastW = W;
  }

  function makeBots() {
    var scale = window.innerWidth < 760 ? 0.74 : 1;
    WRITERS.forEach(function (w, i) {
      var d = document.createElement("div");
      d.className = "writer";
      d.innerHTML = w.svg + '<span class="writer__tag">' + w.tag + "</span>";
      writersEl.appendChild(d);
      bots.push({ el: d, x: 0, y: 0, scale: scale, i: i });
    });
  }
  function place(b, x, y) { b.x = x; b.y = y; b.el.style.transform = "translate(" + (x - TIP.x * b.scale).toFixed(1) + "px," + (y - TIP.y * b.scale).toFixed(1) + "px)"; }
  function parkBots() {
    var row = rel($(".doors__row")), ask = rel($(".ask"));
    // resting spots: peeking over the door frames and from the gap between the doors
    var signs = document.querySelectorAll(".door__sign"), s1 = rel(signs[0]), s2 = rel(signs[1]);
    var mid = (row.l + row.r) / 2;
    var spots = [[s1.l - 70, s1.t + 30], [s2.r + 52, s2.t + 4], [mid + 26, row.b - 6], [mid + 26, row.t + 70], [mid + 26, (row.t + row.b) / 2 + 30]];
    bots.forEach(function (b, i) {
      b.el.classList.add("is-idle");
      if (reduce) { place(b, spots[i][0], spots[i][1]); return; }
      moveTo(b, spots[i][0], spots[i][1], 700);
    });
  }
  function moveTo(b, x, y, ms) {
    return new Promise(function (res) {
      var from = b.el.style.transform || "translate(0,0)";
      place(b, x, y);
      var anim = b.el.animate([{ transform: from }, { transform: b.el.style.transform }], { duration: ms, easing: "cubic-bezier(.4,0,.2,1)" });
      anim.onfinish = res;
    });
  }
  function write(b, p) {
    var rad = p.rot * Math.PI / 180;
    var sx = p.x, sy = p.y, ex = p.x + Math.cos(rad) * p.w, ey = p.y + Math.sin(rad) * p.w;
    var dur = Math.max(900, Math.min(2600, plain(p.line.t).length * 62));
    return moveTo(b, sx, sy, 420).then(function () {
      return new Promise(function (res) {
        p.el.animate([{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% 0% -20% 0)" }], { duration: dur, easing: "linear", fill: "forwards" });
        var from = b.el.style.transform;
        place(b, ex, ey);
        var wob = [];
        for (var s = 0; s <= 10; s++) {
          var f = s / 10, x = sx + (ex - sx) * f, y = sy + (ey - sy) * f + (s % 2 ? -4 : 2);
          wob.push({ transform: "translate(" + (x - TIP.x * b.scale).toFixed(1) + "px," + (y - TIP.y * b.scale).toFixed(1) + "px)" });
        }
        wob[0] = { transform: from };
        var a = b.el.animate(wob, { duration: dur, easing: "linear" });
        a.onfinish = function () { p.el.classList.add("is-done"); res(); };
      });
    });
  }

  function showAll() { placed.forEach(function (p) { p.el.classList.add("is-done"); }); }

  function run() {
    var queue = placed.slice();
    running = true;
    var pending = bots.length;
    bots.forEach(function (b, i) {
      // start each writer at the edge of the page, staggered
      place(b, i === 1 ? page.clientWidth + 40 : -40, 120 + i * 140);
      setTimeout(function step() {
        var p = queue.shift();
        if (!p) { if (--pending === 0) { running = false; store("rd-cover-written", "1"); parkBots(); } return; }
        write(b, p).then(function () { setTimeout(step, 120); });
      }, 300 + i * 450);
    });
  }

  function start() {
    layout(); makeBots();
    if (reduce || store("rd-cover-written")) { showAll(); parkBots(); }
    else run();
  }
  (document.fonts && document.fonts.load ? document.fonts.load("700 24px Gaegu") : Promise.resolve()).then(start, start);

  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (running || Math.abs(page.clientWidth - lastW) < 2) return;
      layout(); showAll(); parkBots();
    }, 200);
  });

  /* ---------- the doors ---------- */
  var watchBot = $(".bot--watch"), nerdBot = $(".bot--nerd"), busy = false;

  // the bots' eyes follow your cursor; come close and they look up and smile
  if (!reduce) window.addEventListener("mousemove", function (e) {
    if (busy) return;
    [watchBot, nerdBot].forEach(function (b) {
      var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1;
      b.style.setProperty("--ex", (dx / d * Math.min(5, d / 40)).toFixed(2) + "px");
      b.style.setProperty("--ey", (dy / d * Math.min(4, d / 50)).toFixed(2) + "px");
      b.classList.toggle("is-attn", d < 300);
    });
  }, { passive: true });

  function hijack(e) { return !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0); }
  function walkThrough(door, bot, bookAside) {
    busy = true;
    var href = door.href, box = door.closest(".doorbox");
    bot.style.setProperty("--ex", "0px"); bot.style.setProperty("--ey", "1px");
    bot.classList.add("is-look");                                   // looks at you (and puts the book aside)
    var lookMs = bookAside ? 650 : 450;
    setTimeout(function () { bot.classList.add("is-jump"); }, lookMs);              // hops to the door
    setTimeout(function () { door.classList.add("is-open"); var n = $(".note", box); if (n) n.style.opacity = "0"; }, lookMs + 380); // door swings open
    setTimeout(function () {                                         // zoom through the doorway
      var p = page.getBoundingClientRect(), r = $(".door__inside", door).getBoundingClientRect();
      page.style.transformOrigin = (r.left - p.left + r.width / 2) + "px " + (r.top - p.top + r.height / 2) + "px";
      page.classList.add("is-through"); $("#through").classList.add("is-on");
    }, lookMs + 950);
    setTimeout(function () { location.href = href; }, lookMs + 1950);
  }
  $("#doorShort").addEventListener("click", function (e) {
    if (reduce || busy || !hijack(e)) return;
    e.preventDefault(); walkThrough(this, watchBot, false);
  });
  $("#doorLong").addEventListener("click", function (e) {
    if (reduce || busy || !hijack(e)) return;
    e.preventDefault(); walkThrough(this, nerdBot, true);
  });
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    busy = false; page.classList.remove("is-through"); page.style.transformOrigin = "";
    document.querySelectorAll(".is-open, .is-on, .is-look, .is-jump").forEach(function (x) { x.classList.remove("is-open", "is-on", "is-look", "is-jump"); });
    document.querySelectorAll(".note").forEach(function (n) { n.style.opacity = ""; });
  });

  /* ---------- fun facts on the doors (a new pair every visit) ---------- */
  var FACTS = [
    "Head of Equity at the debating society: 15+ tournaments",
    "Mentored 30+ junior debaters",
    "Content co-head of the quiz society",
    "Class Rep for about 60 MBA classmates",
    "No CS degree. I learned to build by working with AI",
    "This whole site was built with Claude",
    "Reviewed 1,100+ bank guarantees as an intern",
    "BBA in Banking & Insurance, CGPA 8.89",
    "PR Cell + Intuito Digital Club at NMIMS",
    "Bengaluru-based, open to automation projects",
    "Named Tr[AI]lblazer of the Year 2026",
    "I love reading",
    "Cycling, and short trips to nearby places on my bike",
    "I can happily spend a while just watching the sky",
    "I used to donate food in Delhi in my free time",
    "I love exploring temples and historical places",
    "Driving is fun. So is trying new cuisines",
    "Coffee is the one thing I absolutely adore ☕",
    "I build random automations just for fun",
    "I love testing new AI pilots and features the moment I find them",
    "Typing speed: 90 WPM, and I'm working on more"
  ];
  var shown = [];
  function pickFact() {
    if (shown.length >= FACTS.length) shown = [];
    var i; do { i = Math.floor(Math.random() * FACTS.length); } while (shown.indexOf(i) >= 0);
    shown.push(i); return i;
  }
  document.querySelectorAll("[data-note]").forEach(function (n) {
    function fill() {
      var i = pickFact();
      n.innerHTML = "<b>Fun fact #" + (i + 1) + "</b>" + html(FACTS[i]);
      n.classList.remove("is-new"); void n.offsetWidth; n.classList.add("is-new");
    }
    fill();
    n.addEventListener("click", fill);
  });
})();
