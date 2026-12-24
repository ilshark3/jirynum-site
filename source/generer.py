#!/usr/bin/env python3
"""Crée les pages françaises (racine) et anglaises (en/) depuis les modèles de ce dossier.
Dans un modèle, [[texte français||texte anglais]] garde la langue de la page. Usage : python3 source/generer.py"""
import re
from pathlib import Path

ICI = Path(__file__).parent
SITE = ICI.parent
APP = "https://github.com/ilshark3/jirynum-app"
DOT = "https://github.com/ilshark3/jirynum-dotfile"

PAGES = {
    "index": dict(en="index", classe="accueil", gh=APP,
        titre="[[Jirynum – Gestionnaire de fonds d'écran pour Windows||Jirynum – Wallpaper manager for Windows]]",
        desc="[[Tous tes fonds d'écran au même endroit, à un raccourci de distance. Une galerie plein écran pour Windows 10 et 11.||All your wallpapers in one place, one shortcut away. A full-screen gallery for Windows 10 and 11.]]",
        clavier=("[[Tout se fait au clavier||Everything from the keyboard]]", "[[Survole un raccourci, ou appuie sur tes propres touches.||Hover a shortcut, or press your own keys.]]", [
            ("Ctrl W", "[[Ouvrir la galerie, partout dans Windows||Open the gallery, anywhere in Windows]]"),
            ("Ctrl Alt N", "[[Fond suivant, sans ouvrir la galerie||Next wallpaper, without opening the gallery]]"),
            ("Ctrl Alt B", "[[Fond précédent||Previous wallpaper]]"),
            ("← →", "[[Parcourir||Browse]]"),
            ("Entrée", "[[Appliquer||Apply]]"),
            ("Ctrl D", "[[Ajouter aux favoris ou retirer||Add to or remove from favorites]]"),
            ("Ctrl R", "[[Fond au hasard||Random wallpaper]]"),
            ("Ctrl F", "[[Chercher||Search]]")])),
    "dotfile": dict(en="dotfile", classe="linux", gh=DOT,
        titre="[[Jirynum pour Linux – Shell Wayland||Jirynum for Linux – Wayland shell]]",
        desc="[[Un shell Wayland fait avec Quickshell, avec la galerie de fonds d'écran de Jirynum.||A Wayland shell built with Quickshell, with the Jirynum wallpaper gallery.]]",
        clavier=("[[Les raccourcis||Shortcuts]]", "[[Ceux de la configuration Hyprland. Survole-les, ou appuie sur tes propres touches.||From the Hyprland configuration. Hover them, or press your own keys.]]", [
            ("Super Maj W", "[[Ouvrir la galerie Jirynum||Open the Jirynum gallery]]"),
            ("Ctrl Alt N", "[[Fond suivant||Next wallpaper]]"),
            ("Ctrl Alt B", "[[Fond précédent||Previous wallpaper]]"),
            ("Super D", "[[Lanceur d'applications||App launcher]]"),
            ("Super H", "[[Réglages||Settings]]"),
            ("Super C", "[[Presse-papiers||Clipboard]]"),
            ("Super Maj S", "[[Capture d'écran||Screenshot]]"),
            ("Super L", "[[Verrouiller||Lock]]")])),
    "nouveautes": dict(en="changelog", classe="journal", gh=APP + "/releases",
        titre="[[Nouveautés – Jirynum||Changelog – Jirynum]]",
        desc="[[Les versions de Jirynum pour Windows et ce qu'elles apportent.||Jirynum versions for Windows and what's in them.]]"),
}
NOMS = {"Maj": "[[Maj||Shift]]", "Entrée": "[[Entrée||Enter]]"}


def clavier(titre, aide, lignes):
    items = "\n".join(
        f'        <li tabindex="0" data-touches="{t}"><span class="touches">' + "".join(f"<kbd>{NOMS.get(k, k)}</kbd>" for k in t.split()) + f"</span><span>{d}</span></li>"
        for t, d in lignes)
    return f"""  <section class="raccourcis" id="raccourcis">
    <div class="entete">
      <h2>{titre}</h2>
      <p class="aide-clavier">{aide}</p>
    </div>
    <div class="clavier" id="clavier" aria-hidden="true"></div>
    <ul class="liste-raccourcis">
{items}
    </ul>
  </section>
"""


base = (ICI / "base.html").read_text()
(SITE / "en").mkdir(exist_ok=True)
for nom, p in PAGES.items():
    corps = (ICI / f"{nom}.html").read_text().replace("{CLAVIER}", clavier(*p["clavier"]) if "clavier" in p else "")
    valeurs = dict(CORPS=corps, TITRE=p["titre"], DESC=p["desc"], CLASSE=p["classe"], GH=p["gh"],
                   URLFR="" if nom == "index" else nom + ".html", URLEN="" if nom == "index" else p["en"] + ".html")
    for i, n in enumerate(PAGES):
        valeurs[f"A{i}"] = ' aria-current="page"' if n == nom else ""
    page = base
    for cle, v in valeurs.items():
        page = page.replace("{" + cle + "}", v)
    for langue, racine, sortie in ((1, "", SITE / f"{nom}.html"), (2, "../", SITE / "en" / f"{p['en']}.html")):
        texte = re.sub(r"\[\[(.*?)\|\|(.*?)\]\]", lambda m: m[langue], page, flags=re.S).replace("{R}", racine)
        assert "[[" not in texte and "||" not in texte, sortie
        sortie.write_text(texte)
