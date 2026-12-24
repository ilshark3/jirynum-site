// Thèmes fixes de Jirynum (Theme.cs) : fond, panneau, champ, texte, texte secondaire, accent
const themes = {
  "Graphite": ["#161618", "#1C1C1F", "#27272B", "#EDEDEF", "#A1A1A8", "#D9B86C"],
  "Encre": ["#11141A", "#171B22", "#212630", "#E6EAF0", "#98A2B3", "#8DB4F0"],
  "Forêt": ["#111613", "#171D19", "#212922", "#E4EDE6", "#9AAE9F", "#7FC79A"],
  "Océan": ["#0E1519", "#141C21", "#1D282E", "#E2ECF0", "#93A8B2", "#5CC2D6"],
  "Prune": ["#17121A", "#1E1722", "#2A202F", "#EEE6F1", "#AE9DB6", "#C79BE0"],
  "Braise": ["#18120F", "#1F1713", "#2B201A", "#F1E7E1", "#B5A196", "#F08A5D"],
  "Minuit": ["#0C0E16", "#12151F", "#1B1F2C", "#E3E6F2", "#959CB5", "#8C9AFF"],
  "Café": ["#15110E", "#1C1713", "#27201A", "#EDE4DA", "#AE9F8F", "#D4A373"],
  "Ardoise": ["#121417", "#181B1F", "#22262B", "#E5E8EC", "#9CA3AB", "#7FB2C9"],
  "Cerise": ["#170F12", "#1F1418", "#2C1C22", "#F2E4E8", "#B99AA4", "#F27B97"],
  "Papier": ["#F4F2EE", "#FBFAF7", "#E9E6E0", "#1F1D1A", "#5E5A54", "#8A5A1E"],
  "Lin": ["#F3F4F6", "#FFFFFF", "#E7E9ED", "#17191C", "#555B65", "#2F5D9E"],
  "Sable": ["#F3EEE4", "#FAF7F0", "#E7E0D2", "#24201A", "#5F574B", "#9A5B13"],
  "Menthe": ["#EEF5F1", "#F8FCFA", "#DDEAE3", "#15201A", "#4D5E54", "#1F7A4D"],
  "Ciel": ["#EEF3F8", "#F9FBFD", "#DEE7F0", "#121A24", "#4C5A6B", "#1E62B8"],
  "Rose poudré": ["#F7EEF0", "#FDF8F9", "#EDDDE1", "#231719", "#65505A", "#A33A5C"],
  "Lavande": ["#F1EFF7", "#FAF9FD", "#E3E0EE", "#1B1826", "#575270", "#5B45B0"],
};
const anglais = document.documentElement.lang === "en";
const themesEn = { "Encre": "Ink", "Forêt": "Forest", "Océan": "Ocean", "Prune": "Plum", "Braise": "Ember", "Minuit": "Midnight", "Café": "Coffee", "Ardoise": "Slate", "Cerise": "Cherry", "Papier": "Paper", "Lin": "Linen", "Sable": "Sand", "Menthe": "Mint", "Ciel": "Sky", "Rose poudré": "Powder pink", "Lavande": "Lavender" };
const clairs = ["Papier", "Lin", "Sable", "Menthe", "Ciel", "Rose poudré", "Lavande"];
const noms = ["--fond", "--panneau", "--champ", "--texte", "--texte2", "--accent"];
const palette = document.getElementById("palette");

function appliquer(nom) {
  const style = document.documentElement.style;
  themes[nom].forEach((c, i) => style.setProperty(noms[i], c));
  style.setProperty("--sur-accent", clairs.includes(nom) ? "#FFFFFF" : "#141416");
  document.querySelector("meta[name=theme-color]").content = themes[nom][0];
  if (palette) for (const b of palette.children) b.setAttribute("aria-pressed", b.dataset.nom === nom);
}

if (palette) for (const [nom, c] of Object.entries(themes)) {
  const b = document.createElement("button");
  const trait = document.createElement("span");
  trait.style.background = c[5];
  b.style.background = c[0];
  b.style.color = c[3];
  b.dataset.nom = nom;
  b.append(trait, anglais && themesEn[nom] || nom);
  b.onclick = () => { appliquer(nom); try { localStorage.theme = nom; } catch {} };
  palette.append(b);
}

// Le thème choisi par le visiteur est gardé d'une page à l'autre, sinon chaque page a le sien
let garde;
try { garde = localStorage.theme; } catch {}
appliquer(Object.hasOwn(themes, garde ?? "") ? garde : document.documentElement.dataset.theme || "Cerise");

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
  document.getElementById("suiv").onclick = () => montrer(actuel + 1);
}

const api = "https://api.github.com/repos/ilshark3/jirynum-app/releases";
const lire = url => fetch(url).then(r => r.ok ? r.json() : Promise.reject(r.status));

// Boutons « Télécharger » : lien direct vers l'exe de la dernière version, avec la même règle de nom que l'app (Setup.cs).
// Si GitHub ne répond pas, ils gardent le lien vers la page des versions.
if (document.querySelector(".telecharger")) lire(api + "/latest")
  .then(v => {
    document.querySelector(".version").textContent = `Version ${v.tag_name.replace(/^v/i, "")}. `;
    const voulus = ["jirynum.exe", `jirynum-${v.tag_name.replace(/^v/i, "")}.exe`.toLowerCase()];
    const exe = v.assets.find(a => voulus.includes(a.name.toLowerCase()));
    if (!exe) return;
    for (const b of document.querySelectorAll(".telecharger")) {
      b.href = exe.browser_download_url;
      b.title = `Version ${v.tag_name}`;
    }
  })
  .catch(() => {});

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
    versions.replaceChildren(...publiees.map(v => {
      const a = element("article");
      const date = element("time", new Date(v.published_at).toLocaleDateString(anglais ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }));
      date.dateTime = v.published_at;
      const lien = element("a", anglais ? "View on GitHub" : "Voir sur GitHub");
      lien.href = v.html_url;
      const corps = notes(v.body);
      a.append(element("h2", `Version ${v.tag_name.replace(/^v/i, "")}`), date, corps.childNodes.length ? corps : element("p", anglais ? "No notes for this version." : "Pas de notes pour cette version."), lien);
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

// Le lien de langue retient le choix pour la visite en cours (voir langue.js)
const lienLangue = document.querySelector(".langue");
lienLangue.addEventListener("click", () => { try { sessionStorage.langue = lienLangue.hreflang; } catch {} });
