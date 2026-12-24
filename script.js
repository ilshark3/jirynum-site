const anglais = document.documentElement.lang === "en";
const themesEn = { "Encre": "Ink", "Forêt": "Forest", "Océan": "Ocean", "Prune": "Plum", "Braise": "Ember", "Minuit": "Midnight", "Café": "Coffee", "Ardoise": "Slate", "Cerise": "Cherry", "Papier": "Paper", "Lin": "Linen", "Sable": "Sand", "Menthe": "Mint", "Ciel": "Sky", "Rose poudré": "Powder pink", "Lavande": "Lavender" };
const palette = document.getElementById("palette");

// La nouvelle couleur se répand depuis l'endroit cliqué
let onde;
function choisir(nom, e) {
  const racine = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion:reduce)").matches) appliquer(nom);
  else {
    const c = e.currentTarget.getBoundingClientRect();
    // Au clavier, un clic n'a pas de position : on part du centre du bouton
    const x = e.detail ? e.clientX : c.x + c.width / 2, y = e.detail ? e.clientY : c.y + c.height / 2;
    racine.style.setProperty("--x", `${x}px`);
    racine.style.setProperty("--y", `${y}px`);
    racine.style.setProperty("--r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    racine.classList.add("teinte");
    const t = onde = document.startViewTransition(() => appliquer(nom));
    t.ready.catch(() => {});
    t.finished.finally(() => { if (t === onde) racine.classList.remove("teinte"); });
  }
  try { localStorage.theme = nom; } catch {}
}
function auHasard(e) {
  const fond = document.documentElement.style.getPropertyValue("--fond");
  const autres = Object.keys(themes).filter(n => themes[n][0] !== fond);
  choisir(autres[Math.floor(Math.random() * autres.length)], e);
}

if (palette) for (const [nom, c] of Object.entries(themes)) {
  const b = document.createElement("button");
  // L'emblème de Jirynum, dans les couleurs du thème
  b.innerHTML = `<svg viewBox="0 0 168 84" aria-hidden="true" style="background:${c[2]}"><circle cx="122" cy="26" r="9" fill="${c[5]}"/><path d="m22 84 38-50 25 31 13-15 37 34z" fill="${c[3]}"/></svg>`;
  b.style.background = c[0];
  b.style.color = c[3];
  b.dataset.nom = nom;
  b.setAttribute("aria-pressed", c[0] === document.documentElement.style.getPropertyValue("--fond"));
  b.append(anglais && themesEn[nom] || nom);
  b.onclick = e => choisir(nom, e);
  palette.append(b);
}
if (palette) {
  const b = document.createElement("button");
  b.className = "hasard";
  b.textContent = anglais ? "Random" : "Au hasard";
  b.onclick = auHasard;
  palette.append(b);
}
// Un clic sur l'emblème change aussi les couleurs
const secouer = document.querySelector(".secouer");
if (secouer) secouer.onclick = auHasard;

// Aperçus : chaque onglet montre une capture et applique son thème
const vue = document.getElementById("vue");
if (vue) {
  const onglets = [...document.getElementById("onglets").children];
  let actuel = 0;
  const montrer = i => {
    actuel = (i + onglets.length) % onglets.length;
    const o = onglets[actuel];
    onglets.forEach(b => b.setAttribute("aria-pressed", b === o));
    vue.src = vue.src.replace(/[^/]+$/, `${o.dataset.img}.webp`);
    vue.alt = o.dataset.alt;
    appliquer(o.dataset.theme);
  };
  onglets.forEach((o, i) => o.onclick = () => montrer(i));
  document.getElementById("prec").onclick = () => montrer(actuel - 1);
  // Au doigt, on glisse d'un aperçu à l'autre
  let depart = null;
  vue.addEventListener("touchstart", e => { depart = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  vue.addEventListener("touchend", e => {
    if (!depart) return;
    const x = e.changedTouches[0].clientX - depart.clientX, y = e.changedTouches[0].clientY - depart.clientY;
    if (Math.abs(x) > 40 && Math.abs(x) > 2 * Math.abs(y)) montrer(actuel + (x < 0 ? 1 : -1));
  });
  document.getElementById("suiv").onclick = () => montrer(actuel + 1);
}

// Clavier : s'allume au survol d'un raccourci, ou avec les vraies touches du visiteur
const clavier = document.getElementById("clavier");
if (clavier) {
  // « touche:largeur » ; les noms sont ceux de data-touches
  const rangs = (anglais
    ? ["Échap:1.2 1 2 3 4 5 6 7 8 9 0 - = Retour:1.8", "Tab:1.6 Q W E R T Y U I O P [ ] \\:1.4", "Verr:1.9 A S D F G H J K L ; ' Entrée:2.1", "Maj:2.5 Z X C V B N M , . / Maj:2.5"]
    : ["Échap:1.2 & é \" ' ( - è _ ç à ) = Retour:1.8", "Tab:1.6 A Z E R T Y U I O P ^ $ *:1.4", "Verr:1.9 Q S D F G H J K L M ù Entrée:2.1", "Maj:2.5 W X C V B N , ; : ! Maj:2.5"])
    .concat("Ctrl:1.5 Super:1.6 Alt:1.3 Espace:5.7 Alt:1.3 Ctrl:1.5 ← →");
  const noms = anglais ? { "Échap": "Esc", "Verr": "Caps", "Maj": "Shift", "Entrée": "↵", "Retour": "⌫", "Espace": "" } : { "Échap": "Esc", "Entrée": "↵", "Retour": "⌫", "Espace": "" };
  const lignes = [...document.querySelectorAll("[data-touches]")];
  const utiles = new Set(lignes.flatMap(l => l.dataset.touches.split(" ")));
  const touches = {};
  for (const rang of rangs) {
    const d = document.createElement("div");
    d.className = "rang";
    for (const t of rang.split(" ")) {
      const [, nom, largeur] = t.match(/^(.+?)(?::([\d.]+))?$/);
      const b = document.createElement("b");
      b.textContent = noms[nom] ?? nom;
      if (largeur) b.style.flexGrow = largeur;
      if (utiles.has(nom)) b.className = "utile";
      (touches[nom] ??= []).push(b);
      d.append(b);
    }
    clavier.append(d);
  }
  const allumer = (nom, oui) => touches[nom]?.forEach(b => b.classList.toggle("allume", oui));
  let active;
  const eteindre = () => {
    Object.keys(touches).forEach(n => allumer(n, false));
    active?.classList.remove("actif");
    active = null;
  };
  // Une seule touche Ctrl, Maj ou Alt suffit pour montrer un raccourci
  const montrer = l => { eteindre(); active = l; l.classList.add("actif"); l.dataset.touches.split(" ").forEach(n => touches[n]?.[0].classList.add("allume")); };
  for (const l of lignes) l.onpointerenter = l.onfocus = l.onclick = () => montrer(l);
  // Le premier raccourci est montré d'office, le dernier survolé reste allumé
  montrer(lignes[0]);
  const reelles = { Control: "Ctrl", Shift: "Maj", Alt: "Alt", AltGraph: "Alt", Meta: "Super", Enter: "Entrée", Escape: "Échap", Backspace: "Retour", " ": "Espace", CapsLock: "Verr", ArrowLeft: "←", ArrowRight: "→" };
  const nomDe = e => reelles[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key);
  addEventListener("keydown", e => { if (active) eteindre(); allumer(nomDe(e), true); });
  addEventListener("keyup", e => allumer(nomDe(e), false));
  addEventListener("blur", eteindre);
}

const copier = document.getElementById("copier");
if (copier) copier.onclick = async () => {
  const texte = copier.textContent;
  try {
    await navigator.clipboard.writeText(document.getElementById("commande").textContent);
    copier.textContent = anglais ? "Copied" : "Copié";
    setTimeout(() => { copier.textContent = texte; }, 1600);
  } catch { getSelection().selectAllChildren(document.getElementById("commande")); }
};

const api = "https://api.github.com/repos/ilshark3/jirynum-app/releases";
const lire = url => fetch(url).then(r => r.ok ? r.json() : Promise.reject(r.status));

// Boutons « Télécharger » : lien direct vers l'exe de la dernière version, avec la même règle de nom que l'app (Setup.cs).
// Si GitHub ne répond pas, ils gardent le lien vers la page des versions.
if (document.querySelector(".telecharger")) lire(api + "/latest")
  .then(v => {
    const voulus = ["jirynum.exe", `jirynum-${v.tag_name.replace(/^v/i, "")}.exe`.toLowerCase()];
    const exe = v.assets.find(a => voulus.includes(a.name.toLowerCase()));
    const mention = document.querySelector(".version");
    if (mention) {
      const date = new Date(v.published_at).toLocaleDateString(anglais ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });
      const taille = exe && `${(exe.size / 1048576).toLocaleString(anglais ? "en-US" : "fr-FR", { maximumFractionDigits: exe.size < 1e7 ? 1 : 0 })} ${anglais ? "MB" : "Mo"}`;
      mention.textContent = [`Version ${v.tag_name.replace(/^v/i, "")}`, date, taille].filter(Boolean).join(" · ");
    }
    if (!exe) return;
    for (const b of document.querySelectorAll(".telecharger")) {
      b.href = exe.browser_download_url;
      b.title = `Version ${v.tag_name}`;
    }
  })
  .catch(() => { document.querySelector(".version")?.remove(); });

// Page Nouveautés : notes de version GitHub, affichées en texte simple (titres, listes, paragraphes)
function element(nom, texte, classe) {
  const e = document.createElement(nom);
  if (texte) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
}
function notes(md) {
  const bloc = document.createDocumentFragment();
  let liste = null;
  for (const brut of (md || "").replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    const t = brut.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|`/g, "").trim();
    const puce = t.match(/^(?:[-*+]|\d+\.)\s+(.*)/);
    if (puce) {
      if (!liste) bloc.append(liste = element("ul"));
      liste.append(element("li", puce[1]));
      continue;
    }
    liste = null;
    if (!t || /^-{3,}$/.test(t)) continue;
    const titre = t.match(/^#+\s+(.*)/);
    bloc.append(titre ? element("h3", titre[1]) : element("p", t));
  }
  return bloc;
}
const versions = document.getElementById("versions");
if (versions) lire(api + "?per_page=30")
  .then(liste => {
    const publiees = liste.filter(v => !v.draft);
    if (!publiees.length) throw 0;
    versions.replaceChildren(...publiees.map((v, i) => {
      const a = element("article");
      const date = element("time", new Date(v.published_at).toLocaleDateString(anglais ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }));
      date.dateTime = v.published_at;
      const lien = element("a", anglais ? "View on GitHub" : "Voir sur GitHub");
      lien.href = v.html_url;
      const corps = notes(v.body);
      const titre = element("h2", `Version ${v.tag_name.replace(/^v/i, "")}`);
      if (!i) titre.append(element("span", anglais ? "Latest" : "La plus récente", "badge"));
      a.append(titre, date, corps.childNodes.length ? corps : element("p", anglais ? "No notes for this version." : "Pas de notes pour cette version."), lien);
      return a;
    }));
  })
  .catch(() => {
    const p = element("p", anglais ? "Can't load the versions right now. " : "Impossible de charger les versions pour le moment. ", "note");
    const lien = element("a", anglais ? "See them on GitHub" : "Les voir sur GitHub");
    lien.href = "https://github.com/ilshark3/jirynum-app/releases";
    p.append(lien);
    versions.replaceChildren(p);
  });

// Le lien « C'est expliqué ici » ouvre la réponse
function ouvrir() {
  const cible = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (cible?.tagName === "DETAILS") cible.open = true;
}
addEventListener("hashchange", ouvrir);
for (const a of document.querySelectorAll('a[href="#smartscreen"]')) a.addEventListener("click", () => { document.getElementById("smartscreen").open = true; });
ouvrir();
