// Le bureau de démonstration : mêmes dessins et mêmes calculs que l'appli (Widgets.cs, Core.cs et Theme.cs de jirynum-app).
// L'image du visiteur est lue dans son navigateur, elle n'est jamais envoyée.
{
const bureau = document.getElementById("bureau"), ecran = bureau.querySelector(".ecran"), toile = ecran.querySelector("canvas"), svg = ecran.querySelector("svg");
const ici = id => document.getElementById(id);
const langue = anglais ? "en-US" : "fr-FR";
const pinceau = toile.getContext("2d", { willReadFrequently: true });
const [L, H] = matchMedia("(max-width:600px)").matches ? [720, 900] : [1600, 900];
const etroit = L < 1000;
toile.width = L; toile.height = H;
svg.setAttribute("viewBox", `0 0 ${L} ${H}`);
ecran.style.aspectRatio = `${L}/${H}`;

// ---------- Couleurs ----------
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
const melange = (a, b, f) => { const x = rvb(a), y = rvb(b); return hex(x.map((v, i) => v + (y[i] - v) * f)); };
const couleur = n => document.documentElement.style.getPropertyValue(n);
function tsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d < 1e-6) return [0, 0, l];
  const t = mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return [(t + 360) % 360, d / (1 - Math.abs(2 * l - 1)), l];
}
function deTsl(t, s, l) {
  const a = s * Math.min(l, 1 - l);
  return hex([0, 8, 4].map(n => { const k = (n + t / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }));
}
// Couleur vive la plus étendue, puis une seconde couleur assez différente (Core.Palette)
function teintes() {
  const c = document.createElement("canvas");
  c.width = 64; c.height = Math.max(1, Math.round(64 * H / L));
  const p = c.getContext("2d");
  p.drawImage(toile, 0, 0, c.width, c.height);
  const px = p.getImageData(0, 0, c.width, c.height).data, boites = new Map();
  for (let i = 0; i < px.length; i += 4) {
    const k = px[i] >> 5 << 6 | px[i + 1] >> 5 << 3 | px[i + 2] >> 5;
    let b = boites.get(k);
    if (!b) boites.set(k, b = [0, 0, 0, 0]);
    b[0]++; b[1] += px[i]; b[2] += px[i + 1]; b[3] += px[i + 2];
  }
  const moyenne = b => [b[1] / b[0], b[2] / b[0], b[3] / b[0]];
  const tri = [...boites.values()].sort((a, b) => b[0] - a[0]);
  let vive = tri[0], note = -1, satur = 0;
  for (const b of tri) {
    const m = moyenne(b), mx = Math.max(...m), s = mx < 1 ? 0 : (mx - Math.min(...m)) / mx, v = mx / 255;
    const n = Math.sqrt(b[0]) * s * Math.min(1, v * 2) * (v > .15 ? 1 : 0);
    if (n > note) { note = n; vive = b; satur = s; }
  }
  const une = moyenne(satur < .15 ? tri[0] : vive);
  const deux = tri.map(moyenne).find(m => Math.hypot(m[0] - une[0], m[1] - une[1], m[2] - une[2]) > 48) ?? une;
  return [une, deux];
}
// Les sept thèmes « couleurs du fond » : sombre, teinte des surfaces, profondeur, accent pris dans la seconde couleur (Theme.Tonal)
const variantes = { "Sombre": [1, .3, 0, 0], "Noir": [1, .12, -.06, 0], "Intense": [1, .8, 0, 0], "Duo sombre": [1, .3, 0, 1], "Clair": [0, .3, 0, 0], "Pastel": [0, .85, 0, 0], "Duo clair": [0, .3, 0, 1] };
const variantesEn = { "Sombre": "Dark", "Noir": "Black", "Intense": "Vivid", "Duo sombre": "Dark duo", "Clair": "Light", "Duo clair": "Light duo" };
function tonal([sombre, teinte, fond, duo], [une, deux]) {
  const [t, s] = tsl(une), n = Math.min(s, .5) * teinte, [ta, sa] = duo ? tsl(deux) : [t, s];
  const a = sa < .12 ? sa : Math.min(Math.max(sa, .35), .7);
  return sombre
    ? [deTsl(t, n, .085 + fond), deTsl(t, n, .115 + fond), deTsl(t, n, .17 + fond), deTsl(t, .1, .93), deTsl(t, .08, .68), deTsl(ta, a, .76)]
    : [deTsl(t, n, .955), deTsl(t, n, .985), deTsl(t, n, .9), deTsl(t, .15, .11), deTsl(t, .1, .37), deTsl(ta, a, .34)];
}

// ---------- Fond : l'image du visiteur, sinon le paysage du logo aux couleurs de la page ----------
let image = null;
function peindre() {
  if (image) {
    const k = Math.max(L / image.width, H / image.height), l = image.width * k, h = image.height * k;
    pinceau.fillStyle = "#000";
    pinceau.fillRect(0, 0, L, H);
    pinceau.drawImage(image, (L - l) / 2, (H - h) / 2, l, h);
    return;
  }
  const accent = couleur("--accent"), panneau = couleur("--panneau");
  const ciel = pinceau.createLinearGradient(0, 0, 0, H);
  ciel.addColorStop(0, panneau);
  ciel.addColorStop(1, melange(panneau, accent, .5));
  pinceau.fillStyle = ciel;
  pinceau.fillRect(0, 0, L, H);
  const sx = L * .62, sy = H * (etroit ? .62 : .47);
  for (const [r, f] of [[150, .16], [105, .24], [66, 1]]) {
    pinceau.globalAlpha = f;
    pinceau.fillStyle = accent;
    pinceau.beginPath(); pinceau.arc(sx, sy, r, 0, 7); pinceau.fill();
  }
  pinceau.globalAlpha = 1;
  // Crêtes de la plus lointaine à la plus proche, sommets arrondis comme dans le logo
  const cretes = [
    [.42, [[-.1, .86], [.13, .60], [.27, .74], [.46, .53], [.66, .77], [.86, .56], [1.1, .84]]],
    [.24, [[-.1, .80], [.05, .70], [.3, .92], [.56, .66], [.74, .85], [.93, .71], [1.1, .88]]],
    [.08, [[-.1, .95], [.2, .77], [.46, .97], [.8, .80], [1.1, .99]]]];
  for (const [f, pts] of cretes) {
    pinceau.fillStyle = melange(couleur("--fond"), accent, f);
    pinceau.beginPath();
    pinceau.moveTo(-.2 * L, H);
    pts.forEach(([x, y], i) => i < pts.length - 1 ? pinceau.arcTo(x * L, y * H, pts[i + 1][0] * L, pts[i + 1][1] * H, 34) : pinceau.lineTo(x * L, y * H));
    pinceau.lineTo(1.2 * L, H);
    pinceau.fill();
  }
}

// ---------- Zone calme (CalmMap) : moyenne et variance d'un rectangle en quatre lectures ----------
let carte;
function mesurer() {
  const l = 320, h = Math.round(l * H / L), c = document.createElement("canvas");
  c.width = l; c.height = h;
  const p = c.getContext("2d");
  p.drawImage(toile, 0, 0, l, h);
  const px = p.getImageData(0, 0, l, h).data, s = new Float64Array((l + 1) * (h + 1)), s2 = new Float64Array(s.length);
  for (let y = 0; y < h; y++) for (let x = 0, a = 0, b = 0; x < l; x++) {
    const o = (y * l + x) * 4, v = (px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114) / 255, i = (y + 1) * (l + 1) + x + 1;
    a += v; b += v * v;
    s[i] = s[i - l - 1] + a; s2[i] = s2[i - l - 1] + b;
  }
  const somme = (t, x0, y0, x1, y1) => t[y1 * (l + 1) + x1] - t[y0 * (l + 1) + x1] - t[y1 * (l + 1) + x0] + t[y0 * (l + 1) + x0];
  const k = L / l;
  carte = {
    moyenne(r) {
      const x0 = Math.min(Math.max(r.x / k | 0, 0), l - 1), y0 = Math.min(Math.max(r.y / k | 0, 0), h - 1);
      const x1 = Math.min(Math.max((r.x + r.l) / k | 0, x0 + 1), l), y1 = Math.min(Math.max((r.y + r.h) / k | 0, y0 + 1), h);
      return somme(s, x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0));
    },
    calme(rl, rh, pris) {
      const bord = 40, cl = rl / k | 0, ch = rh / k | 0;
      let mieux = Infinity, res = null;
      for (let y = Math.ceil(bord / k); y * k + rh <= H - bord; y += 2) for (let x = Math.ceil(bord / k); x * k + rl <= L - bord; x += 2) {
        const n = cl * ch, m = somme(s, x, y, x + cl, y + ch) / n, v = somme(s2, x, y, x + cl, y + ch) / n - m * m;
        if (v >= mieux - 1e-6) continue;
        const X = x * k, Y = y * k;
        if (pris.some(b => b.x < X + rl && X < b.x + b.l && b.y < Y + rh && Y < b.y + b.h)) continue;
        mieux = v; res = { x: X, y: Y };
      }
      return res;
    }
  };
}

// ---------- Widgets ----------
const NS = "http://www.w3.org/2000/svg";
const forme = (parent, nom, attrs = {}) => { const e = document.createElementNS(NS, nom); for (const a in attrs) e.setAttribute(a, attrs[a]); parent.append(e); return e; };
const widgets = {
  clock: { nom: ["Horloge", "Clock"], l: 520, h: 200, x: 0, y: 0, auto: true, fleur: false },
  bars: { nom: ["Barres musicales", "Music bars"], l: 640, h: 120, x: (L - 640) / 2, y: H - 160 },
  date: { nom: ["Date", "Date"], l: 320, h: 120, x: etroit ? 30 : L - 360, y: 40 },
  system: { nom: ["Processeur et mémoire", "Processor and memory"], l: 320, h: 160, x: etroit ? 370 : L - 360, y: etroit ? 40 : 176 },
};
for (const [id, w] of Object.entries(widgets)) {
  w.nom = w.nom[+anglais];
  w.montre = true;
  w.g = forme(svg, "g", { class: "widget", tabindex: 0, role: "img" });
  w.g.setAttribute("aria-label", w.nom + (anglais ? ", move it with the arrow keys" : ", se déplace avec les flèches"));
  w.zone = forme(w.g, "rect", { fill: "transparent" }); // tout le widget s'attrape, pas seulement ses traits
  w.d = forme(w.g, "g");
}
// Texte aussi grand que possible dans la boîte, calé sur la hauteur des capitales (WidgetView.Write)
function ecrire(parent, texte, x, y, l, h, classe, cote = "middle") {
  const t = forme(parent, "text", { class: classe, "text-anchor": cote, x: cote === "start" ? x : cote === "end" ? x + l : x + l / 2 });
  t.textContent = texte;
  const taille = 100 * h / 71;
  t.style.fontSize = taille + "px";
  const k = Math.min(1, l / (t.getComputedTextLength() || 1));
  t.style.fontSize = taille * k + "px";
  t.setAttribute("y", y + (h + h * k) / 2);
}
const usage = { cpu: 23, ram: 58 };
const dessins = {
  clock(w) {
    const n = new Date();
    if (w.fleur) {
      const r = w.h / 2, pts = [];
      for (let i = 0; i < 240; i++) { const a = i * Math.PI / 120, d = r * (.955 + .04 * Math.cos(12 * a)); pts.push(`${(r + d * Math.sin(a)).toFixed(1)} ${(r - d * Math.cos(a)).toFixed(1)}`); }
      forme(w.d, "path", { class: "w-carte", d: `M${pts.join("L")}Z` });
      const vers = (tour, d) => [r + d * r * Math.sin(tour * 2 * Math.PI), r - d * r * Math.cos(tour * 2 * Math.PI)];
      const aiguille = (tour, d, c) => { const [x2, y2] = vers(tour, d); forme(w.d, "line", { class: c, x1: r, y1: r, x2, y2, "stroke-width": r * .13 }); };
      aiguille((n.getHours() % 12 + n.getMinutes() / 60) / 12, .4, "w-heure");
      aiguille((n.getMinutes() + n.getSeconds() / 60) / 60, .62, "w-minute");
      const [cx, cy] = vers(n.getSeconds() / 60, .8);
      forme(w.d, "circle", { class: "w-seconde", cx, cy, r: r * .045 });
      return;
    }
    const c = w.x + w.l / 2, cote = etroit ? "middle" : c < L / 3 ? "start" : c > L * 2 / 3 ? "end" : "middle";
    ecrire(w.d, `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`, 0, w.h * .04, w.l, w.h * .66, "w-encre", cote);
    ecrire(w.d, n.toLocaleDateString(langue, { weekday: "long", day: "numeric", month: "long" }), 0, w.h * .83, w.l, w.h * .1, "w-encre", cote);
  },
  bars(w) {
    const n = Math.floor(w.l / 12), pas = w.l / n;
    w.barres = Array.from({ length: n }, (_, i) => forme(w.d, "rect", { class: "w-barre", x: i * pas + pas * .2, y: w.h - pas * .6, width: pas * .6, height: pas * .6, rx: pas * .3 }));
  },
  date(w) {
    const n = new Date(), p = w.h * .24, g = w.l * .34, h = w.h - 2 * p, x = g + p * .7, l = w.l - g - p * 1.7;
    forme(w.d, "rect", { class: "w-carte", width: w.l, height: w.h, rx: 19 });
    ecrire(w.d, n.getDate(), p, p, g - p, h, "w-jour");
    ecrire(w.d, n.toLocaleDateString(langue, { weekday: "long" }), x, p + h * .1, l, h * .34, "w-texte", "start");
    ecrire(w.d, n.toLocaleDateString(langue, { month: "long", year: "numeric" }), x, p + h * .68, l, h * .2, "w-texte2", "start");
  },
  system(w) {
    forme(w.d, "rect", { class: "w-carte", width: w.l, height: w.h, rx: 19 });
    [[usage.cpu, anglais ? "Processor" : "Processeur"], [usage.ram, anglais ? "Memory" : "Mémoire"]].forEach(([v, nom], i) => {
      const l = w.l / 2, r = Math.min(l * .34, w.h * .3), cx = i * l + l / 2, cy = w.h * .42, trait = r * .2;
      forme(w.d, "circle", { class: "w-piste", cx, cy, r, "stroke-width": trait });
      forme(w.d, "circle", { class: "w-anneau", cx, cy, r, "stroke-width": trait, pathLength: 100, "stroke-dasharray": `${v} 100`, transform: `rotate(-90 ${cx} ${cy})` });
      ecrire(w.d, v + (anglais ? "%" : " %"), cx - r * .62, cy - r * .17, r * 1.24, r * .34, "w-texte");
      ecrire(w.d, nom, i * l + 8, w.h * .83, l - 16, w.h * .065, "w-texte2");
    });
  },
};
function dessiner(id) { const w = widgets[id]; w.d.replaceChildren(); dessins[id](w); }
const borner = w => { w.x = Math.min(Math.max(w.x, 0), L - w.l); w.y = Math.min(Math.max(w.y, 0), H - w.h); };
// Encre claire sur une zone sombre, foncée sur une zone claire (Theme.Ink)
function poser(w) {
  w.zone.setAttribute("width", w.l); w.zone.setAttribute("height", w.h);
  w.g.style.transform = `translate(${w.x}px,${w.y}px)`;
  const [t, s] = tsl(rvb(couleur("--accent")));
  w.g.style.setProperty("--encre", deTsl(t, s, carte.moyenne(w) < .5 ? .86 : .18));
}
function placer() {
  for (const w of Object.values(widgets)) w.g.style.display = w.montre ? "" : "none";
  const h = widgets.clock;
  if (h.auto) Object.assign(h, carte.calme(h.l, h.h, Object.values(widgets).filter(w => w !== h && w.montre)) ?? {});
  Object.values(widgets).forEach(poser);
  dessiner("clock");
}
function rafraichir() { peindre(); mesurer(); placer(); }
Object.keys(widgets).forEach(id => dessiner(id));
rafraichir();
addEventListener("theme", rafraichir);

// Déplacer : à la souris (au doigt, on doit pouvoir faire défiler la page) ou avec les flèches
const autoBouton = ici("w-auto"), fleurBouton = ici("w-fleur");
const manuel = w => { if (w.auto) { w.auto = false; autoBouton.setAttribute("aria-pressed", false); } };
for (const [id, w] of Object.entries(widgets)) {
  let prise = null;
  w.g.onpointerdown = e => {
    if (e.pointerType === "touch" || e.button) return;
    e.preventDefault();
    const k = L / svg.getBoundingClientRect().width;
    prise = { k, x: w.x - e.clientX * k, y: w.y - e.clientY * k };
    w.g.setPointerCapture(e.pointerId);
    w.g.classList.add("tenu");
  };
  w.g.onpointermove = e => {
    if (!prise) return;
    manuel(w);
    w.x = prise.x + e.clientX * prise.k; w.y = prise.y + e.clientY * prise.k;
    borner(w); poser(w);
  };
  w.g.onlostpointercapture = () => { prise = null; w.g.classList.remove("tenu"); if (id === "clock") dessiner(id); };
  w.g.onkeydown = e => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!d) return;
    e.preventDefault();
    manuel(w);
    w.x += d[0]; w.y += d[1];
    borner(w); poser(w);
    if (id === "clock") dessiner(id);
  };
  const b = ici("w-" + id);
  b.onclick = () => { w.montre = !w.montre; b.setAttribute("aria-pressed", w.montre); placer(); };
}
autoBouton.onclick = () => { const h = widgets.clock; h.auto = !h.auto; autoBouton.setAttribute("aria-pressed", h.auto); placer(); };
fleurBouton.onclick = () => {
  const h = widgets.clock, cx = h.x + h.l / 2, cy = h.y + h.h / 2;
  h.fleur = !h.fleur;
  [h.l, h.h] = h.fleur ? [280, 280] : [520, 200];
  h.x = cx - h.l / 2; h.y = cy - h.h / 2;
  borner(h);
  fleurBouton.setAttribute("aria-pressed", h.fleur);
  placer();
};

// Heure, processeur et barres : seulement quand le bureau est à l'écran
let seconde, trame, vu = false;
const battre = () => {
  dessiner("clock");
  if (new Date().getSeconds() % 2) return;
  const flotter = (v, d, a, b) => Math.round(Math.min(Math.max(v + (Math.random() - .5) * d, a), b));
  usage.cpu = flotter(usage.cpu, 14, 8, 46); usage.ram = flotter(usage.ram, 4, 54, 63);
  dessiner("system");
};
const musique = t => {
  trame = requestAnimationFrame(musique);
  const w = widgets.bars, n = w.barres.length, base = w.l / n * .6;
  if (!w.montre) return;
  t /= 1000;
  const temps = Math.pow(1 - t * 1.8 % 1, 3);
  w.barres.forEach((b, i) => {
    const f = i / n, v = (.75 - .5 * f) * (.35 + .65 * temps * (1 - f) + .3 * Math.sin(t * 3.1 + i * .55) * Math.sin(t * 1.7 + i * .21) + .25 * Math.sin(t * 7.3 + i * 1.9) * f);
    const h = Math.max(base, Math.min(1, v) * w.h);
    b.setAttribute("height", h); b.setAttribute("y", w.h - h);
  });
};
new IntersectionObserver(([e]) => {
  if (e.isIntersecting === vu) return;
  vu = e.isIntersecting;
  clearInterval(seconde); cancelAnimationFrame(trame);
  if (!vu) return;
  dessiner("clock"); dessiner("date");
  seconde = setInterval(battre, 1000);
  if (anime) trame = requestAnimationFrame(musique);
}).observe(ecran);

// ---------- L'image du visiteur ----------
const fichier = ici("fichier"), nuances = ici("nuances"), message = ici("bureau-message"), retirer = ici("retirer");
let trouvees, avant;
const centre = { currentTarget: ecran, detail: 0 };
function nuancer(nom, e) {
  themes["Mon fond"] = tonal(variantes[nom], trouvees);
  try { localStorage.monTheme = JSON.stringify(themes["Mon fond"]); } catch {}
  for (const b of nuances.children) b.setAttribute("aria-pressed", b.dataset.nom === nom);
  choisir("Mon fond", e);
}
for (const nom of Object.keys(variantes)) {
  const b = document.createElement("button");
  b.dataset.nom = nom;
  b.append(document.createElement("i"), anglais && variantesEn[nom] || nom);
  b.onclick = e => nuancer(nom, e);
  nuances.append(b);
}
async function ouvrirImage(f) {
  if (!f) return;
  message.textContent = "";
  let lue;
  try { lue = await createImageBitmap(f); } catch {
    message.textContent = anglais ? "This file can't be read as an image. Try a JPG, PNG or WebP." : "Ce fichier ne s'ouvre pas comme une image. Essaie un JPG, un PNG ou un WebP.";
    return;
  }
  image?.close();
  image = lue;
  peindre();
  trouvees = teintes();
  const actuel = document.querySelector("#palette [aria-pressed=true]")?.dataset.nom;
  if (actuel) avant = actuel;
  for (const b of nuances.children) {
    const c = tonal(variantes[b.dataset.nom], trouvees);
    b.firstChild.style.cssText = `background:${c[0]};border-color:${c[5]}`;
  }
  nuances.hidden = retirer.hidden = false;
  nuancer("Sombre", centre);
}
ici("choisir-image").onclick = () => fichier.click();
fichier.onchange = () => { ouvrirImage(fichier.files[0]); fichier.value = ""; };
retirer.onclick = e => {
  image?.close(); image = null;
  nuances.hidden = retirer.hidden = true;
  ici("choisir-image").focus({ preventScroll: true });
  choisir(avant ?? document.documentElement.dataset.theme, e);
};
ecran.ondragover = e => { e.preventDefault(); ecran.classList.add("survol"); };
ecran.ondragleave = () => ecran.classList.remove("survol");
ecran.ondrop = e => { e.preventDefault(); ecran.classList.remove("survol"); ouvrirImage(e.dataTransfer.files[0]); };
}
