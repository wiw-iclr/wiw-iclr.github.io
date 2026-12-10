# Wearable Intelligence in the Wild (WIW) — ICLR 2027 Workshop

Static website for the WIW workshop. No build step: GitHub Pages serves `index.html` directly.

## Editing
- **Text, dates, schedule, CFP:** `index.html`
- **Speakers / organizers / advisory board:** `js/people.js`
- **Styles / colours:** `css/style.css`
- **Hero sensor-trace animation:** `js/trace.js`
- **Favicon:** `img/favicon.svg`
- **Hero background photo:** `img/hero-sf.jpg` ("Golden Gate Bridge, San Francisco and Sutro Tower" by Brocken Inaglory, Wikimedia Commons, CC BY-SA 3.0; credited in the footer)
- **Nav highlighting, passed dates, current-stage tag, wave dividers between sections and the scroll fade-in:** `js/site.js` (dates use each item's `data-until`). The small trace above each section title is pure CSS (`--mark-w` in `css/style.css`)
- **Sponsors page:** `sponsors.html` (tiers table; prices in the header row, one row per benefit)
- **Day/night mode:** night colours are the `[data-theme="dark"]` block at the top of `css/style.css` (kept in sync with the `prefers-color-scheme` block below it); the toggle is `js/theme.js`
- **After editing CSS or JS:** bump the `?v=` number on its link in `index.html` (and in `sponsors.html`, which loads the same CSS, `theme.js` and `site.js`) so browsers fetch the new file instead of a saved copy

## Photos
Drop square headshots into `img/people/` using the filename in each person's `photo`
field in `js/people.js` (e.g. `img/people/zikang-leng.jpg`). Until a file exists, an
initials avatar is shown. Optional fields: `face: [x, y, width]` (the face's centre and width as
fractions of the photo) centres and sizes the face in the circle, `zoom` overrides the
automatic zoom (1 = whole photo), and `shift: [x, y]` nudges the photo inside the circle
(fractions of its size; negative x moves it left).

## Placeholders to fill in
Still to fill in on `index.html`: the OpenReview link (`class="tbd"`), the ICLR 2027
template link (currently iclr.cc), and the workshop date and room. The reviewer sign-up form is a
Google Form owned by wiw.iclr2027@gmail.com, linked in the "Call for reviewers" section.

## Preview locally
```
python -m http.server 8000
```
then open http://localhost:8000
