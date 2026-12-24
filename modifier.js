// Mode modification, chargé seulement dans le navigateur où l'on a ouvert « ?modifier » (voir la fin de script.js).
// Les changements restent dans ce navigateur : rien n'est envoyé, le site public ne bouge pas.
(() => {
  const lire = (cle, defaut) => { try { return JSON.parse(localStorage[cle]); } catch { return defaut; } };
  const actif = localStorage.modifier === "actif";
  const creer = (nom, texte, action) => {
    const e = document.createElement(nom);
    if (texte) e.textContent = texte;
    if (action) e.onclick = action;
    return e;
  };
  const passer = etat => { localStorage.modifier = etat; location.reload(); };

  const style = creer("style", `
    .mod-barre{position:fixed;z-index:99;right:16px;bottom:16px;max-width:calc(100vw - 32px);font-size:15px;color:var(--texte)}
    .mod-barre button,.mod-barre a{padding:9px 14px;border-radius:8px;background:var(--champ);color:var(--texte);font-weight:600;text-decoration:none;line-height:1.4}
    .mod-barre button:hover,.mod-barre a:hover{color:var(--accent)}
    .mod-barre button:disabled{opacity:.45;cursor:default;color:var(--texte)}
    .mod-barre .mod-fort,.mod-barre .mod-fort:hover{background:var(--accent);color:var(--sur-accent)}
    .mod-panneau{left:16px;margin:0 auto;max-width:760px;padding:16px;border-radius:14px;background:var(--panneau);box-shadow:0 0 0 1px color-mix(in srgb,var(--texte) 20%,transparent),0 16px 48px rgb(0 0 0/.45)}
    .mod-panneau textarea{display:block;width:100%;min-height:76px;margin:10px 0;padding:10px 12px;border:1px solid color-mix(in srgb,var(--texte) 30%,transparent);border-radius:8px;background:var(--fond);color:var(--texte);font:inherit;font-size:16px;resize:vertical}
    .mod-ligne{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
    .mod-ligne span{margin-right:auto;color:var(--texte2)}
    .mod-ligne+.mod-ligne{margin-top:8px}
    mod-texte{cursor:text;border-radius:4px;outline:1px dashed color-mix(in srgb,var(--accent) 55%,transparent);outline-offset:2px}
    mod-texte:hover{outline:2px solid var(--accent)}
    mod-texte.mod-change{background:color-mix(in srgb,var(--accent) 24%,transparent)}
    mod-texte.mod-choisi{outline:3px solid var(--accent)}
    .bouton mod-texte,.bouton mod-texte:hover{outline-color:currentColor}
    @media(max-width:600px){.mod-panneau{left:8px;right:8px;bottom:8px;max-width:none;padding:10px;font-size:13px}.mod-ligne{gap:6px}.mod-panneau button,.mod-panneau a{padding:6px 9px;font-size:13px}.mod-panneau .mod-ligne span{width:100%}.mod-panneau textarea{min-height:60px;margin:8px 0}}
    mod-texte:empty::before{content:"(vide)";opacity:.6}
    ${actif ? "body{padding-bottom:260px}.grille,.palette,.cartes,.clavier,.etapes,.dispositions,.questions{animation:none!important}" : ""}`);
  document.head.append(style);

  if (!actif) {
    const barre = creer("div");
    barre.className = "mod-barre";
    const b = creer("button", "Modifier les textes", () => passer("actif"));
    b.className = "mod-fort";
    barre.append(b);
    document.body.append(barre);
    return;
  }

  // Chaque texte est repéré par sa zone et sa position. L'en-tête et le pied de page sont communs à toutes les pages.
  const page = location.pathname.replace(/^.*?((?:en\/)?[^/]*)$/, "$1").replace(/^(en\/)?$/, "$1index.html");
  const zones = { "header": "Toutes les pages, en haut", "main": page, "footer": "Toutes les pages, en bas" };
  const propre = t => t.replace(/\s+/g, " ").trim();
  // Écrits par le site lui-même (thèmes, notes GitHub, version) ou noms de touches et de fichiers
  const exclus = "#palette,#versions,#clavier,.version,.sr,.vague,kbd,code,noscript,svg,script";
  const changements = lire("textes", {});
  const garder = () => { localStorage.textes = JSON.stringify(changements); compter(); };
  const textes = [];

  for (const [zone, nom] of Object.entries(zones)) {
    const racine = document.querySelector(zone);
    const noeuds = [];
    const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    while (marche.nextNode()) {
      const n = marche.currentNode;
      if (/[\p{L}\p{N}]/u.test(n.data) && !n.parentElement.closest(exclus)) noeuds.push(n);
    }
    const liste = noeuds.map((n, i) => {
      const [, debut, , fin] = n.data.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const e = creer("mod-texte", propre(n.data));
      n.replaceWith(debut, e, fin);
      return { e, zone: nom, i, avant: propre(n.data) };
    });
    // Remet les changements déjà faits ; ceux qui sont publiés sont oubliés
    const faits = changements[nom] ?? {};
    for (const [i, c] of Object.entries(faits)) {
      let t = liste[i];
      if (t?.avant === c.apres) { delete faits[i]; continue; }
      if (t?.avant !== c.avant) {
        const memes = liste.filter(x => x.avant === c.avant);
        // Le texte d'origine n'existe plus : le changement a été publié, parfois avec une faute corrigée
        if (!memes.length) { delete faits[i]; continue; }
        if (memes.length !== 1 || faits[memes[0].i]) continue;
        t = memes[0];
        delete faits[i];
        faits[t.i] = c;
      }
      t.e.textContent = c.apres;
      t.e.classList.add("mod-change");
    }
    textes.push(...liste);
  }
  for (const d of document.querySelectorAll("details")) d.open = true;

  const barre = creer("div");
  barre.className = "mod-barre mod-panneau";
  const compte = creer("span");
  const champ = creer("textarea");
  champ.setAttribute("aria-label", "Texte choisi");
  champ.placeholder = "Clique sur un texte de la page pour le changer";
  champ.disabled = true;
  let choisi = null;

  const noter = apres => {
    const t = choisi, zone = changements[t.zone] ??= {};
    if (apres === t.avant) delete zone[t.i]; else zone[t.i] = { avant: t.avant, apres };
    t.e.textContent = apres;
    t.e.classList.toggle("mod-change", apres !== t.avant);
    remettre.disabled = apres === t.avant;
    garder();
  };
  champ.oninput = () => noter(propre(champ.value));
  const remettre = creer("button", "Remettre l'original", () => { champ.value = choisi.avant; noter(choisi.avant); });
  remettre.disabled = true;

  const total = () => Object.values(changements).reduce((n, z) => n + Object.keys(z).length, 0);
  const copier = creer("button", "Copier pour Claude", async () => {
    let texte = "Voici mes changements de texte pour le site Jirynum. Applique-les et traduis-les dans les autres langues.\n";
    for (const [zone, faits] of Object.entries(changements)) {
      if (!Object.keys(faits).length) continue;
      texte += `\n## ${zone}\n`;
      for (const c of Object.values(faits)) texte += `\nAvant : ${c.avant}\nAprès : ${c.apres || "(texte supprimé)"}\n`;
    }
    try {
      await navigator.clipboard.writeText(texte);
      copier.textContent = "Copié, colle-le à Claude";
      setTimeout(() => { copier.textContent = "Copier pour Claude"; }, 2500);
    } catch {
      prompt("Copie ce texte :", texte);
    }
  });
  copier.className = "mod-fort";
  const annuler = creer("button", "Tout annuler", () => {
    if (!confirm("Effacer tous tes changements, sur toutes les pages ?")) return;
    delete localStorage.textes;
    location.reload();
  });
  function compter() {
    const n = total();
    compte.textContent = n ? `${n} changement${n > 1 ? "s" : ""}` : "Aucun changement";
    copier.disabled = annuler.disabled = !n;
  }

  const haut = creer("div"), bas = creer("div");
  haut.className = bas.className = "mod-ligne";
  haut.append(compte);
  // Les liens de la page ne réagissent plus : on change de page d'ici
  for (const a of document.querySelectorAll("header nav a")) {
    const lien = creer("a", a.textContent);
    lien.href = a.href;
    haut.append(lien);
  }
  bas.append(copier, remettre, annuler, creer("button", "Terminer", () => passer("pret")));
  barre.append(haut, champ, bas);
  document.body.append(barre);
  garder();

  document.addEventListener("click", ev => {
    if (barre.contains(ev.target)) return;
    ev.preventDefault();
    ev.stopPropagation();
    const e = ev.target.closest("mod-texte");
    if (!e) return;
    choisi?.e.classList.remove("mod-choisi");
    choisi = textes.find(t => t.e === e);
    e.classList.add("mod-choisi");
    champ.disabled = false;
    champ.value = e.textContent;
    remettre.disabled = e.textContent === choisi.avant;
    champ.focus();
  }, true);
})();
