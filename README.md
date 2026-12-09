# Wearable Intelligence in the Wild (WIW) — ICLR 2027 Workshop

Static website for the WIW workshop. No build step: GitHub Pages serves `index.html` directly.

## Editing
- **Text, dates, schedule, CFP:** `index.html`
- **Speakers / organizers / advisory board:** `js/people.js`
- **Styles / colours:** `css/style.css`
- **Hero sensor-trace animation:** `js/trace.js`
- **Sponsors page:** `sponsors.html`; the tiers image is `img/sponsorship_tiers.png` (its text is repeated in the image `alt` for screen readers, so update both)
- **Day/night mode:** night colours are the `[data-theme="dark"]` block at the top of `css/style.css` (kept in sync with the `prefers-color-scheme` block below it); the toggle is `js/theme.js`
- **After editing CSS or JS:** bump the `?v=` number on its link in `index.html` so browsers fetch the new file instead of a saved copy

## Photos
Drop square headshots into `img/people/` using the filename in each person's `photo`
field in `js/people.js` (e.g. `img/people/zikang-leng.jpg`). Until a file exists, an
initials avatar is shown.

## Placeholders to fill in
Search `index.html` for `class="tbd"` and `TBA`: OpenReview link,
workshop date/room, reviewer sign-up form.

## Preview locally
```
python -m http.server 8000
```
then open http://localhost:8000
