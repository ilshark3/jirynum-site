// Mini-démo de la galerie. Les fonds sont dessinés ici en SVG ; les dimensions des styles viennent de l'appli (Overlay.cs).
(() => {
const scene = document.getElementById("scene");
if (!scene) return;

// Largeur et hauteur du centre, puis des côtés, écart, inclinaison, relevé, arrondi
const styles = {
  Arc: [640, 360, 200, 340, 16, -9, 0, 14],
  Bandes: [560, 320, 60, 320, 10, 0, 0, 6],
  Cartes: [600, 338, 420, 236, -90, 0, 50, 22],
};

const W = 1600, H = 900;
const hasard = n => () => (n = (n * 16807) % 2147483647) / 2147483647;      // toujours le même dessin pour un même nombre
const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const etoiles = (r, n, c) => suite(n, () => `<circle cx="${r() * W | 0}" cy="${r() * H * .7 | 0}" r="${(1 + r() * 2.6).toFixed(1)}" fill="${c}" opacity="${(.35 + r() * .6).toFixed(2)}"/>`);
const astre = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
function cretes(r, y, haut, pas, c) {
  let d = `M-50 ${H}V${y}`;
  for (let x = -50, monte = true; x < W + pas; x += pas * (.6 + r() * .7), monte = !monte) d += `L${x | 0} ${(monte ? y - haut * (.45 + r() * .55) : y + r() * haut * .2) | 0}`;
  return `<path d="${d}V${H}z" fill="${c}"/>`;
}
function onde(y, amp, dec, c) {
  let d = `M0 ${H}V${y}`;
  for (let x = 0; x <= W; x += 40) d += `L${x} ${(y + Math.sin(x / 260 + dec) * amp + Math.sin(x / 130 + dec * 2) * amp * .25).toFixed(1)}`;
  return `<path d="${d}V${H}z" fill="${c}"/>`;
}
const dessins = {
  montagnes: (r, c) => astre(1130, 300, 95, c[5]) + cretes(r, 600, 300, 210, c[2]) + cretes(r, 720, 230, 170, c[3]) + cretes(r, 840, 170, 130, c[4]),
  dunes: (r, c) => astre(420, 280, 120, c[5]) + onde(560, 60, .4, c[2]) + onde(670, 75, 2.2, c[3]) + onde(790, 55, 4, c[4]),
  mer: (r, c) => astre(800, 500, 170, c[5]) + `<path d="M0 500h${W}v400H0z" fill="${c[2]}"/>` + suite(9, i => `<rect x="${800 - 150 + i * 9 - r() * 40 | 0}" y="${525 + i * 38}" width="${300 - i * 18 + r() * 80 | 0}" height="9" rx="4.5" fill="${c[5]}" opacity="${(.85 - i * .08).toFixed(2)}"/>`) + cretes(r, 505, 90, 150, c[3]).replace(`V${H}z`, "V505z").replace(`M-50 ${H}`, "M-50 505"),
  foret: (r, c) => etoiles(r, 60, c[5]) + astre(1200, 220, 70, c[5]) + [[610, 150, c[2]], [730, 210, c[3]], [880, 290, c[4]]].map(([y, h, f]) => `<path d="M0 ${y - 40}h${W}v${H}H0z" fill="${f}"/>` + suite(26, i => { const x = i * 64 + r() * 40 - 20, t = h * (.6 + r() * .5); return `<path d="M${x | 0} ${y | 0}l${t * .28 | 0} 0-${t * .28 | 0}-${t | 0}-${t * .28 | 0} ${t | 0}z" fill="${f}"/>`; })).join(""),
  planete: (r, c) => etoiles(r, 150, c[5]) + `<g transform="rotate(-18 800 450)"><ellipse cx="800" cy="450" rx="480" ry="92" fill="none" stroke="${c[3]}" stroke-width="26"/><circle cx="800" cy="450" r="240" fill="${c[2]}"/><path d="M562 420q238 90 476 0v60q-238 90-476 0z" fill="${c[4]}"/><path d="M320 450a480 92 0 0 0 960 0" fill="none" stroke="${c[3]}" stroke-width="26"/></g>`,
  ville: (r, c) => etoiles(r, 70, c[5]) + astre(1180, 230, 85, c[5]) + [[300, c[2]], [230, c[3]], [150, c[4]]].map(([b, f], k) => suite(20, i => { const h = b + r() * 260, x = i * 84 - 20; return `<path d="M${x} ${H - h | 0}h78v${H}h-78z" fill="${f}"/>` + (k ? suite(7, j => r() > .5 ? `<rect x="${x + 14 + (j % 2) * 30}" y="${H - h + 24 + j * 24 | 0}" width="16" height="12" fill="${c[5]}" opacity=".8"/>` : "") : ""); })).join(""),
  vagues: (r, c) => suite(7, i => onde(230 + i * 100, 70, i * 1.3, c[2 + i % 3])) + astre(1250, 150, 60, c[5]),
};
// Nom, dessin, couleurs (ciel haut, ciel bas, trois plans, lumière), thème du site
const fonds = [
  ["Dunes au matin", "dunes", ["#F6D9B8", "#FBEFDC", "#E3B079", "#C98B52", "#9A5B13", "#FFF8EA"], "Sable"],
  ["Nuit sur la ville", "ville", ["#0C0E16", "#2E3568", "#28305C", "#1B2145", "#10142C", "#FFDf9A"], "Minuit"],
  ["Forêt boréale", "foret", ["#10241C", "#3F7D63", "#2C5F49", "#1D4334", "#0F261D", "#E9F6DC"], "Forêt"],
  ["Vagues mauves", "vagues", ["#2A1838", "#5A3373", "#8E5BB0", "#6B3F8C", "#C79BE0", "#F6E4FF"], "Prune"],
  ["Crêtes roses", "montagnes", ["#4A1830", "#F27B97", "#B8486A", "#7C2A48", "#3D1426", "#FFE3D6"], "Cerise"],
  ["Coucher de soleil", "mer", ["#3A1C2B", "#F08A5D", "#5A2A34", "#33161F", "#2B201A", "#FFD08A"], "Braise"],
  ["Géante bleue", "planete", ["#070B12", "#14263A", "#3E8FB0", "#BFE6EE", "#5CC2D6", "#E2ECF0"], "Océan"],
  ["Matin clair", "montagnes", ["#BFDcF5", "#F4FAFF", "#9CC2E6", "#5E93CC", "#1E62B8", "#FFFFFF"], "Ciel"],
  ["Collines vertes", "dunes", ["#CDEBDC", "#F5FCF8", "#8CCBA8", "#4FA377", "#1F7A4D", "#FFFDE8"], "Menthe"],
].map(([nom, dessin, c, theme], i) => ({
  nom, theme,
  url: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><linearGradient id="g" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset=".75" stop-color="${c[1]}"/></linearGradient><path fill="url(#g)" d="M0 0h${W}v${H}H0z"/>${dessins[dessin](hasard(i * 97 + 11), c)}</svg>`),
}));

const legende = document.getElementById("legende");
const boutons = [...document.getElementById("styles").children];
let style = "Arc", choisi = 4, fond = null, minuteur;

const image = url => { const i = new Image(); i.src = url; i.alt = ""; i.draggable = false; return i; };
const cartes = fonds.map(f => {
  const d = document.createElement("div");
  d.className = "fond";
  d.append(image(f.url));
  scene.append(d);
  return d;
});

function placer() {
  const [w0, h0, sw, sh, ecart, pente, releve, rayon] = styles[style];
  const k = Math.max(scene.clientWidth / 1500, .42);
  const larg = i => (i === choisi ? w0 : sw) * k;
  let x = scene.clientWidth / 2 - larg(choisi) / 2;
  for (let i = 0; i < choisi; i++) x -= larg(i) + ecart * k;
  cartes.forEach((d, i) => {
    const w = larg(i), h = (i === choisi ? h0 : sh) * k;
    Object.assign(d.style, {
      width: w + "px", height: h + "px", zIndex: 100 - Math.abs(i - choisi), borderRadius: rayon * k + "px",
      transform: `translate(${x}px, ${(scene.clientHeight - h) / 2 - (i === choisi ? 0 : releve * k)}px) skewX(${pente}deg)`,
    });
    // L'image reste droite dans une carte inclinée
    d.firstChild.style.transform = pente ? `skewX(${-pente}deg) scale(${1 + h * Math.tan(-pente * Math.PI / 180) / w})` : "";
    d.classList.toggle("choisi", i === choisi);
    x += w + ecart * k;
  });
  legende.textContent = fonds[choisi].nom;
}
function aller(i) {
  choisi = Math.max(0, Math.min(fonds.length - 1, i));
  placer();
}
function changerStyle(nom) {
  style = nom;
  boutons.forEach(b => b.setAttribute("aria-pressed", b.textContent === nom));
  placer();
}
function poserFond() {
  const nouveau = image(fonds[choisi].url);
  nouveau.className = "arriere";
  scene.prepend(nouveau);
  if (fond) { const vieux = fond; nouveau.after(vieux); vieux.classList.add("part"); setTimeout(() => vieux.remove(), 600); }
  fond = nouveau;
}
// Comme dans l'appli : le fond s'applique et la galerie s'efface un instant pour le montrer
function valider() {
  poserFond();
  appliquer(fonds[choisi].theme);
  scene.classList.add("montre");
  clearTimeout(minuteur);
  minuteur = setTimeout(() => scene.classList.remove("montre"), 1600);
}
function auHasard() {
  aller((choisi + 1 + Math.floor(Math.random() * (fonds.length - 1))) % fonds.length);
  valider();
}

scene.addEventListener("keydown", e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const action = { ArrowLeft: () => aller(choisi - 1), ArrowRight: () => aller(choisi + 1), Home: () => aller(0), End: () => aller(fonds.length - 1), Enter: valider }[e.key];
  if (action) { e.preventDefault(); action(); }
});
let depart = null;
scene.addEventListener("pointerdown", e => { depart = e.clientX; });
scene.addEventListener("pointerup", e => {
  if (depart === null) return;
  const dx = e.clientX - depart;
  depart = null;
  if (Math.abs(dx) > 30) return aller(choisi - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 160)));
  const i = cartes.indexOf(e.target.closest(".fond"));
  if (i === choisi) valider(); else if (i >= 0) aller(i);
});
scene.addEventListener("pointercancel", () => { depart = null; });
boutons.forEach(b => b.onclick = () => changerStyle(b.textContent));
document.getElementById("demo-prec").onclick = () => aller(choisi - 1);
document.getElementById("demo-suiv").onclick = () => aller(choisi + 1);
document.getElementById("demo-appliquer").onclick = valider;
document.getElementById("demo-hasard").onclick = auHasard;
new ResizeObserver(placer).observe(scene);
poserFond();
placer();
document.getElementById("demo").hidden = false;
})();
