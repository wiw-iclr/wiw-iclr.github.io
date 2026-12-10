// Page helpers (main page and Sponsors page): highlight the nav link of the section in view, mark
// important dates as passed once their AoE deadline is over, draw the wave
// dividers between sections, and fade content in as it scrolls into view.

(function () {
  // ---- scroll highlight ----------------------------------------------------
  const pairs = [...document.querySelectorAll('.nav ul a[href^="#"]')]
    .map(a => [a, document.getElementById(a.getAttribute("href").slice(1))])
    .filter(([, s]) => s);
  if (pairs.length) {
    const nav = document.getElementById("nav");
    let ticking = false;
    function update() {
      ticking = false;
      const line = (nav ? nav.offsetHeight : 0) + 80;
      let current = null;
      for (const [a, s] of pairs) if (s.getBoundingClientRect().top <= line) current = a;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = pairs[pairs.length - 1][0];
      for (const [a] of pairs) {
        if (a === current) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    }
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // ---- important dates -----------------------------------------------------
  // data-until="YYYY-MM-DD": the row is over at 11:59 PM AoE (UTC-12) that day.
  const now = Date.now();
  document.querySelectorAll("[data-until]").forEach(row => {
    const end = Date.parse(row.dataset.until + "T23:59:59-12:00");
    if (now <= end) return;
    row.classList.add("past");
    const tag = document.createElement("span");
    tag.className = "passed";
    tag.textContent = "Passed";
    row.lastElementChild.append(" ", tag);
  });

  // Highlight the current stage: the first date that is not over yet.
  const current = [...document.querySelectorAll(".dates [data-until]")].find(row => !row.classList.contains("past"));
  if (current) {
    current.classList.add("current");
    const tag = document.createElement("span");
    tag.className = "now-tag";
    tag.textContent = "Current stage";
    current.firstElementChild.append(" ", tag);
  }
  // ---- wave dividers ---------------------------------------------------------
  // A faint trace on each boundary between sections. It starts as a clean
  // lab-style signal near the top of the page and picks up more noise further
  // down, echoing "in the lab" -> "in the wild".
  const sections = [...document.querySelectorAll("main > section + section")];
  if (sections.length) {
    const W = 1200, H = 22, mid = H / 2;
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    sections.forEach((sec, i) => {
      const wild = sections.length > 1 ? i / (sections.length - 1) : 0;
      let d = "", smooth = 0;
      for (let x = 0; x <= W; x += 6) {
        smooth = smooth * 0.6 + rand() * 0.4;
        const clean = Math.sin(x / 38) * 2.2 + Math.sin(x / 97 + i) * 1.4;
        const y = mid + clean * (1 - 0.4 * wild) + smooth * 7 * wild + rand() * 1.5 * wild * wild;
        d += (x ? " L" : "M") + x + " " + y.toFixed(1);
      }
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "section-wave");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
      sec.prepend(svg);
    });
    document.documentElement.classList.add("has-dividers");
  }

  // ---- reveal on scroll ------------------------------------------------------
  // Cards and list items fade up as they enter the viewport, staggered within
  // each group. Skipped when the visitor prefers reduced motion.
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = document.querySelectorAll(
      ".theme, .topic, .award, .person, .dates li, .tracks > li, .schedule tbody tr"
    );
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (!e.isIntersecting) continue; else {
        const el = e.target;
        el.classList.add("in");
        io.unobserve(el);
        // Once faded in, drop the reveal classes so the element's own hover
        // transitions are not held back by the stagger delay.
        el.addEventListener("transitionend", () => { el.classList.remove("reveal", "in"); el.style.removeProperty("--i"); }, { once: true });
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.1 });
    items.forEach(el => {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty("--i", Math.min(i, 8));
      el.classList.add("reveal");
      io.observe(el);
    });
  }
})();
