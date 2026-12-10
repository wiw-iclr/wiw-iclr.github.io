// ---------------------------------------------------------------------------
// Hero: the title is written by three sensor signals.
//
// Each title line gets one channel:
//   "Wearable"        -> accelerometer (blue)
//   "Intelligence"    -> ECG           (red)
//   "in the Wild"     -> PPG           (amber)
// A signal flows in from the left edge, traces the outline of every letter of
// its line in turn, the letters fill in, and the signal flows on to the right
// edge. The title sits in the middle: to its left the signals are clean and
// regular (in the lab), past each line they turn noisy (in the wild). Both segments keep flowing.
//
// The real <h1> stays in the page for search engines and screen readers; it is
// only made transparent once the SVG copy of the title is in place, so the
// title still shows if this script fails. Letters are placed on the exact
// positions the browser laid them out at (measured per character), and each
// line ends in an <i class="anchor">, an empty inline-block half an x-height
// tall, whose bottom is the baseline and whose top is mid x-height.
// With reduced motion the finished title and signals are drawn once.
// ---------------------------------------------------------------------------
(function () {
  const hero = document.querySelector(".hero");
  const svg = document.getElementById("title-trace");
  const h1 = hero && hero.querySelector("h1");
  if (!svg || !h1) return;

  const NS = "http://www.w3.org/2000/svg";
  const STEP = 1.5, SPEED = 38;
  // Timeline (seconds)
  // On very wide screens the side signals stop inside a central band this
  // wide (px) instead of running to the screen edges.
  const MAX_BAND = 1360;
  const ROW_GAP = 0.55, IN_DUR = 0.5, CHAR_GAP = 0.07, WRITE = 0.75, OUT_DUR = 1.6;

  const g = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const ease = v => v * v * (3 - 2 * v);
  const mod = (a, n) => ((a % n) + n) % n;
  const noise = (k, s) => { const v = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };

  function ecg(x) {
    const ph = mod(x + 40, 86) / 86;
    return 0.12 * g(ph, 0.18, 0.025) - 0.12 * g(ph, 0.29, 0.008) + 1.0 * g(ph, 0.31, 0.009)
         - 0.25 * g(ph, 0.335, 0.01) + 0.28 * g(ph, 0.55, 0.045);
  }
  function ppg(x) {
    const ph = mod(x + 10, 86) / 86;
    return 0.9 * g(ph, 0.42, 0.07) + 0.35 * g(ph, 0.62, 0.06);
  }
  function acc(x) {
    return 0.45 * Math.sin(x / 34) + 0.2 * Math.sin(x / 13 + 1) + 0.1 * Math.sin(x / 7);
  }

  // amp is in ems of the title font; f(t, wild, n) returns "up" as positive.
  const CHANNELS = [
    { color: "var(--motion)",  label: "Accelerometer", amp: 0.17,
      f: (t, w, n) => acc(t) * (1 + 0.55 * w) + w * n * 0.58 },
    { color: "var(--cardiac)", label: "ECG", amp: 0.34,
      f: (t, w, n) => ecg(t) + w * (n * 0.29 + 0.28 * Math.sin(t / 55)) },
    { color: "var(--optical)", label: "PPG", amp: 0.24,
      f: (t, w, n) => ppg(t) * (1 - 0.38 * w) + w * (n * 0.24 + 0.34 * Math.sin(t / 70)) },
  ];

  function el(name, attrs) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  let geo = null, t0 = null, running = false, visible = true, pausedAt = 0;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---- measure the title ---------------------------------------------------
  function measure() {
    const hb = hero.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(h1).fontSize);
    const rows = [...h1.querySelectorAll(".tl")].map(tl => {
      const a = tl.querySelector(".anchor").getBoundingClientRect();
      const chars = [];
      const walker = document.createTreeWalker(tl, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node; (node = walker.nextNode());) {
        for (let k = 0; k < node.length; k++) {
          const ch = node.data[k];
          if (!ch.trim()) continue;
          range.setStart(node, k); range.setEnd(node, k + 1);
          const r = range.getClientRects()[0];
          if (!r) continue;
          // The anchor sits on the baseline of the line the text ends on.
          chars.push({ ch, x: r.left - hb.left, base: r.bottom - hb.top, top: r.top - hb.top });
        }
      }
      // Baseline of each character: the anchor's line, shifted for wrapped lines.
      const lastTop = chars.length ? chars[chars.length - 1].top : 0;
      const base = a.bottom - hb.top;
      chars.forEach(c => { c.base = base - (lastTop - c.top); });
      return { chars, end: { x: a.left - hb.left + fs * 0.06, y: a.top - hb.top } };
    });
    return { W: hb.width, H: hb.height, fs, rows };
  }

  // ---- build the SVG -------------------------------------------------------
  function build(animate) {
    const m = measure();
    if (m.rows.length !== CHANNELS.length || m.rows.some(r => !r.chars.length)) { geo = null; return false; }
    const { W, H, fs, rows } = m;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.replaceChildren();
    svg.classList.toggle("animate", animate);
    const x0 = Math.max(0, (W - MAX_BAND) / 2), x1 = W - x0;   // signal band

    // Signals fade in at the left end of the band and out at the right end.
    const grad = el("linearGradient", { id: "tt-fade", gradientUnits: "userSpaceOnUse", x1: x0, x2: x1, y1: 0, y2: 0 });
    grad.append(
      el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": 0 }),
      el("stop", { offset: 0.04, "stop-color": "#fff" }),
      el("stop", { offset: 0.82, "stop-color": "#fff" }),
      el("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 }));
    const mask = el("mask", { id: "tt-mask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H });
    mask.append(el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#tt-fade)" }));
    const defs = el("defs", {});
    defs.append(grad, mask);
    const lines = el("g", { mask: "url(#tt-mask)" });
    const letters = el("g", { class: "tt-letters" });
    // Letters are drawn in whatever font the <h1> is set in.
    const hs = getComputedStyle(h1);
    Object.assign(letters.style, { fontFamily: hs.fontFamily, fontWeight: hs.fontWeight, fontStyle: hs.fontStyle,
      fontStretch: hs.fontStretch, fontVariationSettings: hs.fontVariationSettings, fontKerning: "none" });
    const extras = el("g", { class: "tt-extras" });
    const labG = el("g", { class: "tt-lab" });
    svg.append(defs, labG, lines, letters, extras);

    labG.style.setProperty("--lab-at", (0.2 + IN_DUR).toFixed(2) + "s");

    const dash = Math.round(fs * 7);

    const segs = rows.map((row, i) => {
      const c = CHANNELS[i];
      const start = 0.2 + i * ROW_GAP;
      const writeAt = start + IN_DUR;
      const n = row.chars.length;

      // The letters: outlines drawn in the channel colour, then filled.
      const fillAt = writeAt + (n - 1) * CHAR_GAP + WRITE * 0.8;
      row.chars.forEach((ch, k) => {
        const t = el("text", { x: ch.x.toFixed(1), y: ch.base.toFixed(1), class: /[A-Z]/.test(ch.ch) ? "glyph initial" : "glyph", "font-size": fs });   // W, I, W keep their signal colour
        t.textContent = ch.ch;
        t.style.setProperty("--c", c.color);
        t.style.setProperty("--dash", dash);
        t.style.setProperty("--write-at", (writeAt + k * CHAR_GAP).toFixed(2) + "s");
        t.style.setProperty("--fill-at", fillAt.toFixed(2) + "s");
        letters.appendChild(t);
      });

      const attrs = { fill: "none", stroke: c.color, "stroke-width": Math.max(1.6, fs * 0.02).toFixed(2),
        "stroke-linejoin": "round", "stroke-linecap": "round" };
      const pIn = el("path", attrs), pOut = el("path", attrs);
      lines.append(pIn, pOut);

      const first = row.chars[0];
      const inY = row.end.y;                       // mid x-height of this line
      // Channel names sit over the lab side, where the signal is clean.
      const label = el("text", { x: x0 + 24, y: row.end.y - c.amp * fs * 1.1 - 8, class: "ch-label", fill: c.color });
      label.textContent = c.label;
      if (first.x - x0 > 170) labG.appendChild(label);

      return { c, i, pIn, pOut, inX1: first.x - fs * 0.015, inY, out: row.end,
        inStart: start, outStart: fillAt - 0.2 };
    });

    // "In the lab" heads the left side, "In the wild" the right.
    const top = rows[0].end.y - fs * 0.95;
    if (segs.every(s => s.inX1 - x0 > 170) && rows.every(r => x1 - r.end.x > 170)) {
      const t1 = el("text", { x: x0 + 24, y: top, class: "lab-label" });
      t1.textContent = "In the lab";
      const t2 = el("text", { x: x1 - 24, y: top, class: "lab-label", "text-anchor": "end" });
      t2.textContent = "In the wild";
      labG.append(t1, t2);
    }

    geo = { W, x0, x1, fs, segs, done: Math.max(...segs.map(s => s.outStart)) + OUT_DUR };
    h1.classList.add("is-traced");
    return true;
  }

  // ---- one frame -------------------------------------------------------------
  function render(t) {
    if (!geo) return;
    const { x0, x1, fs, segs } = geo;
    const shift = t * SPEED;
    svg.classList.toggle("shown", t >= geo.done - 0.6);

    for (const s of segs) {
      const { c, i } = s;
      const amp = c.amp * fs;

      // Incoming: clean signal from the left end of the band to the first letter.
      const rin = ease(clamp01((t - s.inStart) / IN_DUR));
      let d = "";
      const xIn = x0 + (s.inX1 - x0) * rin;
      for (let x = x0; x <= xIn; x += STEP) {
        const near = clamp01((s.inX1 - x) / (fs * 0.22));   // flattens into the first letter
        const y = s.inY - c.f(x - shift, 0, 0) * amp * 0.8 * near;
        d += (d ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      if (rin > 0) d += "L" + xIn.toFixed(1) + " " + s.inY.toFixed(1);
      s.pIn.setAttribute("d", d);

      // Outgoing: from the end of the line to the right end of the band, turning noisy.
      const a = s.out;
      d = "";
      if (x1 - a.x >= 60) {
        const rout = ease(clamp01((t - s.outStart) / OUT_DUR));
        const xEnd = a.x + (x1 - a.x) * rout;
        for (let x = a.x; x <= xEnd; x += STEP) {
          const tt = x - a.x, ts = tt - shift;
          const w = clamp01((tt - fs * 0.05) / (fs * 0.4));
          const y = a.y - c.f(ts, w, noise(Math.floor(ts / STEP), i)) * clamp01(tt / (fs * 0.5)) * amp;
          d += (d ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
        }
      }
      s.pOut.setAttribute("d", d);
    }
  }

  // ---- animation loop ------------------------------------------------------
  function frame(now) {
    if (!running) return;
    if (t0 === null) t0 = now;
    render((now - t0) / 1000);
    requestAnimationFrame(frame);
  }
  function play() {
    if (running || still.matches || !visible || document.hidden) return;
    running = true;
    if (t0 !== null) t0 = performance.now() - pausedAt * 1000;
    requestAnimationFrame(frame);
  }
  function pause() {
    if (!running) return;
    running = false;
    pausedAt = t0 === null ? 0 : (performance.now() - t0) / 1000;
  }
  const finalTime = () => (geo ? geo.done + 1 : 10);

  // Measure on the real web fonts, then start.
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(() => {
    if (!build(!still.matches)) return;
    if (still.matches) render(finalTime()); else play();

    let pending = false, first = true;
    new ResizeObserver(() => {
      if (first) { first = false; return; }
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        // After a resize the letters appear finished; the signals keep their clock.
        if (!build(false)) { h1.classList.remove("is-traced"); return; }
        if (!running) render(still.matches || t0 === null ? finalTime() : pausedAt);
        else if ((performance.now() - t0) / 1000 < geo.done) t0 = performance.now() - geo.done * 1000;
      });
    }).observe(hero);
    still.addEventListener("change", () => { if (still.matches) { pause(); build(false); render(finalTime()); } else play(); });
    document.addEventListener("visibilitychange", () => document.hidden ? pause() : play());
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }).observe(hero);
  });
})();
