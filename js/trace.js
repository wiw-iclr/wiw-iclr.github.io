// ---------------------------------------------------------------------------
// Hero trace: synthetic accelerometer, ECG and PPG. Clean on the left half,
// noisy with baseline wander past the midpoint, and PPG drops out for a stretch.
// ---------------------------------------------------------------------------
(function () {
  const svg = document.getElementById("trace-svg");
  if (!svg) return;
  const W = 1200, MID = 600, DROP0 = 830, DROP1 = 960;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  const g = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
  const wild = x => Math.min(1, Math.max(0, (x - MID) / 60));

  function ecg(x) {
    const T = 86, ph = ((x + 20) % T) / T;
    return 0.12 * g(ph, 0.18, 0.025) - 0.12 * g(ph, 0.29, 0.008) + 1.0 * g(ph, 0.31, 0.009)
         - 0.25 * g(ph, 0.335, 0.01) + 0.28 * g(ph, 0.55, 0.045);
  }
  function ppg(x) {
    const T = 86, ph = ((x - 4) % T) / T;
    return 0.9 * g(ph, 0.42, 0.07) + 0.35 * g(ph, 0.62, 0.06);
  }
  function acc(x) {
    return 0.45 * Math.sin(x / 34) + 0.2 * Math.sin(x / 13 + 1) + 0.1 * Math.sin(x / 7);
  }

  const ch = [
    { color: "var(--motion)",  base: 46,  amp: 20, f: x => acc(x) * (1 + 0.5 * wild(x)) + wild(x) * rnd() * 0.45 },
    { color: "var(--cardiac)", base: 128, amp: 40, f: x => -(ecg(x) + wild(x) * (rnd() * 0.22 + 0.25 * Math.sin(x / 55))) },
    { color: "var(--optical)", base: 214, amp: 28, f: x => (x > DROP0 && x < DROP1) ? null : -(ppg(x) * (1 - 0.35 * wild(x)) + wild(x) * (rnd() * 0.18 + 0.3 * Math.sin(x / 70))) },
  ];

  ch.forEach(c => {
    let d = "", pen = false;
    for (let x = 0; x <= W; x += 1.5) {
      const v = c.f(x);
      if (v === null) { pen = false; continue; }
      d += (pen ? "L" : "M") + x.toFixed(1) + " " + (c.base + v * c.amp).toFixed(1);
      pen = true;
    }
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    p.setAttribute("class", "sig");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", c.color);
    p.setAttribute("stroke-width", "1.6");
    p.setAttribute("stroke-linejoin", "round");
    p.setAttribute("vector-effect", "non-scaling-stroke");
    svg.appendChild(p);
    p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 400);
  });

  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  Object.entries({ x1: MID, x2: MID, y1: 0, y2: 240, stroke: "currentColor", "stroke-width": 1,
    "stroke-dasharray": "3 4", "vector-effect": "non-scaling-stroke", opacity: 0.55 })
    .forEach(([k, v]) => line.setAttribute(k, v));
  line.style.color = "var(--ink)";
  svg.appendChild(line);
})();
