/* Racheet Dhameja portfolio: intro, HUD, letter roll, diagrams, simulator. No dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  doc.classList.add("js");

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n, l) { n = String(n); while (n.length < (l || 2)) n = "0" + n; return n; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- letter roll ---------- */
  function rollify(el, text) {
    el.textContent = "";
    el.classList.add("roll");
    var sr = document.createElement("span"); sr.className = "sr"; sr.textContent = text; el.appendChild(sr);
    var vis = document.createElement("span"); vis.setAttribute("aria-hidden", "true");
    var i = 0;
    text.split(" ").forEach(function (word, wi) {
      if (wi > 0) { vis.appendChild(document.createTextNode(" ")); i++; }
      var w = document.createElement("span"); w.className = "wdr";
      Array.prototype.forEach.call(word, function (c) {
        var s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i++);
        var b = document.createElement("b"); b.setAttribute("data-c", c); b.textContent = c;
        s.appendChild(b); w.appendChild(s);
      });
      vis.appendChild(w);
    });
    el.appendChild(vis);
  }
  $$("[data-roll]").forEach(function (el) { rollify(el, el.textContent); });

  /* ---------- timecode ---------- */
  var t0 = performance.now();
  function timecode() {
    var t = (performance.now() - t0) / 1000;
    return pad(Math.floor(t / 3600)) + ":" + pad(Math.floor(t / 60) % 60) + ":" + pad(Math.floor(t) % 60) + ":" + pad(Math.floor((t % 1) * 24));
  }

  /* ---------- intro ---------- */
  var intro = $("#intro");
  function runIntro() {
    if (reduce || ss("rd-intro")) return;
    ss("rd-intro", "1");
    intro.hidden = false;
    document.body.classList.add("is-locked");
    var word = $("#inWord"), no = $("#inNo"), lbl = $("#inLbl"), dim = $("#inDim"), tc = $("#inTc");
    var seq = [["HELLO", "HELLO", 650], ["I'M", "IDENTITY", 360], ["RACHEET", "NAME", 420], ["DHAMEJA", "NAME", 520], ["I AUTOMATE", "SKILL", 480], ["THE BORING", "SCOPE", 460], ["PARTS.", "RESULT", 620]];
    var i = 0, timer = null, done = false, audio = null, soundOn = false;
    var soundBtn = $("#soundBtn"), skipBtn = $("#skipBtn");

    function blip(f) {
      if (!soundOn) return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = "square"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, audio.currentTime);
        g.gain.exponentialRampToValueAtTime(0.05, audio.currentTime + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12);
        o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.13);
      } catch (e) { /* audio is optional */ }
    }
    soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      rollify($(".roll", soundBtn), soundOn ? "Sound on" : "Sound off");
      blip(660);
    });

    function fit() {
      word.style.fontSize = "";
      var max = window.innerWidth * 0.82, w = word.offsetWidth;
      if (w > max) word.style.fontSize = (parseFloat(getComputedStyle(word).fontSize) * max / w) + "px";
      dim.textContent = word.offsetWidth + " × " + word.offsetHeight;
    }
    function show() {
      if (done) return;
      if (i >= seq.length) return finish();
      var s = seq[i];
      word.textContent = s[0]; no.textContent = pad(i + 1); lbl.textContent = s[1];
      fit(); blip(320 + i * 70);
      i++;
      timer = setTimeout(show, s[2]);
    }
    function tick() { if (done) return; tc.textContent = timecode(); requestAnimationFrame(tick); }
    function finish() {
      if (done) return; done = true; clearTimeout(timer);
      var blocks = $$(".stairs--intro i", intro);
      blocks.forEach(function (b, k) { b.style.transitionDelay = (k * 45) + "ms"; });
      intro.classList.add("is-out");
      requestAnimationFrame(function () { requestAnimationFrame(function () { intro.classList.add("is-gone"); }); });
      setTimeout(function () {
        intro.hidden = true; document.body.classList.remove("is-locked");
      }, 1150);
    }
    skipBtn.addEventListener("click", finish);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !done) finish(); });
    skipBtn.focus({ preventScroll: true });
    tick(); show();
  }
  runIntro();

  /* ---------- menu ---------- */
  var nav = $("#nav"), menuBtn = $("#menuBtn");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); } });

  /* ---------- HUD: timecode, section, scroll ---------- */
  var hudTc = $("#hudTc"), hudNo = $("#hudNo"), hudName = $("#hudName"), hudScr = $("#hudScr"), hudProg = $("#hudProg"), hudXY = $("#hudXY");
  var lastTc = 0;
  (function loop(now) {
    if (now - lastTc > 40) { hudTc.textContent = timecode(); lastTc = now; }
    requestAnimationFrame(loop);
  })(0);

  var sections = $$("[data-hud]");
  $(".hud__sec").innerHTML = '<span id="hudNo">01</span> / ' + pad(sections.length) + ' — <span id="hudName">HELLO</span>';
  hudNo = $("#hudNo"); hudName = $("#hudName");
  var navLinks = {};
  $$("a[href^='#']", nav).forEach(function (a) { navLinks[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = sections.indexOf(en.target);
        hudNo.textContent = pad(idx + 1); hudName.textContent = en.target.getAttribute("data-hud");
        $$(".is-active", nav).forEach(function (x) { x.classList.remove("is-active"); });
        var a = navLinks[en.target.id]; if (a) a.classList.add("is-active");
      });
    }, { rootMargin: "-50% 0px -49% 0px" });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ---------- scroll-driven effects ---------- */
  var stairs = $$(".stairs--top");
  stairs.forEach(function (st) { $$("i", st).forEach(function (b, k) { b.style.setProperty("--h", 100 - k * 10); }); });
  var mani = $(".mani"), maniText = $(".mani__text"), maniBig = $(".mani__big"), words = [];
  if (maniText) {
    var parts = maniText.textContent.split(/(\s+)/);
    maniText.textContent = "";
    parts.forEach(function (p) {
      if (/^\s+$/.test(p) || !p) { maniText.appendChild(document.createTextNode(p)); return; }
      var s = document.createElement("span"); s.className = "wd"; s.textContent = p; maniText.appendChild(s); words.push(s);
    });
    if (reduce) words.forEach(function (w) { w.classList.add("is-lit"); });
  }
  var topBar = $("#top");
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var vh = window.innerHeight, max = document.documentElement.scrollHeight - vh;
      var pct = max > 0 ? window.scrollY / max : 0;
      hudScr.textContent = (pct * 100).toFixed(1).padStart(4, "0");
      hudProg.style.width = (pct * 100) + "%";
      if (mani && topBar) {
        var mrr = mani.getBoundingClientRect();
        topBar.classList.toggle("on-light", mrr.top <= 50 && mrr.bottom >= 50 && !nav.classList.contains("is-open"));
      }
      if (reduce) return;
      stairs.forEach(function (st) {
        var top = st.parentNode.getBoundingClientRect().top;
        var prog = clamp((vh - top) / (vh * 0.85), 0, 1);
        st.style.setProperty("--p", (1 - prog).toFixed(3));
      });
      if (maniText) {
        var r = maniText.getBoundingClientRect();
        var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
        var lit = Math.round(p * words.length);
        words.forEach(function (w, k) { w.classList.toggle("is-lit", k < lit); });
      }
      if (maniBig) {
        var mr = mani.getBoundingClientRect();
        var mp = clamp((vh - mr.top) / (mr.height + vh), 0, 1);
        maniBig.style.transform = "translateX(" + (-mp * 40) + "%)";
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- cursor + coordinates ---------- */
  var cur = $("#cur"), curLbl = $("#curLbl");
  var mx = 0, my = 0, cx = 0, cy = 0;
  window.addEventListener("mousemove", function (e) {
    mx = e.clientX; my = e.clientY;
    hudXY.textContent = "X " + pad(Math.round(mx), 4) + " Y " + pad(Math.round(my), 4);
    if (finePointer) cur.classList.add("is-on");
  }, { passive: true });
  if (finePointer) {
    document.addEventListener("mouseleave", function () { cur.classList.remove("is-on"); });
    (function follow() {
      cx += (mx - cx) * (reduce ? 1 : 0.22); cy += (my - cy) * (reduce ? 1 : 0.22);
      cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
      requestAnimationFrame(follow);
    })();
    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest("a, button, summary, .svc__row, .hero__fig, label");
      var txt = "";
      if (t) {
        if (t.matches("summary")) txt = "Expand";
        else if (t.matches(".hero__fig")) txt = "Reveal";
        else if (t.matches("a[target]")) txt = "Open ↗";
        else if (t.matches("a")) txt = "Go";
        else if (t.matches("button")) txt = "Click";
        else if (t.matches("label")) txt = "Select";
        else txt = "View";
      }
      curLbl.textContent = txt;
    });
  }

  /* ---------- hero: spotlight reveal + tag selection ---------- */
  /* The first-scroll moment: the hero stays pinned while the silhouette zooms toward the face,
     the real photo floods in, the name lifts away and stepped blocks rise into the next section. */
  var hero = $(".hero"), heroFig = $("#heroFig"), heroPhoto = $("#heroPhoto"), heroPin = $("#heroPin");
  var heroCopy = $(".hero__copy"), heroFoot = $(".hero__foot"), heroBg = $("#heroBg"), heroScroll = $("#heroScroll"), heroFigTag = $("#heroFigTag");
  var riseBlocks = $$("#heroRise i"), tags = $$(".hero__tags li"), heroP = 0, spot = null, pulse = false;
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function setTag(i) { tags.forEach(function (t, k) { t.classList.toggle("is-sel", k === i); }); }
  var base = null;
  function measureBase() {
    if (!heroFig) return;
    var t = heroFig.style.transform; heroFig.style.transform = "none";
    var r = heroFig.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    base = { faceX: r.left - hr.left + r.width * 0.5, faceY: r.top - hr.top + r.height * 0.16, w: r.width };
    heroFig.style.transform = t;
  }
  function paintHero() {
    if (!hero || !heroFig) return;
    if (!base) measureBase();
    var vw = hero.clientWidth, vh = hero.clientHeight;
    var range = heroPin.offsetHeight - vh;
    var p = range > 0 ? clamp(-heroPin.getBoundingClientRect().top / range, 0, 1) : 0;
    heroP = p;
    var z = ease(clamp(p / 0.7, 0, 1));
    var dx = (vw * 0.5 - base.faceX) * z, dy = (vh * 0.38 - base.faceY) * z;
    heroFig.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + (1 + 0.95 * z).toFixed(3) + ")";
    heroBg.style.transform = "translateY(" + (-p * 70).toFixed(1) + "px) scale(" + (1 + p * 0.12).toFixed(3) + ")";
    var lift = ease(clamp((p - 0.08) / 0.5, 0, 1));
    heroCopy.style.transform = "translateY(" + (-lift * 140).toFixed(1) + "px)";
    heroCopy.style.opacity = (1 - clamp((p - 0.3) / 0.3, 0, 1)).toFixed(3);
    heroFoot.style.opacity = (1 - clamp(p / 0.25, 0, 1)).toFixed(3);
    heroFoot.style.pointerEvents = p > 0.2 ? "none" : "";
    heroScroll.style.opacity = (1 - clamp(p * 6, 0, 1)).toFixed(3);
    if (heroFigTag) heroFigTag.style.opacity = (1 - clamp(p * 5, 0, 1)).toFixed(3);
    var rv = ease(clamp((p - 0.12) / 0.55, 0, 1));
    if (p > 0.02) {
      heroPhoto.classList.remove("is-ease");
      heroPhoto.style.clipPath = "circle(" + (rv * 85).toFixed(1) + "% at 50% 22%)";
    } else if (!spot && !pulse) {
      heroPhoto.style.clipPath = "circle(0% at 50% 18%)";
    } else if (spot) {
      heroPhoto.style.clipPath = spot;
    }
    if (p > 0.01) setTag(Math.min(2, Math.floor(p * 3.2)));
    var r = clamp((p - 0.74) / 0.26, 0, 1);
    riseBlocks.forEach(function (b, k) { b.style.height = clamp(r * 150 - k * 6, 0, 100).toFixed(1) + "%"; });
    if (heroPin.getBoundingClientRect().bottom > vh * 0.5) {
      hudName.textContent = p < 0.34 ? "HELLO" : p < 0.68 ? "IDENTITY" : "INTERESTS";
    }
  }
  if (hero && heroFig) {
    if (finePointer) {
      hero.addEventListener("mousemove", function (e) {
        if (heroP > 0.02) return;
        var fr = heroFig.getBoundingClientRect();
        heroPhoto.classList.add("is-ease");
        spot = "circle(" + Math.round(fr.width * 0.24) + "px at " + Math.round(e.clientX - fr.left) + "px " + Math.round(e.clientY - fr.top) + "px)";
        heroPhoto.style.clipPath = spot;
      });
      hero.addEventListener("mouseleave", function () { spot = null; if (heroP <= 0.02) heroPhoto.style.clipPath = "circle(0px at 50% 18%)"; });
    } else if (!reduce) {
      setInterval(function () {
        if (heroP > 0.02) return;
        pulse = !pulse; heroPhoto.classList.add("is-ease");
        heroPhoto.style.clipPath = pulse ? "circle(30% at 50% 22%)" : "circle(0% at 50% 22%)";
      }, 2600);
    }
    var ti = 0;
    if (!reduce) setInterval(function () { if (heroP > 0.01) return; ti = (ti + 1) % tags.length; setTag(ti); }, 2200);
    if (reduce) { heroPhoto.style.clipPath = "circle(30% at 50% 22%)"; }
    else {
      window.addEventListener("scroll", function () { requestAnimationFrame(paintHero); }, { passive: true });
      window.addEventListener("resize", function () { base = null; paintHero(); });
      paintHero();
    }
  }

  /* ---------- film ---------- */
  var film = $("#film"), scenes = $$("#filmStage .sc"), CH = 2.5, TOTAL = scenes.length * CH;
  var fT = 0, fPlaying = false, fCur = -1, fLast = 0, fOpener = null, fSound = false, fAudio = null;
  var fPlay = $("#filmPlay"), fFill = $("#filmFill"), fTc = $("#filmTc"), fBar = $("#filmBar"), fCount = $("#fCount");
  scenes.forEach(function (s, k) {
    var tk = document.createElement("span"); tk.style.left = (k / scenes.length * 100) + "%"; tk.title = s.getAttribute("data-name");
    $("#filmTicks").appendChild(tk);
  });
  function fBlip(f) {
    if (!fSound) return;
    try {
      fAudio = fAudio || new (window.AudioContext || window.webkitAudioContext)();
      var o = fAudio.createOscillator(), g = fAudio.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, fAudio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.08, fAudio.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, fAudio.currentTime + 0.35);
      o.connect(g).connect(fAudio.destination); o.start(); o.stop(fAudio.currentTime + 0.36);
    } catch (e) { /* optional */ }
  }
  function fScene(i) {
    i = clamp(i, 0, scenes.length - 1);
    if (i === fCur) return;
    // crossfade: the outgoing scene fades while the new one plays in
    scenes.forEach(function (s, k) { s.classList.toggle("out", k === fCur && fCur !== -1); s.classList.remove("on"); });
    void scenes[i].offsetWidth;
    scenes[i].classList.add("on"); fCur = i;
    $("#fChapNo").textContent = pad(i + 1); $("#fChapName").textContent = scenes[i].getAttribute("data-name");
    fBlip([262, 294, 330, 349, 392, 440, 494, 523][i] || 440);
  }
  function fmt(s) { return pad(Math.floor(s / 60)) + ":" + pad(Math.floor(s % 60)); }
  function fPaint() {
    var i = clamp(Math.floor(fT / CH), 0, scenes.length - 1);
    fScene(i);
    fFill.style.width = (fT / TOTAL * 100) + "%";
    fTc.textContent = fmt(fT) + " / " + fmt(TOTAL);
    fBar.setAttribute("aria-valuenow", Math.round(fT));
    if (scenes[i].classList.contains("sc--result")) {
      var lt = clamp((fT - i * CH - 0.3) / 1.4, 0, 1);
      fCount.textContent = Math.round(5 + 95 * ease(lt));
    }
  }
  function fLoop(now) {
    if (!fPlaying) return;
    // rAF timestamps can be slightly older than performance.now(): never let time run backwards,
    // and cap big gaps (a hidden tab) so the film doesn't jump chapters
    fT = Math.max(0, fT + clamp((now - fLast) / 1000, 0, 0.1)); fLast = Math.max(fLast, now);
    if (fT >= TOTAL) { fT = TOTAL - 0.001; fPaint(); fSetPlay(false); fPlay.textContent = "↺"; fPlay.setAttribute("aria-label", "Replay"); return; }
    fPaint(); requestAnimationFrame(fLoop);
  }
  function fSetPlay(on) {
    fPlaying = on;
    fPlay.textContent = on ? "❚❚" : "▶"; fPlay.setAttribute("aria-label", on ? "Pause" : "Play");
    if (on) { fLast = performance.now(); requestAnimationFrame(fLoop); }
  }
  function fSeek(t) { fT = clamp(t, 0, TOTAL - 0.001); fCur = -1; fPaint(); }
  function openFilm(e) {
    fOpener = e && e.currentTarget; film.hidden = false; document.body.classList.add("is-locked", "film-open");
    // decode the film's images first so no chapter flashes in half-loaded
    var imgs = $$("img", film).map(function (im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); });
    fSeek(0); fFill.style.width = "0%";
    Promise.all(imgs).then(function () { if (!film.hidden) { fCur = -1; fSeek(0); fSetPlay(true); } });
    $("#filmClose").focus();
  }
  function closeFilm() {
    fSetPlay(false); film.hidden = true; scenes.forEach(function (s) { s.classList.remove("on", "out"); }); fCur = -1;
    document.body.classList.remove("film-open");
    if (!nav.classList.contains("is-open")) document.body.classList.remove("is-locked");
    if (fOpener) fOpener.focus();
  }
  $$("[data-film]").forEach(function (b) { b.addEventListener("click", function (e) { setMenu(false); openFilm(e); }); });
  $("#filmClose").addEventListener("click", closeFilm);
  fPlay.addEventListener("click", function () { if (fT >= TOTAL - 0.01) fSeek(0); fSetPlay(!fPlaying); });
  fBar.addEventListener("click", function (e) { var r = fBar.getBoundingClientRect(); fSeek((e.clientX - r.left) / r.width * TOTAL); });
  fBar.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { fSeek((Math.floor(fT / CH) + 1) * CH); e.preventDefault(); }
    if (e.key === "ArrowLeft") { fSeek((Math.floor(fT / CH) - 1) * CH); e.preventDefault(); }
  });
  $("#filmSnd").addEventListener("click", function () {
    fSound = !fSound; this.setAttribute("aria-pressed", String(fSound));
    rollify($(".roll", this), fSound ? "Sound on" : "Sound off"); fBlip(523);
  });
  document.addEventListener("keydown", function (e) {
    if (film.hidden) return;
    if (e.key === "Escape") closeFilm();
    if (e.key === " " && document.activeElement !== fPlay) { e.preventDefault(); fPlay.click(); }
    if (e.key === "Tab") { // keep focus inside the player
      var f = $$("button, [tabindex='0']", film); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  /* ---------- copy email ---------- */
  var copyMail = $("#copyMail");
  if (copyMail) copyMail.addEventListener("click", function () {
    var v = copyMail.getAttribute("data-copy"), ok = $("#copyMailOk");
    function done() { ok.textContent = "Copied"; setTimeout(function () { ok.textContent = ""; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { ok.textContent = v; });
    else ok.textContent = v;
  });

  /* ---------- live dimension tags ---------- */
  if ("ResizeObserver" in window) {
    $$("[data-dim]").forEach(function (tag) {
      var sel = tag.getAttribute("data-dim");
      var target = sel === "self" ? (tag.closest("figure").querySelector(".fig__frame, img") || tag.closest("figure")) : $(sel);
      if (!target) return;
      new ResizeObserver(function () {
        var r = target.getBoundingClientRect();
        tag.textContent = Math.round(r.width) + " × " + Math.round(r.height);
      }).observe(target);
    });
  }

  /* ---------- flow diagrams (drawn from data-flow) ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  $$(".fig[data-flow]").forEach(function (fig, fi) {
    var svg = $(".fig__svg", fig);
    var W = 640, H = 480;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    for (var gx = 40; gx < W; gx += 40) el("line", { x1: gx, y1: 0, x2: gx, y2: H, "class": "g-line" }, svg);
    for (var gy = 40; gy < H; gy += 40) el("line", { x1: 0, y1: gy, x2: W, y2: gy, "class": "g-line" }, svg);
    // dashed construction ring with coordinate labels
    var rx = 470, ry = 250, rr = 120 + (fi % 3) * 14;
    el("circle", { cx: rx, cy: ry, r: rr, "class": "g-ring" }, svg);
    [20, 95, 160, 230, 300].forEach(function (deg) {
      var a = deg * Math.PI / 180, px = rx + rr * Math.cos(a), py = ry + rr * Math.sin(a);
      el("rect", { x: px - 3, y: py - 3, width: 6, height: 6, "class": "pt" }, svg);
      var t = el("text", { x: px + 8, y: py - 6, "class": "coord" }, svg); t.textContent = Math.round(px) + ":" + Math.round(py);
    });
    var title = el("text", { x: 24, y: 32, "class": "hdr" }, svg); title.textContent = "FLOW / " + (fig.getAttribute("data-title") || "").toUpperCase();
    var foot = el("text", { x: W - 24, y: H - 20, "class": "hdr", "text-anchor": "end" }, svg); foot.textContent = "ABSTRACTED · NO INTERNAL RULES";

    var items = fig.getAttribute("data-flow").split("|");
    var merge = fig.getAttribute("data-merge") === "1";
    var nodes = [];
    if (merge) {
      var bw = 160, gap = 22, total = 3 * bw + 2 * gap, x0 = (W - total) / 2;
      for (var m = 0; m < 3; m++) nodes.push({ x: x0 + m * (bw + gap), y: 110, w: bw, h: 56, label: items[m] });
      nodes.push({ x: (W - 320) / 2, y: 330, w: 320, h: 64, label: items[3], flag: true });
    } else {
      var n = items.length, top = 70, bottom = 410, nh = 54, nw = 286;
      var step = n > 1 ? (bottom - top - nh) / (n - 1) : 0;
      items.forEach(function (lab, k) {
        var flag = lab.charAt(0) === "!", ask = lab.charAt(0) === "?";
        nodes.push({ x: k % 2 ? 300 : 54, y: top + k * step, w: nw, h: nh, label: lab.replace(/^[!?]/, ""), flag: flag, ask: ask });
      });
    }
    // edges + flow path
    var d = "";
    if (merge) {
      var tgt = nodes[3];
      for (var e2 = 0; e2 < 3; e2++) {
        var s = nodes[e2], sx = s.x + s.w / 2, sy = s.y + s.h, tx = tgt.x + tgt.w / 2, ty = tgt.y, mid = (sy + ty) / 2;
        var pd = "M" + sx + " " + sy + " V" + mid + " H" + tx + " V" + ty;
        el("path", { d: pd, "class": "edge" }, svg);
        el("path", { d: pd, "class": "flow", style: "animation-delay:" + (e2 * 0.4) + "s" }, svg);
      }
    } else {
      for (var k2 = 0; k2 < nodes.length - 1; k2++) {
        var a1 = nodes[k2], b1 = nodes[k2 + 1];
        var x1 = a1.x + a1.w / 2, y1 = a1.y + a1.h, x2 = b1.x + b1.w / 2, y2 = b1.y, my2 = (y1 + y2) / 2;
        var seg = "M" + x1 + " " + y1 + " V" + my2 + " H" + x2 + " V" + y2;
        el("path", { d: seg, "class": "edge" }, svg);
        el("polygon", { points: (x2 - 4) + "," + (y2 - 7) + " " + (x2 + 4) + "," + (y2 - 7) + " " + x2 + "," + (y2 - 1), fill: "rgba(236,236,242,.6)" }, svg);
        d += seg + " ";
      }
      if (d) el("path", { d: d, "class": "flow" }, svg);
    }
    nodes.forEach(function (nd, k) {
      var g = el("g", { "class": "node" + (nd.flag ? " is-flag" : "") + (nd.ask ? " is-ask" : "") }, svg);
      el("rect", { x: nd.x, y: nd.y, width: nd.w, height: nd.h, rx: 2 }, g);
      var idt = el("text", { x: nd.x + 12, y: nd.y + 18, "class": "n-id" }, g); idt.textContent = "N" + pad(k + 1) + (nd.flag ? " · FLAG" : "");
      var lt = el("text", { x: nd.x + 12, y: nd.y + nd.h - 14 }, g); lt.textContent = nd.label;
    });
    if (reduce) $$(".flow", svg).forEach(function (f) { f.style.display = "none"; });
  });

  /* ---------- project cube (Belen-Jones-style index) ---------- */
  (function () {
    var wrap = $("#wcube"); if (!wrap) return;
    var projs = $$(".proj");
    var data = projs.map(function (a, i) {
      var title = $(".proj__title", a).innerHTML.replace(/<br\s*\/?>/gi, " ");
      var dds = $$(".meta dd", a);
      return { id: a.id, no: pad(i + 1), title: title, type: dds[0] ? dds[0].textContent : "", role: dds[1] ? dds[1].textContent : "", tag: $(".meta .tag", a) ? $(".meta .tag", a).outerHTML : "", svg: $(".fig__svg", a), desc: $(".proj__desc", a) ? $(".proj__desc", a).textContent : "" };
    });
    var N = data.length;
    var names = $("#wcubeNames");
    names.innerHTML = data.map(function (d) { return "<li>" + d.title + "</li>"; }).join("");
    var nameEls = $$("li", names), faces = $$(".cface", wrap), cube = $("#cube3"), cur = -1;
    function fill(i) {
      if (i < 0 || i >= N) return;
      var f = faces[i % 4];
      if (f.getAttribute("data-i") === String(i)) return;
      var d = data[i];
      f.setAttribute("data-i", i);
      f.innerHTML = '<div class="cface__top"><span>FIG. ' + d.no + " — " + d.title + '</span><span>' + d.no + ' / ' + pad(N) + '</span></div>' +
        '<div class="cface__fig"></div>' +
        '<div class="cface__meta"><h3>' + d.title + '</h3><p>' + d.type + '</p><p class="cface__role">' + d.role + '</p></div>' +
        '<div class="cface__foot">' + d.tag + '<a href="#' + d.id + '" tabindex="-1">Full case ↓</a></div>';
      if (d.svg) { var c = d.svg.cloneNode(true); c.removeAttribute("aria-label"); c.setAttribute("aria-hidden", "true"); $(".cface__fig", f).appendChild(c); }
    }
    function step(i) {
      if (i === cur) return; cur = i;
      fill(i - 1); fill(i); fill(i + 1);
      nameEls.forEach(function (n, k) { n.classList.toggle("is-on", k === i); n.classList.toggle("is-done", k < i); });
      $("#wcubeNo").textContent = pad(i + 1);
      var d = data[i], wp = $("#wpanel");
      wp.innerHTML = '<p class="wp__k"><b>' + d.no + ' / ' + pad(N) + '</b> Selected work ' + d.tag + '</p><h3 class="wp__t">' + d.title + '</h3>' +
        '<p class="wp__meta">' + d.type + '<br><span>' + d.role + '</span></p><p class="wp__x">' + d.desc + '</p>' +
        '<a class="wp__go" href="#' + d.id + '" tabindex="-1">Read the full case <span aria-hidden="true">↓</span></a>';
      wp.classList.remove("is-swap"); void wp.offsetWidth; wp.classList.add("is-swap");
    }
    function paintCube() {
      var vh = window.innerHeight, range = wrap.offsetHeight - vh;
      var p = range > 0 ? clamp(-wrap.getBoundingClientRect().top / range, 0, 1) : 0;
      var pos = p * (N - 1), base = Math.floor(pos), frac = pos - base;
      var turn = ease(clamp((frac - 0.5) / 0.5, 0, 1));
      if (base >= N - 1) { base = N - 1; turn = 0; }
      cube.style.transform = "rotateX(" + ((base + turn) * 90).toFixed(2) + "deg) rotateY(" + (-14 + Math.sin((base + turn) * 1.3) * 6).toFixed(2) + "deg)";
      step(turn > 0.5 ? base + 1 : base);
      var h = nameEls[0] ? nameEls[0].offsetHeight : 90;
      names.style.transform = "translateY(" + (-(base + turn) * h - h / 2).toFixed(1) + "px)";
    }
    // a click on a face's link should still work even though the stage is decorative
    wrap.addEventListener("click", function (e) { var a = e.target.closest("a[href^='#']"); if (a) { e.preventDefault(); var t = $(a.getAttribute("href")); if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); } });
    if (reduce) { wrap.hidden = true; return; }
    window.addEventListener("scroll", function () { requestAnimationFrame(paintCube); }, { passive: true });
    window.addEventListener("resize", paintCube);
    paintCube();
  })();

  /* ---------- entrance (content never fully hidden) ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    var rv = $$(".stat, .proj__copy, .fig, .svc__row, .idx__row, .xp li, .award > *, .sim, .fit, .about__fig");
    var vh0 = window.innerHeight;
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove("is-pre"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px 8% 0px" });
    rv.forEach(function (x, n) {
      x.classList.add("rv");
      if (x.getBoundingClientRect().top > vh0) { x.classList.add("is-pre"); x.style.transitionDelay = ((n % 3) * 60) + "ms"; ro.observe(x); }
    });
  }

  /* ---------- simulator (fictional data) ---------- */
  var customers = ["Kestrel Labs", "Arbor Freight", "Juniper Health", "Tidewater Co.", "Monsoon Retail", "Halcyon Events", "Saffron Foods", "Quarry & Vale", "Lumen Studio", "Northgate Supply"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(dt) { return pad(dt.getDate()) + " " + MONTHS[dt.getMonth()]; }
  function money(v) { return v.toLocaleString("en-IN", { maximumFractionDigits: 0 }); }
  var records = [];
  (function build() {
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var r = 0; r < 40; r++) {
      var ordered = Math.round((20000 + rnd() * 380000) / 10) * 10;
      var day = 1 + Math.floor(rnd() * 27);
      records.push({ id: "INV-" + (2401 + r), customer: customers[r % customers.length], po: "PO-" + (7100 + Math.floor(rnd() * 800)), invoiced: ordered, ordered: ordered, cur: "INR", contractCur: "INR", date: new Date(2026, 9, day), end: new Date(2026, 11, 31) });
    }
    records[4].po = ""; records[23].po = "";
    records[9].invoiced = Math.round(records[9].ordered * 1.06);
    records[31].invoiced = Math.round(records[31].ordered * 0.965);
    records[15].end = new Date(2026, 8, 30); records[36].end = new Date(2026, 9, 2); records[36].date = new Date(2026, 9, 14);
    records[12].cur = "USD"; records[12].invoiced = Math.round(records[12].ordered / 84); records[12].ordered = records[12].invoiced;
    records[27].cur = "EUR"; records[27].invoiced = Math.round(records[27].ordered / 92); records[27].ordered = records[27].invoiced;
    records[33].id = records[18].id;
  })();
  var ruleDefs = {
    po: { label: "Missing PO number", test: function (r) { return !r.po; }, why: function () { return "no PO number"; } },
    amt: { label: "Amount differs from order", test: function (r) { return Math.abs(r.invoiced - r.ordered) / r.ordered > 0.01; }, why: function (r) { var p = ((r.invoiced - r.ordered) / r.ordered * 100).toFixed(1); return "invoiced " + (p > 0 ? "+" : "") + p + "% vs order"; } },
    date: { label: "Dated after contract end", test: function (r) { return r.date > r.end; }, why: function (r) { return "dated " + fmtDate(r.date) + ", contract ended " + fmtDate(r.end); } },
    cur: { label: "Currency differs from contract", test: function (r) { return r.cur !== r.contractCur; }, why: function (r) { return r.cur + " invoice on an " + r.contractCur + " contract"; } },
    dup: { label: "Duplicate invoice number", test: function (r, idx) { return records.some(function (o, j) { return j < idx && o.id === r.id; }); }, why: function () { return "number already used"; } }
  };
  var tbody = $("#simTable tbody");
  tbody.innerHTML = records.map(function (r) {
    return "<tr><td>" + r.id + "</td><td>" + r.customer + "</td><td>" + (r.po || "<span class='res res--miss'>—</span>") + "</td><td class='num'>" + money(r.invoiced) + "</td><td class='num'>" + money(r.ordered) + "</td><td>" + r.cur + "</td><td>" + fmtDate(r.date) + "</td><td class='res res--skip'>Not run</td></tr>";
  }).join("");
  function activeRules() { return $$(".rules input:checked").map(function (x) { return x.value; }); }
  var running = false;
  $("#simRun").addEventListener("click", function () {
    if (running) return;
    var rules = activeRules(), mode = $("input[name='simMode']:checked").value, rows = $$("tr", tbody);
    rows.forEach(function (tr) { tr.className = ""; var c = tr.lastElementChild; c.className = "res res--skip"; c.textContent = "…"; });
    $("#simReport").hidden = true;
    if (!rules.length) { $("#simMsg").textContent = "Turn on at least one rule, then run the check."; return; }
    var sample = [];
    if (mode === "sample") while (sample.length < 2) { var p = Math.floor(Math.random() * records.length); if (sample.indexOf(p) < 0) sample.push(p); }
    var toCheck = mode === "sample" ? sample.sort(function (a, b) { return a - b; }) : records.map(function (_, j) { return j; });
    var truth = records.map(function (r, j) { return rules.filter(function (k) { return ruleDefs[k].test(r, j); }); });
    var found = [], missed = [], btn = $("#simRun"), btnTxt = $(".sr", btn);
    running = true; btn.disabled = true; if (btnTxt) btnTxt.textContent = "Checking";
    $("#mChecked").textContent = "0"; $("#mFound").textContent = "0"; $("#mMissed").textContent = "–";
    $("#simMsg").textContent = mode === "sample" ? "A reviewer checks 2 randomly sampled records…" : "Checking every record against the rules…";
    var step = 0, delay = reduce ? 0 : (mode === "sample" ? 420 : 45);
    function mark(idx) {
      var tr = rows[idx], c = tr.lastElementChild;
      if (truth[idx].length) { tr.className = "is-flag"; c.className = "res res--flag"; c.textContent = "Flagged"; found.push(idx); }
      else { tr.className = ""; c.className = "res res--ok"; c.textContent = "OK"; }
    }
    function finish() {
      var checked = {}; toCheck.forEach(function (j) { checked[j] = 1; });
      rows.forEach(function (tr, j) {
        if (checked[j]) return;
        var c = tr.lastElementChild;
        if (truth[j].length) { tr.className = "is-missed"; c.className = "res res--miss"; c.textContent = "Missed"; missed.push(j); }
        else { tr.className = "is-skip"; c.className = "res res--skip"; c.textContent = "Not checked"; }
      });
      $("#mChecked").textContent = toCheck.length + "/" + records.length;
      $("#mFound").textContent = String(found.length); $("#mMissed").textContent = String(missed.length);
      var total = found.length + missed.length;
      $("#simMsg").textContent = mode === "sample"
        ? "The sample caught " + found.length + " of " + total + " exceptions. The rest go through unless someone spots them later."
        : "All " + total + " exceptions under the selected rules were flagged. Every record was checked; a person still confirms each flag.";
      $("#simReportList").innerHTML = found.length ? found.map(function (j) {
        var r = records[j];
        return "<li><b>" + r.id + "</b> · " + r.customer + "<br>" + truth[j].map(function (k) { return ruleDefs[k].label + ": " + ruleDefs[k].why(r); }).join("<br>") + "</li>";
      }).join("") : "<li>No exceptions in the records that were checked.</li>";
      $("#simReport").hidden = false;
      running = false; btn.disabled = false; if (btnTxt) btnTxt.textContent = "Run again";
    }
    function next() {
      if (step > 0) { rows[toCheck[step - 1]].classList.remove("is-scan"); mark(toCheck[step - 1]); $("#mChecked").textContent = String(step); $("#mFound").textContent = String(found.length); }
      if (step >= toCheck.length) return finish();
      rows[toCheck[step]].classList.add("is-scan");
      step++; delay ? setTimeout(next, delay) : next();
    }
    next();
  });

  /* ---------- fit check (rule of thumb) ---------- */
  var labels = { freq: ["Rarely", "Weekly", "Daily", "Many times a day"], time: ["Under 5 minutes", "5–30 minutes", "Over 30 minutes"], rules: ["Mostly judgement", "Partly clear", "Clear rules"], input: ["Emails and PDFs", "A mix", "Spreadsheets or systems"], risk: ["Low", "Medium", "High"] };
  function val(name) { var x = $("input[name='" + name + "']:checked"); return x ? +x.value : 0; }
  function evaluate() {
    var f = val("freq"), t = val("time"), ru = val("rules"), inp = val("input"), rk = val("risk"), volume = f + t;
    var score = Math.round(((volume / 5) * 0.5 + (ru / 2) * 0.3 + (inp / 2) * 0.2) * 100), pattern, why;
    if (volume <= 1) { pattern = "Not worth automating yet"; why = "It doesn't happen often or take long enough to repay the setup. A clear checklist or template is probably the better fix for now."; }
    else if (ru === 0) { pattern = "Standardise first, then automate"; why = "Most decisions rely on judgement. Writing down the rules and common exceptions comes first; AI can then draft suggestions for a person to approve."; }
    else if (ru === 2 && inp === 2) { pattern = "Rules-based automation with an exception report"; why = "Clear rules and structured inputs suit a scheduled check that flags only the records a person needs to look at."; }
    else if (inp < 2 && ru === 2) { pattern = "AI extraction, then rule checks"; why = "The rules are clear but the inputs are messy. AI can pull the data into a structured form, then plain rules check it."; }
    else { pattern = "AI-assisted workflow with human review"; why = "Partly clear rules and mixed inputs suit an AI assistant that prepares the work and a person who signs it off."; }
    if (rk === 2 && volume > 1) why += " Because mistakes are costly, keep a person approving every flagged case.";
    var level = volume <= 1 ? "Low fit" : score >= 70 ? "High fit" : score >= 45 ? "Medium fit" : "Low fit";
    $("#fitLevel").textContent = level;
    $("#fitBar").style.width = clamp(volume <= 1 ? Math.min(score, 30) : score, 8, 100) + "%";
    $("#fitPattern").textContent = pattern; $("#fitWhy").textContent = why;
    var desc = $("#fitDesc").value.trim();
    var briefTxt = "Hi Racheet, I have a process that might be worth automating.\n\nTask: " + (desc || "(a sentence about the task)") + "\nHow often: " + labels.freq[f] + "\nTime each time: " + labels.time[t] + "\nRules: " + labels.rules[ru] + "\nInputs: " + labels.input[inp] + "\nCost of a mistake: " + labels.risk[rk] + "\nFit check suggestion: " + pattern + " (" + level.toLowerCase() + ")";
    $("#fitBrief").value = briefTxt;
    $("#fitMail").href = "mailto:racheetdhameja03@gmail.com?subject=" + encodeURIComponent("A process worth automating") + "&body=" + encodeURIComponent(briefTxt);
  }
  $("#fitForm").addEventListener("input", evaluate);
  $("#fitForm").addEventListener("submit", function (e) { e.preventDefault(); });
  evaluate();
  $("#fitCopy").addEventListener("click", function () {
    var text = $("#fitBrief").value, msg = $("#fitCopied");
    function ok() { msg.textContent = "Copied. Paste it into a LinkedIn message."; }
    function fallback() {
      var ta = $("#fitBrief");
      ta.classList.remove("sr"); ta.removeAttribute("aria-hidden");
      ta.style.cssText = "width:100%;min-height:150px;margin-top:8px;font:13px/1.5 var(--f-mono);padding:10px;background:var(--bg);color:var(--fg);border:1px solid var(--line-2)";
      ta.focus(); ta.select();
      msg.textContent = "Copying isn't available here. The brief is selected below; copy it manually.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  });

  /* ---------- automation impact (ROI) calculator: hypothetical, visitor's own inputs ---------- */
  (function () {
    var form = $("#roiForm"); if (!form) return;
    var ids = ["rPeople", "rRuns", "rNow", "rAuto", "rRate", "rBuild", "rKeep"];
    var HOURS_PER_FTE = 1920;
    // keep each slider and its number box in step
    ids.forEach(function (id) {
      var num = $("#" + id), rng = $("#" + id + "R");
      if (!rng) return;
      rng.addEventListener("input", function () { num.value = rng.value; calc(); });
      num.addEventListener("input", function () { var v = parseFloat(num.value); if (!isNaN(v)) rng.value = Math.min(v, +rng.max); calc(); });
    });
    $("#rCur").addEventListener("change", calc);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    function v(id) { var x = parseFloat($("#" + id).value); return isNaN(x) || x < 0 ? 0 : x; }
    function num(n, d) { return n.toLocaleString(cur() === "₹" ? "en-IN" : "en-US", { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); }
    function cur() { return $("#rCur").value; }
    function money(n) {
      var neg = n < 0, a = Math.abs(n), s;
      if (cur() === "₹" && a >= 1e7) s = (a / 1e7).toFixed(2) + " Cr";
      else if (cur() === "₹" && a >= 1e5) s = (a / 1e5).toFixed(2) + " L";
      else if (cur() !== "₹" && a >= 1e6) s = (a / 1e6).toFixed(2) + "M";
      else s = num(Math.round(a));
      return (neg ? "−" : "") + cur() + s;
    }
    function set(id, text, neg) { var el = $("#" + id); el.textContent = text; el.classList.toggle("is-neg", !!neg); }
    function calc() {
      var people = v("rPeople"), runs = v("rRuns"), now = v("rNow"), auto = v("rAuto"), rate = v("rRate"), build = v("rBuild"), keep = v("rKeep");
      var savedMin = Math.max(0, now - auto);
      var hMonth = people * runs * savedMin / 60, hYear = hMonth * 12;
      var value = hYear * rate, keepYear = keep * 12;
      var net = value - keepYear;
      var monthlyNet = value / 12 - keep;
      var firstYear = value - keepYear - build, invest = build + keepYear;
      set("oMonth", num(hMonth, hMonth < 100 ? 1 : 0) + " h");
      set("oYear", num(hYear) + " h");
      set("oFte", num(hYear / HOURS_PER_FTE, 2));
      set("oValue", money(value));
      set("oNet", money(net), net < 0);
      if (build === 0) set("oPay", monthlyNet > 0 ? "Immediate" : "No payback", monthlyNet <= 0);
      else if (monthlyNet <= 0) set("oPay", "No payback", true);
      else { var m = build / monthlyNet; set("oPay", m < 1 ? "< 1 month" : num(m, 1) + " months", m > 36); }
      set("oRoi", invest > 0 ? num(firstYear / invest * 100) + "%" : "—", firstYear < 0);
    }
    calc();
  })();
})();
