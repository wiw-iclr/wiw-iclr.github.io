// ---------------------------------------------------------------------------
// People shown on the site. To add a photo, drop a square image into
// img/people/ named after the `photo` field (e.g. img/people/zikang-leng.jpg).
// Until the file exists, a coloured initials avatar is shown instead.
// ---------------------------------------------------------------------------

const SPEAKERS = [
  { name: "Sharanya Arcot Desai", affil: "Samsung Research America", photo: "sharanya-desai.jpg", url: "" },
  { name: "Mayank Goel", affil: "Carnegie Mellon University", photo: "mayank-goel.jpg", url: "" },
  { name: "Lorena Qendro", affil: "Nokia Bell Labs", photo: "lorena-qendro.jpg", url: "" },
  { name: "Lili Qiu", affil: "The University of Texas at Austin", photo: "lili-qiu.jpg", url: "" },
  { name: "Dimitris Spathis", affil: "Google Health Research & University of Cambridge", photo: "dimitris-spathis.jpg", url: "" },
];

const ORGANIZERS = [
  { name: "Zikang Leng", affil: "Georgia Institute of Technology", photo: "zikang-leng.jpg", url: "https://zikangleng.github.io/" },
  { name: "Yingtian Shi", affil: "Georgia Institute of Technology", photo: "yingtian-shi.jpg", url: "https://scholar.google.com/citations?user=8R-dDuMAAAAJ&hl=en" },
  { name: "Marius Bock", affil: "University of Bonn / Lamarr Institute", photo: "marius-bock.jpg", url: "https://mariusbock.github.io/" },
  { name: "Vitor Fortes Rey", affil: "German Research Center for Artificial Intelligence (DFKI)", photo: "vitor-fortes-rey.jpg", url: "https://scholar.google.com/citations?user=rjJwgO0AAAAJ&hl=en" },
  { name: "Hyungjun Yoon", affil: "KAIST", photo: "hyungjun-yoon.jpg", url: "https://hjyoon.com/" },
];

const ADVISORS = [
  { name: "Thomas Ploetz", affil: "Georgia Institute of Technology", photo: "thomas-ploetz.jpg", url: "https://cba.gatech.edu/people/thomas_ploetz/" },
  { name: "Sung-Ju Lee", affil: "KAIST", photo: "sung-ju-lee.jpg", url: "https://sites.google.com/site/wewantsj/" },
  { name: "Paul Lukowicz", affil: "DFKI / RPTU Kaiserslautern-Landau", photo: "paul-lukowicz.jpg", url: "https://www.dfki.de/en/web/about-us/employee/person/palu01" },
];

function initials(name) {
  const parts = name.split(/\s+/).filter(Boolean);
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function hue(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return 230 + (h % 90); // lavender → pink range, matching the site palette
}

function personCard(p) {
  const card = document.createElement(p.url ? "a" : "div");
  card.className = "person";
  if (p.url) { card.href = p.url; card.target = "_blank"; card.rel = "noopener"; }

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.style.setProperty("--h", hue(p.name));
  avatar.textContent = initials(p.name);

  const img = new Image();
  img.alt = p.name;
  img.onload = () => { avatar.textContent = ""; avatar.appendChild(img); avatar.classList.add("has-photo"); };
  img.src = "img/people/" + p.photo;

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
