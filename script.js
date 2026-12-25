const anglais = document.documentElement.lang === "en";
const themesEn = { "Encre": "Ink", "Forêt": "Forest", "Océan": "Ocean", "Prune": "Plum", "Braise": "Ember", "Minuit": "Midnight", "Café": "Coffee", "Ardoise": "Slate", "Cerise": "Cherry", "Papier": "Paper", "Lin": "Linen", "Sable": "Sand", "Menthe": "Mint", "Ciel": "Sky", "Rose poudré": "Powder pink", "Lavande": "Lavender" };
const palette = document.getElementById("palette");
const anime = matchMedia("(prefers-reduced-motion:no-preference)").matches;

// La nouvelle couleur s'ouvre comme une fleur depuis l'endroit cliqué : la forme de l'horloge en fleur de l'appli
let onde;
function choisir(nom, e) {
  const racine = document.documentElement;
  if (!document.startViewTransition || !anime) appliquer(nom);
  else {
    const c = e.currentTarget.getBoundingClientRect();
    // Au clavier, un clic n'a pas de position : on part du centre du bouton
    const x = e.detail ? e.clientX : c.x + c.width / 2, y = e.detail ? e.clientY : c.y + c.height / 2;
    const rayon = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / .86;
    const fleur = (r, tour) => `polygon(${Array.from({ length: 144 }, (_, i) => {
      const a = i * Math.PI / 72, d = r * (.93 + .07 * Math.cos(12 * a));
      return `${(x + d * Math.sin(a + tour)).toFixed(1)}px ${(y - d * Math.cos(a + tour)).toFixed(1)}px`;
    })})`;
    racine.classList.add("teinte");
    const t = onde = document.startViewTransition(() => appliquer(nom));
    t.ready.then(() => racine.animate({ clipPath: [fleur(0, -.9), fleur(rayon, 0)] }, { duration: 850, easing: "cubic-bezier(.45,.05,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    t.finished.finally(() => { if (t === onde) racine.classList.remove("teinte"); });
  }
  try { localStorage.theme = nom; } catch {}
}
function auHasard(e) {
  const fond = document.documentElement.style.getPropertyValue("--fond");
  const autres = Object.keys(themes).filter(n => n !== "Mon fond" && themes[n][0] !== fond);
  choisir(autres[Math.floor(Math.random() * autres.length)], e);
}

if (palette) for (const [nom, c] of Object.entries(themes)) {
  if (nom === "Mon fond") continue;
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
// Un clic sur l'emblème change aussi les couleurs, et rejoue son ouverture
const secouer = document.querySelector(".secouer");
if (secouer) secouer.onclick = e => {
  auHasard(e);
  if (!anime) return;
  const copie = secouer.firstElementChild.cloneNode(true);
  copie.classList.add("neuf");
  secouer.firstElementChild.replaceWith(copie);
};

// L'emblème et le titre réagissent à la souris : les cartes prennent du relief, les lettres se soulèvent
if (secouer && anime && matchMedia("(hover:hover)").matches) {
  const accueil = secouer.parentElement, lettres = [...document.querySelectorAll(".vague i")];
  accueil.addEventListener("pointermove", e => {
    const r = secouer.getBoundingClientRect();
    secouer.style.setProperty("--px", Math.max(-1, Math.min(1, (e.clientX - r.x - r.width / 2) / 420)).toFixed(3));
    secouer.style.setProperty("--py", Math.max(-1, Math.min(1, (e.clientY - r.y - r.height / 2) / 400)).toFixed(3));
    const places = lettres.map(l => l.getBoundingClientRect());
    lettres.forEach((l, i) => {
      const p = places[i], d = Math.hypot(e.clientX - p.x - p.width / 2, (e.clientY - p.y - p.height / 2) * .8);
      l.style.setProperty("--saut", Math.max(0, 1 - d / 130).toFixed(2));
    });
  });
  accueil.addEventListener("pointerleave", () => {
    secouer.style.setProperty("--px", 0); secouer.style.setProperty("--py", 0);
    lettres.forEach(l => l.style.setProperty("--saut", 0));
  });
}

// Aperçus : un paquet de cartes. Celle du dessus part derrière, ou on en tire une du paquet.
const paquet = document.getElementById("paquet");
if (paquet) {
  const onglets = [...document.getElementById("onglets").children], cartes = [...paquet.children];
  let ordre = [0, 1, 2, 3];
  const ranger = () => {
    ordre.forEach((c, rang) => { cartes[c].dataset.rang = rang; cartes[c].ariaHidden = rang ? "true" : null; });
    onglets.forEach((b, i) => b.setAttribute("aria-pressed", i === ordre[0]));
    // Chaque aperçu a ses couleurs, sauf si le visiteur a déjà choisi les siennes
    let choisi; try { choisi = localStorage.theme; } catch {}
    if (!choisi) appliquer(onglets[ordre[0]].dataset.theme);
  };
  // La carte sort sur le côté, change de place dans la pile, puis revient
  const voler = (carte, sens, dessus) => {
    const depart = getComputedStyle(carte).transform;
    carte.getAnimations().forEach(a => a instanceof CSSTransition || a.cancel());
    carte.style.transform = "";
    clearTimeout(carte.minuteur);
    if (!anime) return;
    carte.style.zIndex = dessus ? 0 : 5;
    carte.minuteur = setTimeout(() => { carte.style.zIndex = dessus ? 5 : 0; carte.minuteur = setTimeout(() => { carte.style.zIndex = ""; }, 380); }, 300);
    carte.animate([{ transform: depart, easing: "cubic-bezier(.3,.6,.4,1)" }, { offset: .42, transform: `translate(${sens * 64}%,3%) rotate(${sens * 11}deg) scale(.94)`, easing: "cubic-bezier(.4,0,.2,1)" }, {}], 720);
  };
  const avancer = (sens = -1) => { const c = cartes[ordre[0]]; ordre = [...ordre.slice(1), ordre[0]]; voler(c, sens, false); ranger(); };
  const tirer = (i, sens) => { if (i === ordre[0]) return; ordre = [i, ...ordre.filter(c => c !== i)]; voler(cartes[i], sens, true); ranger(); };
  onglets.forEach((o, i) => o.onclick = () => tirer(i, i > ordre[0] ? 1 : -1));
  document.getElementById("prec").onclick = () => tirer(ordre[3], -1);
  document.getElementById("suiv").onclick = () => avancer();
  // On attrape la carte et on la lance, à la souris ou au doigt
  let prise = null;
  paquet.onpointerdown = e => {
    if (e.button) return;
    prise = { x: e.clientX, y: e.clientY, t: e.timeStamp, carte: cartes[ordre[0]] };
    paquet.setPointerCapture(e.pointerId);
  };
  paquet.onpointermove = e => {
    if (!prise) return;
    const dx = e.clientX - prise.x, dy = e.clientY - prise.y;
    prise.carte.classList.add("tenue");
    prise.carte.style.transform = `translate(${dx}px,${dy * .25}px) rotate(${dx / paquet.offsetWidth * 14}deg)`;
  };
  const lacher = e => {
    if (!prise) return;
    const { carte, x, t } = prise, dx = e.clientX - x;
    prise = null;
    const lance = e.type === "pointerup" && Math.abs(dx) > 24 && (Math.abs(dx) > paquet.offsetWidth * .16 || Math.abs(dx) / (e.timeStamp - t) > .5);
    if (lance) avancer(Math.sign(dx));
    carte.classList.remove("tenue");
    carte.style.transform = "";
  };
  paquet.onpointerup = paquet.onpointercancel = lacher;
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
  rangs.forEach((rang, r) => {
    let colonne = 0;
    const d = document.createElement("div");
    d.className = "rang";
    for (const t of rang.split(" ")) {
      const [, nom, largeur] = t.match(/^(.+?)(?::([\d.]+))?$/);
      const b = document.createElement("b");
      b.textContent = noms[nom] ?? nom;
      if (largeur) b.style.flexGrow = largeur;
      b.style.setProperty("--c", r * 2 + Math.round(colonne));
      colonne += +(largeur ?? 1);
      if (utiles.has(nom)) b.className = "utile";
      (touches[nom] ??= []).push(b);
      d.append(b);
    }
    clavier.append(d);
  });
  // L'appui se propage aux touches voisines, comme sur un clavier rétroéclairé
  let places;
  addEventListener("resize", () => { places = null; });
  const propager = b => {
    if (!anime) return;
    places ??= new Map([...clavier.querySelectorAll("b")].map(k => [k, [k.offsetLeft + k.offsetWidth / 2, k.offsetTop + k.offsetHeight / 2]]));
    const [x, y] = places.get(b), eclat = getComputedStyle(clavier).getPropertyValue("--accent");
    for (const [k, [kx, ky]] of places) {
      const d = Math.hypot(kx - x, ky - y);
      if (d > 330) continue;
      const force = 1 - d / 330;
      k.animate([{}, { backgroundColor: `color-mix(in srgb,${eclat} ${Math.round(force * 75)}%,transparent)`, transform: `translateY(${force * 4}px)`, offset: .3 }, {}], { duration: 420, delay: d * 1.3, easing: "ease-out" });
    }
  };
  const son = document.getElementById("son");
  let audio, clic;
  const jouer = () => {
    if (!clic || son.getAttribute("aria-pressed") !== "true") return;
    const s = audio.createBufferSource();
    s.buffer = clic; s.playbackRate.value = .92 + Math.random() * .16;
    s.connect(audio.destination); s.start();
  };
  if (son) son.onclick = async () => {
    const oui = son.getAttribute("aria-pressed") !== "true";
    son.setAttribute("aria-pressed", oui);
    if (!oui) return;
    try {
      audio ??= new AudioContext();
      audio.resume();
      clic ??= await fetch(son.dataset.son).then(r => r.arrayBuffer()).then(d => audio.decodeAudioData(d));
      jouer();
    } catch { son.setAttribute("aria-pressed", false); }
  };
  clavier.onpointerdown = e => {
    const b = e.target.closest("b");
    if (!b) return;
    arreter(); eteindre(); propager(b); jouer();
  };
  const allumer = (nom, oui) => touches[nom]?.forEach(b => b.classList.toggle("allume", oui));
  let active;
  const eteindre = () => {
    Object.keys(touches).forEach(n => allumer(n, false));
    active?.classList.remove("actif");
    active = null;
  };
  // Une seule touche Ctrl, Maj ou Alt suffit pour montrer un raccourci
  const montrer = l => { eteindre(); active = l; l.classList.add("actif"); l.dataset.touches.split(" ").forEach(n => touches[n]?.[0].classList.add("allume")); };
  // Démonstration : les raccourcis défilent une fois quand le clavier est à l'écran, jusqu'au premier geste du visiteur
  let demo, fini = !anime;
  const arreter = () => { fini = true; clearInterval(demo); };
  for (const l of lignes) {
    l.onpointerenter = l.onfocus = () => { arreter(); if (l !== active) montrer(l); };
    l.onclick = () => { arreter(); montrer(l); propager(touches[l.dataset.touches.split(" ").at(-1)][0]); jouer(); };
  }
  montrer(lignes[0]);
  if (anime) new IntersectionObserver((l) => {
  const e = l.at(-1);
    clearInterval(demo);
    if (e.isIntersecting && !fini) demo = setInterval(() => {
      const i = (lignes.indexOf(active) + 1) % lignes.length;
      montrer(lignes[i]);
      if (!i) arreter();
    }, 1500);
  }, { threshold: .6 }).observe(clavier);
  const reelles = { Control: "Ctrl", Shift: "Maj", Alt: "Alt", AltGraph: "Alt", Meta: "Super", Enter: "Entrée", Escape: "Échap", Backspace: "Retour", " ": "Espace", CapsLock: "Verr", ArrowLeft: "←", ArrowRight: "→" };
  const nomDe = e => reelles[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key);
  addEventListener("keydown", e => {
    arreter();
    if (active) eteindre();
    const nom = nomDe(e);
    allumer(nom, true);
    if (e.repeat || !touches[nom] || clavier.getBoundingClientRect().top > innerHeight || clavier.getBoundingClientRect().bottom < 0) return;
    propager(touches[nom][0]); jouer();
  });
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
// GitHub limite le nombre de demandes : la réponse est gardée une heure, et resservie s'il refuse
const lire = async url => {
  let garde;
  try { garde = JSON.parse(localStorage[url]); } catch {}
  if (garde && Date.now() - garde.t < 36e5) return garde.r;
  try {
    const r = await fetch(url).then(r => r.ok ? r.json() : Promise.reject(r.status));
    try { localStorage[url] = JSON.stringify({ t: Date.now(), r }); } catch {}
    return r;
  } catch (e) { if (garde) return garde.r; throw e; }
};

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
      b.dataset.pret = "";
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

// Entrées : chaque élément s'anime quand il arrive à l'écran. Ce qui est déjà visible ou déjà dépassé n'est jamais caché.
if (anime) {
  const entree = new IntersectionObserver(vus => {
    let rang = 0;
    for (const v of vus) {
      const e = v.target;
      const passe = v.boundingClientRect.bottom < 0;
      if (!v.isIntersecting && !passe) continue;
      entree.unobserve(e);
      e.classList.remove("attend");
      if (passe) continue;
      e.style.setProperty("--i", e.tagName === "H2" ? 0 : Math.min(rang++, 11));
      // Les tuiles sont distribuées depuis le milieu de la grille, comme des cartes
      if (e.parentElement.matches(".grille")) {
        const g = e.parentElement.getBoundingClientRect(), r = v.boundingClientRect, borne = (x, m) => Math.max(-m, Math.min(m, x));
        const dx = borne(g.x + g.width / 2 - r.x - r.width / 2, 460);
        e.style.setProperty("--dx", `${dx}px`);
        e.style.setProperty("--dy", `${borne(g.y + g.height / 2 - r.y - r.height / 2, 140) + 60}px`);
        e.style.setProperty("--tour", `${dx / 30 + 4}deg`);
      }
      e.classList.add("vu");
      // Les dessins des cartes jouent une fois leur animation de survol
      if (e.matches(".cartes li")) {
        setTimeout(() => e.classList.add("joue"), 700);
        setTimeout(() => e.classList.remove("joue"), 1900);
      }
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  // Toutes les positions d'abord, les classes ensuite : la page n'est mesurée qu'une fois
  const dessous = [...document.querySelectorAll("h2,.applis li,.grille li,.palette button,.cartes li,.clavier,.etapes li,.dispositions li,.fonctions div,details")].filter(e => e.getBoundingClientRect().top > innerHeight);
  for (const e of dessous) e.classList.add("attend"), entree.observe(e);
  // Titres : les mots montent l'un après l'autre
  for (const t of document.querySelectorAll("h2.attend")) t.replaceChildren(...t.textContent.split(" ").flatMap((mot, i) => {
    const m = element("span", mot, "mot");
    m.style.setProperty("--m", i);
    return i ? [" ", m] : [m];
  }));
  // Vagues et emblème s'arrêtent hors de l'écran
  const boucles = new IntersectionObserver(l => l.forEach(v => v.target.classList.toggle("fige", !v.isIntersecting)), { rootMargin: "120px" });
  document.querySelectorAll(".accueil,.bande,footer").forEach(e => boucles.observe(e));
}

// Lumière qui suit la souris sur les tuiles et les cartes
if (matchMedia("(hover:hover)").matches) document.getElementById("contenu").addEventListener("pointermove", e => {
  const c = e.target.closest?.(".grille li,.cartes li");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", `${e.clientX - r.x}px`);
  c.style.setProperty("--my", `${e.clientY - r.y}px`);
}, { passive: true });

// En haut de page, « GitHub » laisse la place à « Télécharger » quand le grand bouton n'est plus visible
const echange = document.querySelector(".echange");
if (echange) new IntersectionObserver((l) => {
  const e = l.at(-1);
  const oui = !e.isIntersecting && e.boundingClientRect.top < 0;
  echange.classList.toggle("dl", oui);
  echange.children[0].inert = oui;
  echange.children[1].inert = !oui;
}).observe(document.querySelector(".accueil .telecharger"));

// Téléchargement lancé : une volée de cartes, et l'aide pour le message de Windows
const avis = document.getElementById("avis");
if (avis) {
  document.getElementById("fermer-avis").onclick = () => avis.hidePopover();
  for (const b of document.querySelectorAll(".telecharger")) b.addEventListener("click", e => {
    if (!("pret" in b.dataset)) return; // sans lien direct, GitHub s'ouvre
    avis.showPopover?.();
    if (!anime) return;
    const r = b.getBoundingClientRect(), noms = Object.keys(themes);
    // Vers le haut, ou vers le milieu de l'écran si le bouton est tout en haut
    const vise = r.y > 300 ? -Math.PI / 2 : Math.atan2(innerHeight / 2 - r.y, innerWidth / 2 - r.x);
    for (let i = 0; i < 16; i++) {
      const c = themes[noms[Math.floor(Math.random() * noms.length)]], carte = element("div", "", "volee");
      carte.innerHTML = `<svg viewBox="0 0 168 100"><circle cx="122" cy="30" r="11" fill="${c[5]}"/><path d="m22 100 38-56 25 34 13-16 37 38z" fill="${c[3]}"/></svg>`;
      carte.style.cssText = `left:${r.x + r.width / 2}px;top:${r.y + r.height / 2}px;background:${c[2]}`;
      document.body.append(carte);
      const a = vise + (Math.random() - .5) * (r.y > 300 ? 2.4 : 1.3), d = 150 + Math.random() * 190, x = Math.cos(a) * d, y = Math.sin(a) * d, t = (Math.random() - .5) * 500;
      carte.animate([
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 1, easing: "cubic-bezier(.1,.7,.4,1)" },
        { offset: .4, transform: `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${t / 2}deg)`, opacity: 1, easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: `translate(-50%,-50%) translate(${x * 1.25}px,${y + 420}px) rotate(${t}deg) scale(.8)`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 600 }).finished.finally(() => carte.remove());
    }
  });
}

// Sur téléphone, l'appli ne s'installe pas : on propose de s'envoyer le lien
const envoyer = document.getElementById("envoyer");
if (envoyer && navigator.share && /Android|iPhone|iPad/.test(navigator.userAgent)) {
  envoyer.hidden = false;
  envoyer.onclick = () => navigator.share({ title: "Jirynum", url: document.querySelector("link[rel=canonical]").href }).catch(() => {});
}
