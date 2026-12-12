/* Tiles for the hero globe and the builds strip. Each one is drawn on a canvas, like a small
   screenshot of a piece of work, so the page needs no extra image files. */
(function () {
  "use strict";
  var S = 640; // tile size in pixels
  var ASSETS = "../assets/";
  var DISPLAY = '"Archivo", "Arial Black", Arial, sans-serif';
  var MONO = '"JetBrains Mono", Consolas, monospace';
  var PIXEL = '"Silkscreen", "Courier New", monospace';
  var SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

  function loadImg(src) {
    return new Promise(function (res) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { res(null); };
      i.src = src;
    });
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function font(c, weight, size, fam) { c.font = weight + " " + size + "px " + fam; }
  function micro(c, txt, x, y, col, align) {
    font(c, 500, 19, MONO); c.fillStyle = col || "rgba(255,255,255,.7)"; c.textAlign = align || "left";
    c.textBaseline = "alphabetic";
    if (c.letterSpacing !== undefined) c.letterSpacing = "2px";
    c.fillText(txt.toUpperCase(), x, y);
    if (c.letterSpacing !== undefined) c.letterSpacing = "0px";
    c.textAlign = "left";
  }
  function big(c, lines, x, y, size, col, weight, fam, lh) {
    font(c, weight || 900, size, fam || DISPLAY); c.fillStyle = col; c.textBaseline = "alphabetic";
    if (c.letterSpacing !== undefined) c.letterSpacing = (-size * 0.035).toFixed(1) + "px";
    lines.forEach(function (l, k) { c.fillText(l, x, y + k * size * (lh || 0.9)); });
    if (c.letterSpacing !== undefined) c.letterSpacing = "0px";
  }
  function lin(c, a, b, angle) {
    var g = c.createLinearGradient(0, 0, Math.cos(angle) * S, Math.sin(angle) * S);
    g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function grain(c, amt) {
    // a light noise so the flat colours read like photos/screens rather than vector fills
    var d = c.getImageData(0, 0, S, S), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var n = (Math.random() - 0.5) * amt; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    c.putImageData(d, 0, 0);
  }
  function cover(c, img, alpha) {
    if (!img) return;
    var r = Math.max(S / img.width, S / img.height), w = img.width * r, h = img.height * r;
    c.globalAlpha = alpha == null ? 1 : alpha; c.drawImage(img, (S - w) / 2, (S - h) / 2, w, h); c.globalAlpha = 1;
  }

  var M = 44; // inner margin
  var DRAW = {
    me: function (c, I) {
      var g = c.createRadialGradient(S * .5, S * .32, 10, S * .5, S * .4, S * .75);
      g.addColorStop(0, "#3a3366"); g.addColorStop(1, "#111018"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      if (I.polo) { var h = S * .9, w = I.polo.width * h / I.polo.height; c.drawImage(I.polo, (S - w) / 2, S - h, w, h); }
      var b = c.createLinearGradient(0, S * .55, 0, S); b.addColorStop(0, "rgba(10,10,18,0)"); b.addColorStop(1, "rgba(10,10,18,.75)");
      c.fillStyle = b; c.fillRect(0, 0, S, S);
      micro(c, "Hello", M, M + 14); micro(c, "01 / 11", S - M, M + 14, null, "right");
      big(c, ["RACHEET", "DHAMEJA"], M, S - M - 66, 84, "#fff");
    },
    award: function (c, I) {
      c.fillStyle = "#1a1410"; c.fillRect(0, 0, S, S); cover(c, I.award, .9);
      var b = c.createLinearGradient(0, S * .35, 0, S); b.addColorStop(0, "rgba(0,0,0,0)"); b.addColorStop(1, "rgba(0,0,0,.85)");
      c.fillStyle = b; c.fillRect(0, 0, S, S);
      micro(c, "Cvent India · 2026", M, M + 14);
      big(c, ["Tr[AI]lblazer", "of the Year"], M, S - M - 58, 66, "#fff");
    },
    coverage: function (c) {
      c.fillStyle = lin(c, "#ffb347", "#e8323f", .9); c.fillRect(0, 0, S, S);
      var g = c.createRadialGradient(S * .7, S * .25, 0, S * .7, S * .25, S * .6);
      g.addColorStop(0, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      micro(c, "QA coverage", M, M + 14, "rgba(0,0,0,.6)");
      big(c, ["5%"], M, S * .52, 150, "rgba(0,0,0,.28)");
      big(c, ["100%"], M, S - M - 30, 190, "#fff");
      micro(c, "Reported", S - M, M + 14, "rgba(0,0,0,.6)", "right");
      grain(c, 14);
    },
    time: function (c) {
      c.fillStyle = "#b5121b"; c.fillRect(0, 0, S, S);
      micro(c, "Daily error flagging", M, M + 14, "rgba(255,255,255,.75)");
      big(c, ["15–20 min"], M, S * .42, 76, "rgba(255,255,255,.4)");
      c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(M, S * .42 - 26, 370, 5);
      big(c, ["<1 min"], M, S - M - 40, 168, "#fff");
      grain(c, 12);
    },
    pixel: function (c) {
      c.fillStyle = "#101010"; c.fillRect(0, 0, S, S);
      c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 1;
      for (var x = 0; x <= S; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, S); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(S, x); c.stroke(); }
      micro(c, "The problem", M, M + 14);
      big(c, ["REPETITION", "PROBLEM."], M, S * .44, 64, "#ff4d4d", 400, PIXEL, 1.1);
      var ic = ["✓", "%", "⇄", "?", "!"], w = (S - M * 2 - 4 * 14) / 5;
      ic.forEach(function (t, k) {
        var x = M + k * (w + 14), y = S - M - w;
        c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 2; c.strokeRect(x, y, w, w);
        font(c, 500, 40, MONO); c.fillStyle = "#ecebe8"; c.textAlign = "center"; c.fillText(t, x + w / 2, y + w / 2 + 14); c.textAlign = "left";
      });
    },
    checks: function (c) {
      c.fillStyle = "#ecebe8"; c.fillRect(0, 0, S, S);
      micro(c, "Checks bot", M, M + 14, "rgba(0,0,0,.55)");
      rr(c, S - M - 96, M - 8, 96, 34, 17); c.fillStyle = "#1f9d63"; c.fill();
      font(c, 600, 18, MONO); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("LIVE", S - M - 48, M + 15); c.textAlign = "left";
      big(c, ["Every record,", "four times a day."], M, 170, 50, "#121212", 800);
      var rows = [["06:00", "checked"], ["10:00", "checked"], ["14:00", "checked"], ["18:00", "1 report"]];
      rows.forEach(function (r, k) {
        var y = 280 + k * 76;
        c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(M, y - 44, S - M * 2, 1);
        font(c, 500, 26, MONO); c.fillStyle = "#121212"; c.fillText(r[0], M, y);
        font(c, 400, 24, SANS); c.fillStyle = "rgba(0,0,0,.55)"; c.textAlign = "right"; c.fillText(r[1], S - M - 46, y); c.textAlign = "left";
        c.beginPath(); c.arc(S - M - 14, y - 9, 13, 0, 7); c.fillStyle = k === 3 ? "#121212" : "#1f9d63"; c.fill();
        font(c, 700, 16, SANS); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(k === 3 ? "!" : "✓", S - M - 14, y - 3); c.textAlign = "left";
      });
    },
    knowledge: function (c) {
      c.fillStyle = lin(c, "#3557ff", "#1b2a8f", 1.2); c.fillRect(0, 0, S, S);
      micro(c, "Team knowledge agent", M, M + 14);
      function bubble(txt, x, y, w, light, lines) {
        var h = 30 + lines.length * 34; rr(c, x, y, w, h, 26); c.fillStyle = light ? "#fff" : "rgba(10,14,40,.55)"; c.fill();
        font(c, 400, 26, SANS); c.fillStyle = light ? "#111" : "#fff";
        lines.forEach(function (l, k) { c.fillText(l, x + 26, y + 46 + k * 34); });
        return y + h;
      }
      var y = bubble("", S - M - 380, 110, 380, true, ["Where did we answer", "this last year?"]);
      y = bubble("", M, y + 26, 440, false, ["Found 3 past threads.", "Here's the short version…"]);
      bubble("", S - M - 300, y + 26, 300, true, ["Perfect, thanks"]);
      micro(c, "Built on Glean", M, S - M);
    },
    routing: function (c) {
      c.fillStyle = "#0e5e56"; c.fillRect(0, 0, S, S);
      micro(c, "Smart routing", M, M + 14);
      var cx = M + 70, cy = S * .52;
      rr(c, M, cy - 50, 140, 100, 18); c.fillStyle = "#ecebe8"; c.fill();
      font(c, 700, 22, SANS); c.fillStyle = "#0e5e56"; c.textAlign = "center"; c.fillText("Incoming", cx, cy + 8); c.textAlign = "left";
      var lanes = [["Specialist", .82], ["Analyst A", .55], ["Analyst B", .4]];
      lanes.forEach(function (l, k) {
        var y = cy - 150 + k * 150;
        c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(M + 140, cy); c.bezierCurveTo(M + 220, cy, M + 200, y, M + 280, y); c.stroke();
        rr(c, M + 280, y - 40, S - M * 2 - 280, 80, 16); c.fillStyle = "rgba(255,255,255,.12)"; c.fill();
        rr(c, M + 280, y - 40, (S - M * 2 - 280) * l[1], 80, 16); c.fillStyle = "rgba(255,255,255,.22)"; c.fill();
        font(c, 500, 22, SANS); c.fillStyle = "#fff"; c.fillText(l[0], M + 300, y + 8);
      });
      micro(c, "Morning worklists", M, S - M);
    },
    review: function (c) {
      c.fillStyle = "#f2c200"; c.fillRect(0, 0, S, S);
      micro(c, "Contract review", M, M + 14, "rgba(0,0,0,.6)");
      for (var k = 0; k < 3; k++) { rr(c, M + k * 26, 120 + k * 52, 170, 120, 12); c.fillStyle = "rgba(0,0,0," + (.12 + k * .06) + ")"; c.fill(); }
      font(c, 400, 64, SANS); c.fillStyle = "#121212"; c.fillText("→", 290, 270);
      rr(c, 380, 140, S - M - 380, 220, 16); c.fillStyle = "#121212"; c.fill();
      c.fillStyle = "rgba(242,194,0,.85)"; for (var r = 0; r < 5; r++) c.fillRect(404, 176 + r * 36, (S - M - 380 - 48) * (r % 2 ? .6 : .9), 12);
      big(c, ["3 screens,", "one view."], M, S - M - 66, 70, "#121212");
    },
    people: function (c) {
      c.fillStyle = lin(c, "#7c3aed", "#3b0f8c", .6); c.fillRect(0, 0, S, S);
      micro(c, "AI enablement", M, M + 14);
      for (var i = 0; i < 150; i++) {
        var col = i % 15, row = Math.floor(i / 15);
        c.beginPath(); c.arc(M + 12 + col * 37.5, 100 + row * 27, 8, 0, 7); c.fillStyle = "rgba(255,255,255," + (.25 + (i * 37 % 10) / 20) + ")"; c.fill();
      }
      big(c, ["~150"], M, S - M - 34, 150, "#fff");
      micro(c, "People · estimate", S - M, S - M, "rgba(255,255,255,.7)", "right");
    },
    writers: function (c) {
      c.fillStyle = "#d97757"; c.fillRect(0, 0, S, S);
      micro(c, "Written with", M, M + 14, "rgba(0,0,0,.55)");
      font(c, 400, 300, SANS); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("✳", S / 2, S * .6); c.textAlign = "left";
      var chips = ["Claude", "ChatGPT", "Gemini"], x = M;
      chips.forEach(function (t) {
        font(c, 500, 22, MONO); var w = c.measureText(t.toUpperCase()).width + 40;
        rr(c, x, S - M - 50, w, 50, 25); c.fillStyle = t === "Claude" ? "#121212" : "rgba(0,0,0,.15)"; c.fill();
        c.fillStyle = "#fff"; c.fillText(t.toUpperCase(), x + 20, S - M - 17); x += w + 12;
      });
    },
    hello: function (c) {
      c.fillStyle = "#ecebe8"; c.fillRect(0, 0, S, S);
      micro(c, "Get in touch", M, M + 14, "rgba(0,0,0,.55)");
      big(c, ["Say hi"], M, S * .56, 150, "#121212");
      c.fillStyle = "#e8323f"; c.fillRect(M + 452, S * .56 - 22, 22, 22);
      font(c, 600, 26, SANS); c.fillStyle = "#121212"; c.fillText("racheetdhameja03@gmail.com", M, S - M - 12);
    },
    live: function (c) {
      c.fillStyle = "#0b0b0b"; c.fillRect(0, 0, S, S);
      micro(c, "Post-implementation checks", M, M + 14);
      [150, 110, 70].forEach(function (r, k) { c.beginPath(); c.arc(S / 2, S * .44, r, 0, 7); c.fillStyle = "rgba(60,203,143," + (.06 + k * .07) + ")"; c.fill(); });
      c.beginPath(); c.arc(S / 2, S * .44, 34, 0, 7); c.fillStyle = "#3ccb8f"; c.fill();
      big(c, ["LIVE"], M, S - M - 46, 96, "#fff");
      font(c, 400, 26, SANS); c.fillStyle = "rgba(255,255,255,.6)"; c.fillText("since 27 May 2026", M, S - M);
    }
  };

  var LIST = [
    { id: "me", title: "Racheet Dhameja" },
    { id: "coverage", title: "QA coverage: 5% → 100% (reported)" },
    { id: "checks", title: "Post-implementation checks bot" },
    { id: "pixel", title: "The repetition problem" },
    { id: "time", title: "Error flagging: 15–20 min → under 1 min (reported)" },
    { id: "knowledge", title: "Team knowledge agent" },
    { id: "award", title: "Tr[AI]lblazer of the Year 2026" },
    { id: "routing", title: "Availability-aware routing" },
    { id: "people", title: "~150 people trained or supported (estimate)" },
    { id: "review", title: "One contract-review view" },
    { id: "writers", title: "Written with Claude, ChatGPT and Gemini" },
    { id: "live", title: "Checks bot live since 27 May 2026" },
    { id: "hello", title: "Say hi" }
  ];

  var built = null;
  window.RDTiles = {
    size: S,
    build: function () {
      if (built) return built;
      var fonts = document.fonts ? Promise.all([
        document.fonts.load('900 40px "Archivo"'), document.fonts.load('800 40px "Archivo"'),
        document.fonts.load('400 40px "Silkscreen"'), document.fonts.load('500 20px "JetBrains Mono"')
      ]).catch(function () {}) : Promise.resolve();
      built = Promise.all([loadImg(ASSETS + "racheet-polo.webp"), loadImg(ASSETS + "award-stage.jpg"), fonts]).then(function (r) {
        var I = { polo: r[0], award: r[1] };
        return LIST.map(function (t) {
          var cv = document.createElement("canvas"); cv.width = cv.height = S;
          var c = cv.getContext("2d", { willReadFrequently: true });
          DRAW[t.id](c, I);
          return { id: t.id, title: t.title, canvas: cv };
        });
      });
      return built;
    }
  };
})();
