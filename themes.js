// Chargé avant l'affichage : la page a tout de suite ses couleurs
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
// « Mon fond » : couleurs tirées de l'image du visiteur (bureau.js), gardées d'une page à l'autre
try {
  const c = JSON.parse(localStorage.monTheme);
  if (c.length === 6 && c.every(x => /^#[0-9a-f]{6}$/i.test(x))) themes["Mon fond"] = c;
} catch {}
const noms = ["--fond", "--panneau", "--champ", "--texte", "--texte2", "--accent"];

function appliquer(nom) {
  const style = document.documentElement.style, clair = parseInt(themes[nom][0].slice(1, 3), 16) > 127;
  themes[nom].forEach((c, i) => style.setProperty(noms[i], c));
  style.setProperty("--sur-accent", clair ? "#FFFFFF" : "#141416");
  style.colorScheme = clair ? "light" : "dark";
  document.querySelector("meta[name=theme-color]").content = themes[nom][0];
  for (const b of document.querySelectorAll("#palette [data-nom]")) b.setAttribute("aria-pressed", b.dataset.nom === nom);
  dispatchEvent(new Event("theme"));
}

// Le thème choisi par le visiteur est gardé d'une page à l'autre, sinon chaque page a le sien
let garde;
try { garde = localStorage.theme; } catch {}
appliquer(Object.hasOwn(themes, garde ?? "") ? garde : document.documentElement.dataset.theme || "Cerise");

// Entre deux pages, le passage est déjà animé : l'ouverture de l'accueil n'est pas rejouée
addEventListener("pagereveal", e => { if (e.viewTransition) document.documentElement.classList.add("suite"); });
