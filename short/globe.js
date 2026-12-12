/* Hero globe: the work tiles sit on a sphere as evenly curved, rounded squares (Three.js).
   It grows in from the centre, drifts on its own, spins with inertia when dragged, and a tap
   on a tile opens it large. A ring of tool chips circles it. */
import * as THREE from "three";

const host = document.querySelector("[data-globe]");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

function boot(tiles) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "globe";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const DIST = 4.4, R = 1;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, DIST);
  const globe = new THREE.Group();
  scene.add(globe);

  // ---- tiles -----------------------------------------------------------------------------
  const COUNT = 39, HALF = 0.17, TAN = Math.tan(HALF);
  const geo = new THREE.PlaneGeometry(2, 2, 18, 18);
  const vert = /* glsl */`
    uniform float uTan, uR;
    varying vec2 vUv;
    varying float vFacing;
    void main() {
      // gnomonic patch: tangent-plane coordinates projected onto the sphere give an evenly curved square
      vec3 p = normalize(vec3(position.xy * uTan, 1.0)) * uR;
      vec4 w = modelMatrix * vec4(p, 1.0);
      vec3 n = normalize(w.xyz - (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz);
      vFacing = dot(n, normalize(cameraPosition - w.xyz)); // 1 facing us, 0 on the silhouette
      vUv = uv;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const frag = /* glsl */`
    uniform sampler2D uTex;
    uniform float uFade, uHover;
    varying vec2 vUv;
    varying float vFacing;
    float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
    void main() {
      if (vFacing <= 0.0) discard;
      vec2 p = vUv * 2.0 - 1.0;
      float d = box(p, vec2(1.0), 0.16);
      float aa = fwidth(d);
      float shape = 1.0 - smoothstep(-aa, aa, d);
      if (shape <= 0.0) discard;
      vec3 col = texture2D(uTex, vUv).rgb;
      float edge = 1.0 - smoothstep(0.0, aa * 1.5, -d);   // hairline light edge
      col = mix(col, vec3(1.0), edge * 0.07);
      col *= mix(0.42, 1.0, smoothstep(0.0, 0.7, vFacing)); // darker toward the rim reads as depth
      col += uHover * 0.05;
      float a = shape * smoothstep(0.0, 0.28, vFacing) * uFade;
      gl_FragColor = vec4(col * a, a);
    }`;

  const textures = tiles.map((t) => {
    const tex = new THREE.CanvasTexture(t.canvas);
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  });

  const golden = Math.PI * (3 - Math.sqrt(5));
  const Z = new THREE.Vector3(0, 0, 1);
  const items = [];
  const dirs = [];
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i + 0.5) * 2 / COUNT, r = Math.sqrt(1 - y * y), th = i * golden;
    dirs.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).normalize());
  }
  // give each spot the image whose nearest copy is farthest away, so twins never sit side by side
  const used = tiles.map(() => []), imgOf = [];
  dirs.forEach((d, i) => {
    let best = 0, bestScore = -Infinity;
    tiles.forEach((_, m) => {
      const near = used[m].reduce((a, j) => Math.max(a, d.dot(dirs[j])), -1);
      const score = -near - used[m].length * 2; // spread first, then balance counts
      if (score > bestScore) { bestScore = score; best = m; }
    });
    used[best].push(i); imgOf[i] = best;
  });
  for (let i = 0; i < COUNT; i++) {
    const dir = dirs[i];
    const img = imgOf[i];
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false,
      premultipliedAlpha: true,
      uniforms: { uTex: { value: textures[img] }, uTan: { value: TAN }, uR: { value: R }, uFade: { value: 0 }, uHover: { value: 0 } }
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.quaternion.setFromUnitVectors(Z, dir);
    mesh.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(Z, (Math.sin(i * 12.9898) * 0.5) * 0.28));
    mesh.frustumCulled = false;
    globe.add(mesh);
    items.push({ mesh, mat, dir, img, inv: mesh.quaternion.clone().invert(), delay: Math.random() * 0.5, hover: 0 });
  }

  // ---- ring of tool chips -------------------------------------------------------------------
  const ring = new THREE.Group();
  ring.rotation.set(0.38, 0, -0.16);
  scene.add(ring);
  const CHIPS = ["✳ Claude", "◎ ChatGPT", "✦ Gemini", "Glean", "RPA", "Excel"];
  const chips = CHIPS.map((label, k) => {
    const cv = document.createElement("canvas"), c = cv.getContext("2d");
    const fs = 44, pad = 34;
    c.font = `500 ${fs}px "JetBrains Mono", Consolas, monospace`;
    const w = Math.ceil(c.measureText(label.toUpperCase()).width + pad * 2), h = 96;
    cv.width = w; cv.height = h;
    c.font = `500 ${fs}px "JetBrains Mono", Consolas, monospace`;
    c.fillStyle = "rgba(236,235,232,.96)";
    c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, (h - 4) / 2); c.fill();
    c.fillStyle = "#121212"; c.textBaseline = "middle"; c.fillText(label.toUpperCase(), pad, h / 2 + 2);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0 });
    const sp = new THREE.Sprite(mat);
    const H = 0.085; sp.scale.set(H * w / h, H, 1);
    ring.add(sp);
    return { sp, mat, a: (k / CHIPS.length) * Math.PI * 2 };
  });
  const RING = 1.42;

  // ---- sizing ------------------------------------------------------------------------------
  let W = 1, H = 1;
  function resize() {
    W = host.clientWidth; H = host.clientHeight;
    renderer.setSize(W, H, false);
    const aspect = W / H;
    camera.aspect = aspect;
    const ratio = W < 640 ? 0.86 : 0.7;                  // globe diameter as a share of the short side
    const tanHalfMin = (R / Math.sqrt(DIST * DIST - R * R)) / ratio;
    const tanV = aspect >= 1 ? tanHalfMin : tanHalfMin / aspect;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanV));
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  // ---- motion -------------------------------------------------------------------------------
  const IDLE = still ? 0 : 0.11;           // rad/s around the vertical axis when left alone
  let velY = 2.4, velX = 0.0;              // fast first turn that settles into the drift
  globe.rotation.set(0.32, -0.6, 0);
  const qa = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0);
  let dragging = false, lastX = 0, lastY = 0, lastT = 0, downX = 0, downY = 0, downT = 0, moved = 0;
  let paused = false;

  host.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || paused) return;
    dragging = true; moved = 0;
    lastX = downX = e.clientX; lastY = downY = e.clientY; lastT = downT = performance.now();
    host.setPointerCapture(e.pointerId);
    host.classList.add("dragging");
  });
  host.addEventListener("pointermove", (e) => {
    if (!dragging) { hoverAt(e); return; }
    const now = performance.now(), dt = Math.max(1, now - lastT) / 1000;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    const k = 3.2 / Math.min(W, H);         // drag a short side's length → about half a turn
    turn(dx * k, dy * k);
    velY = THREE.MathUtils.lerp(velY, (dx * k) / dt, 0.6);
    velX = THREE.MathUtils.lerp(velX, (dy * k) / dt, 0.6);
    lastX = e.clientX; lastY = e.clientY; lastT = now;
  });
  function end(e) {
    if (!dragging) return;
    dragging = false; host.classList.remove("dragging");
    if (performance.now() - lastT > 80) { velY *= 0.2; velX *= 0.2; } // held still before letting go
    if (moved < 6 && performance.now() - downT < 450) {
      const hit = pick(e.clientX, e.clientY);
      if (hit) open(hit);
    }
  }
  host.addEventListener("pointerup", end);
  host.addEventListener("pointercancel", () => { dragging = false; host.classList.remove("dragging"); });

  function turn(ay, ax) {
    qa.setFromAxisAngle(AY, ay); globe.quaternion.premultiply(qa);
    qa.setFromAxisAngle(AX, ax); globe.quaternion.premultiply(qa);
  }

  // ---- picking -------------------------------------------------------------------------------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), sphere = new THREE.Sphere(new THREE.Vector3(), R);
  const hitP = new THREE.Vector3(), tmp = new THREE.Vector3(), ginv = new THREE.Quaternion();
  function pick(cx, cy) {
    const rect = host.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    sphere.radius = R * globe.scale.x;
    if (!ray.ray.intersectSphere(sphere, hitP)) return null;
    ginv.copy(globe.quaternion).invert();
    const local = hitP.clone().applyQuaternion(ginv).normalize();
    for (const it of items) {
      tmp.copy(local).applyQuaternion(it.inv);
      if (tmp.z <= 0) continue;
      if (Math.abs(tmp.x / tmp.z) < TAN && Math.abs(tmp.y / tmp.z) < TAN) return it;
    }
    return null;
  }
  let hovered = null;
  function hoverAt(e) {
    if (e.pointerType !== "mouse") return;
    hovered = paused ? null : pick(e.clientX, e.clientY);
    host.classList.toggle("on-tile", !!hovered);
  }
  host.addEventListener("pointerleave", () => { hovered = null; host.classList.remove("on-tile"); });

  // ---- lightbox: the tile zooms out of its place on the globe ---------------------------------
  const lb = document.querySelector(".lightbox"), lbImg = lb.querySelector("img");
  const urls = tiles.map((t) => t.canvas.toDataURL("image/jpeg", 0.92));
  let openItem = null;
  function screenRect(it) {
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
      const v = new THREE.Vector3(x * TAN, y * TAN, 1).normalize().multiplyScalar(R);
      v.applyQuaternion(it.mesh.quaternion).applyQuaternion(globe.quaternion).multiplyScalar(globe.scale.x).project(camera);
      return v;
    });
    const r = host.getBoundingClientRect();
    const xs = pts.map((p) => r.left + (p.x + 1) / 2 * r.width), ys = pts.map((p) => r.top + (1 - p.y) / 2 * r.height);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, size: Math.max(x1 - x0, y1 - y0) };
  }
  function fromTile(it) {
    const r = screenRect(it), size = lbImg.getBoundingClientRect().width || 1;
    return `translate(${r.cx - innerWidth / 2}px, ${r.cy - innerHeight / 2}px) scale(${r.size / size})`;
  }
  function open(it) {
    openItem = it; paused = true;
    lbImg.src = urls[it.img]; lbImg.alt = tiles[it.img].title;
    lb.querySelector(".cap").textContent = tiles[it.img].title;
    lb.classList.add("shown");
    lbImg.style.transition = "none";
    lbImg.style.transform = fromTile(it); lbImg.style.opacity = "0.6";
    void lbImg.offsetWidth;
    lbImg.style.transition = "";
    lb.classList.add("open");
    lbImg.style.transform = "none"; lbImg.style.opacity = "1";
  }
  function close() {
    if (!openItem) return;
    lb.classList.remove("open");
    lbImg.style.transform = fromTile(openItem); lbImg.style.opacity = "0";
    const done = () => { lb.classList.remove("shown"); paused = false; openItem = null; };
    setTimeout(done, 480);
  }
  lb.addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  // ---- loop ----------------------------------------------------------------------------------
  let visible = true, last = performance.now();
  const t0 = last;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  const ease = (x) => 1 - Math.pow(1 - x, 4);
  const cw = new THREE.Vector3();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    const t = (now - t0) / 1000;

    // grow in from the centre
    const g = still ? 1 : ease(Math.min(1, t / 1.6));
    globe.scale.setScalar(Math.max(0.001, g));

    if (!dragging && !paused) {
      turn(velY * dt, velX * dt);
      const k = 1 - Math.exp(-dt * 1.6);
      velY += (IDLE - velY) * k;
      velX += (0 - velX) * k;
    }

    // tiles: fade in one by one, and sort back to front for clean overlaps at the rim
    for (const it of items) {
      cw.copy(it.dir).applyQuaternion(globe.quaternion);
      it.mesh.renderOrder = Math.round(cw.z * 1000);
      it.mat.uniforms.uFade.value = still ? 1 : THREE.MathUtils.clamp((t - 0.15 - it.delay) / 0.7, 0, 1);
      it.hover += ((it === hovered ? 1 : 0) - it.hover) * 0.2;
      it.mat.uniforms.uHover.value = it.hover;
    }

    // chips circle the globe; behind it they fade out where the sphere covers them
    ring.rotation.y = still ? 0 : t * 0.22;
    for (const ch of chips) {
      ch.sp.position.set(Math.cos(ch.a) * RING, 0, Math.sin(ch.a) * RING);
      ch.sp.getWorldPosition(cw);
      const behind = cw.z < 0;
      const r2 = Math.hypot(cw.x, cw.y);
      const occl = behind ? THREE.MathUtils.smoothstep(r2, R * 0.82, R * 1.08) : 1;
      ch.mat.opacity = Math.min(1, Math.max(0, (t - 1.1) / 0.8)) * (0.25 + 0.75 * occl) * (behind ? 0.55 : 1);
      ch.sp.renderOrder = behind ? -2000 : 2000;
      const s = 1 + cw.z * 0.12; ch.sp.scale.y = 0.085 * s; ch.sp.scale.x = ch.sp.scale.y * ch.mat.map.image.width / ch.mat.map.image.height;
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  document.documentElement.classList.add("has-globe");
}

if (host && window.RDTiles) window.RDTiles.build().then(boot);
