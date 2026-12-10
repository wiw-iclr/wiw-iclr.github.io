// ---------------------------------------------------------------------------
// People shown on the site. To add a photo, drop a square image into
// img/people/ named after the `photo` field (e.g. img/people/zikang-leng.jpg).
// Until the file exists, an initials avatar is shown instead.
// `face` is [centre x, centre y, width] of the face in the photo, as fractions
// of the image (measured with a face detector). The photo is shifted and
// zoomed so that every face sits in the middle of its circle at a similar size.
// Optional `zoom` overrides the automatic zoom (1 = whole photo) and `shift`
// ([x, y], fractions of the circle) nudges the photo, e.g. [-0.04, 0] moves it left.
// ---------------------------------------------------------------------------

const SPEAKERS = [
  { name: "Sharanya Arcot Desai", affil: "Samsung Research America", photo: "sharanya-desai.jpg", face: [0.544, 0.519, 0.436], url: "https://scholar.google.com/citations?user=G3pc6wUAAAAJ&hl=en" },
  { name: "Mayank Goel", affil: "Carnegie Mellon University", photo: "mayank-goel.jpg", face: [0.648, 0.558, 0.376], zoom: 1.2, url: "http://www.mayankgoel.com/" },
  { name: "Lorena Qendro", affil: "Nokia Bell Labs", photo: "lorena-qendro.jpg", face: [0.499, 0.47, 0.419], url: "https://lorenaqendro.github.io/" },
  { name: "Lili Qiu", affil: "The University of Texas at Austin", photo: "lili-qiu.jpg", face: [0.514, 0.438, 0.418], url: "https://www.cs.utexas.edu/~lili/" },
  { name: "Dimitris Spathis", affil: "Google Health Research & University of Cambridge", photo: "dimitris-spathis.jpg", face: [0.498, 0.472, 0.418], url: "https://dispathis.com/" },
];

const ORGANIZERS = [
  { name: "Zikang Leng", affil: "Georgia Institute of Technology", photo: "zikang-leng.jpg", face: [0.496, 0.452, 0.308], url: "https://zikangleng.github.io/" },
  { name: "Yingtian Shi", affil: "Georgia Institute of Technology", photo: "yingtian-shi.jpg", face: [0.472, 0.495, 0.436], zoom: 1.12, url: "https://shiyt0313.github.io/" },
  { name: "Marius Bock", affil: "University of Bonn / Lamarr Institute", photo: "marius-bock.jpg", face: [0.595, 0.473, 0.382], zoom: 1.08, url: "https://mariusbock.github.io/" },
  { name: "Vitor Fortes Rey", affil: "German Research Center for Artificial Intelligence (DFKI)", photo: "vitor-fortes-rey.jpg", face: [0.491, 0.551, 0.407], url: "https://scholar.google.com/citations?user=rjJwgO0AAAAJ&hl=en" },
  { name: "Hyungjun Yoon", affil: "KAIST", photo: "hyungjun-yoon.jpg", face: [0.461, 0.586, 0.47], zoom: 1.06, shift: [-0.04, 0], url: "https://hjyoon.com/" },
];

const ADVISORS = [
  { name: "Thomas Ploetz", affil: "Georgia Institute of Technology", photo: "thomas-ploetz.jpg", face: [0.479, 0.568, 0.386], url: "https://cba.gatech.edu/people/thomas_ploetz/" },
  { name: "Sung-Ju Lee", affil: "KAIST", photo: "sung-ju-lee.jpg", face: [0.545, 0.485, 0.38], zoom: 1, url: "https://sites.google.com/site/wewantsj/" },
  { name: "Paul Lukowicz", affil: "DFKI / RPTU Kaiserslautern-Landau", photo: "paul-lukowicz.jpg", face: [0.52, 0.496, 0.452], url: "https://www.dfki.de/en/web/about-us/employee/person/palu01" },
];

function initials(name) {
  const parts = name.split(/\s+/).filter(Boolean);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

// Zoom (never below 1, so the photo always fills the circle) and shift so the
// face is centred and about FACE_W wide.
const FACE_W = 0.42, FACE_Y = 0.47;
function faceTransform([cx, cy, w], zoom, [sx, sy] = [0, 0]) {
  const dx = cx - 0.5, dy = cy - FACE_Y;
  let k = Math.max(1, FACE_W / w, 1 / (1 - 2 * Math.abs(dx)), 1 / (1 - 2 * Math.abs(cy - 0.5)));
  k = Math.min(k, 1.8);
  if (zoom) k = Math.max(1, zoom);  // per-person override; centring then goes as far as the zoom allows
  const room = (k - 1) / 2, clamp = v => Math.max(-room, Math.min(room, v));
  const tx = clamp(sx - k * dx), ty = clamp(sy + (FACE_Y - 0.5) - k * (cy - 0.5));
  return `translate(${(tx * 100).toFixed(1)}%, ${(ty * 100).toFixed(1)}%) scale(${k.toFixed(3)})`;
}

function personCard(p) {
  const card = document.createElement(p.url ? "a" : "div");
  card.className = "person";
  if (p.url) { card.href = p.url; card.target = "_blank"; card.rel = "noopener"; }

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = initials(p.name);

  const img = new Image();
  img.alt = "";
  img.onload = () => { avatar.textContent = ""; avatar.appendChild(img); };
  img.src = "img/people/" + p.photo;
  if (p.face) img.style.transform = faceTransform(p.face, p.zoom, p.shift);

  const name = document.createElement("div");
  name.className = "person-name";
  name.textContent = p.name;
  const affil = document.createElement("div");
  affil.className = "person-affil";
  affil.textContent = p.affil;

  card.append(avatar, name, affil);
  return card;
}

function render(id, list) {
  const el = document.getElementById(id);
  if (el) list.forEach(p => el.appendChild(personCard(p)));
}

render("speaker-grid", SPEAKERS);
render("organizer-grid", ORGANIZERS);
render("advisor-grid", ADVISORS);
