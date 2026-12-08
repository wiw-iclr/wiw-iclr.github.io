// Day/night toggle. With no choice saved, the page follows the device setting
// (prefers-color-scheme). A click saves the opposite of what is showing.
(function () {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme || (media.matches ? "dark" : "light");

  function label() {
    const text = current() === "dark" ? "Switch to day mode" : "Switch to night mode";
    btn.setAttribute("aria-label", text);
    btn.title = text;
  }

  btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("wiw-theme", next); } catch (e) {}
    label();
  });
  media.addEventListener("change", label);
  label();
})();
