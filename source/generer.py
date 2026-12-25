#!/usr/bin/env python3
"""Crée les pages françaises (racine) et anglaises (en/) depuis les modèles de ce dossier.
Dans un modèle, [[texte français||texte anglais]] garde la langue de la page. Usage : python3 source/generer.py"""
import hashlib
import json
import re
from pathlib import Path

ICI = Path(__file__).parent
SITE = ICI.parent
APP = "https://github.com/ilshark3/jirynum-app"
DOT = "https://github.com/ilshark3/jirynum-dotfile"

PAGES = {
    "index": dict(en="index", theme="Cerise", gh=APP,
        titre="[[Jirynum – Gestionnaire de fonds d'écran pour Windows||Jirynum – Wallpaper manager for Windows]]",
        desc="[[Une application de gestion de fond d'écran style shell Linux mais pour Windows.||A wallpaper manager app in the style of a Linux shell, but for Windows.]]",
        clavier=("[[Tout au clavier||Everything from the keyboard]]", "[[Touche une ligne pour voir son raccourci, ou appuie sur ton propre clavier.||Point at a line to see its shortcut, or press your own keys.]]", [
            ("Ctrl W", "[[Ouvrir la galerie, partout dans Windows||Open the gallery, anywhere in Windows]]"),
            ("Ctrl Alt N", "[[Fond suivant, sans ouvrir la galerie||Next wallpaper, without opening the gallery]]"),
            ("Ctrl Alt B", "[[Fond précédent||Previous wallpaper]]"),
            ("← →", "[[Parcourir||Browse]]"),
            ("Entrée", "[[Appliquer||Apply]]"),
            ("Ctrl K", "[[Ranger dans un album||Add to an album]]"),
            ("Ctrl D", "[[Ajouter aux favoris ou retirer||Add to or remove from favorites]]"),
            ("Ctrl R", "[[Fond au hasard||Random wallpaper]]"),
            ("Ctrl F", "[[Chercher||Search]]")],
            '    <p class="centre haut"><button class="puce" id="son" aria-pressed="false" data-son="{R}son/clic.wav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="o" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>[[Écouter le son de l\'appli||Hear the app\'s sound]]</button></p>\n')),
    "dotfile": dict(en="dotfile", theme="Forêt", gh=DOT,
        titre="[[Jirynum pour Linux – Shell Wayland||Jirynum for Linux – Wayland shell]]",
        desc="[[Un shell Wayland fait avec Quickshell, avec la galerie de fonds d'écran de Jirynum.||A Wayland shell built with Quickshell, with the Jirynum wallpaper gallery.]]",
        clavier=("[[Les raccourcis||The shortcuts]]", "[[Ceux de la configuration Hyprland. Touche une ligne, ou appuie sur ton propre clavier.||From the Hyprland configuration. Point at a line, or press your own keys.]]", [
            ("Super Maj W", "[[Ouvrir la galerie Jirynum||Open the Jirynum gallery]]"),
            ("Ctrl Alt N", "[[Fond suivant||Next wallpaper]]"),
            ("Ctrl Alt B", "[[Fond précédent||Previous wallpaper]]"),
            ("Super D", "[[Lanceur d'applications||App launcher]]"),
            ("Super H", "[[Réglages||Settings]]"),
            ("Super M", "[[Musique||Music]]"),
            ("Super C", "[[Presse-papiers||Clipboard]]"),
            ("Super Maj S", "[[Capture d'écran||Screenshot]]"),
            ("Super L", "[[Verrouiller||Lock]]")])),
    "nouveautes": dict(en="changelog", theme="Cerise", gh=APP + "/releases",
        titre="[[Nouveautés – Jirynum||Changelog – Jirynum]]",
        desc="[[Les versions de Jirynum pour Windows et ce qu'elles apportent.||Jirynum versions for Windows and what's in them.]]"),
}
# Fiches lues par les moteurs de recherche (schema.org)
URL = "https://jirynum.freeboxos.fr/"
FICHES = {
    "index": [
        {"@type": "WebSite", "name": "Jirynum", "url": URL},
        {"@type": "SoftwareApplication", "name": "Jirynum", "description": PAGES["index"]["desc"], "url": URL + "[[||en/]]",
         "applicationCategory": "DesktopEnhancementApplication", "operatingSystem": "Windows 10, Windows 11",
         "downloadUrl": APP + "/releases/latest", "sameAs": APP,
         "image": URL + "img/partage-windows-[[fr||en]].jpg", "screenshot": URL + "img/galerie.webp",
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}}],
    "dotfile": [
        {"@type": "SoftwareSourceCode", "name": "[[Jirynum pour Linux||Jirynum for Linux]]", "description": PAGES["dotfile"]["desc"],
         "url": URL + "[[||en/]]dotfile.html", "codeRepository": DOT, "license": "https://www.gnu.org/licenses/agpl-3.0.html",
         "isBasedOn": "https://github.com/ilyamiro/serpantinum"}],
}
NOMS = {"Maj": "[[Maj||Shift]]", "Entrée": "[[Entrée||Enter]]"}


def clavier(titre, aide, lignes, son=""):
    items = "\n".join(
        f'        <tr tabindex="0" data-touches="{t}"><th scope="row">' + "".join(f"<kbd>{NOMS.get(k, k)}</kbd>" for k in t.split()) + f"</th><td>{d}</td></tr>"
        for t, d in lignes)
    return f"""  <section id="raccourcis" class="bande">
    <h2>{titre}</h2>
    <p class="intro">{aide}</p>
{son}    <div class="duo">
    <div class="clavier" id="clavier" aria-hidden="true"></div>
    <table>
      <thead class="sr"><tr><th>[[Touche||Key]]</th><th>Action</th></tr></thead>
      <tbody>
{items}
      </tbody>
    </table>
    </div>
  </section>
"""


# Change dès qu'un script ou le style change : les navigateurs rechargent alors les fichiers au lieu de garder les anciens
version = hashlib.sha256(b"".join((SITE / f).read_bytes() for f in ("langue.js", "style.css", "script.js", "themes.js", "bureau.js", "paysage.js", "fonds.js"))).hexdigest()[:8]
SYSTEME = '''    <div class="systeme" role="group" aria-label="[[Choisir ton système||Choose your system]]">
      <a href="./"{A0}><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>Windows</span></a>
      <a href="dotfile.html"{A1}><span><svg class="trait" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 7 5 5-5 5M12.5 17H19"/></svg>Linux</span></a>
    </div>
'''
base = (ICI / "base.html").read_text().replace("{VERSION}", version)
(SITE / "en").mkdir(exist_ok=True)
for nom, p in PAGES.items():
    corps = (ICI / f"{nom}.html").read_text().replace("{SYSTEME}", SYSTEME).replace("{CLAVIER}", clavier(*p["clavier"]) if "clavier" in p else "")
    valeurs = dict(CORPS=corps, TITRE=p["titre"], DESC=p["desc"], THEME=p["theme"], GH=p["gh"],
                   URLFR="" if nom == "index" else nom + ".html", URLEN="" if nom == "index" else p["en"] + ".html")
    valeurs["VERSION"] = version
    for i, n in enumerate(PAGES):
        valeurs[f"A{i}"] = ' aria-current="page"' if n == nom else ""
    # L'autre système est chargé d'avance : le passage de l'un à l'autre est immédiat
    autre = {"index": "dotfile.html", "dotfile": "./"}.get(nom)
    valeurs["PRECHARGE"] = f'<link rel="prefetch" href="{autre}">' if autre else ""
    github = f'<a class="bouton discret" href="{p["gh"]}">GitHub</a>'
    valeurs["ENTETE"] = f'''  <div class="echange">{github}<a class="bouton discret telecharger" href="{APP}/releases/latest" aria-label="[[Télécharger||Download]]" inert><svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10m-4.5-4 4.5 4.5L16.5 10"/><path d="M5 19h14"/></svg><span>[[Télécharger||Download]]</span></a></div>\n''' if nom == "index" else f"  {github}\n"
    valeurs["PARTAGE"] = "linux" if nom == "dotfile" else "windows"
    fiche = {"@context": "https://schema.org", "@graph": FICHES[nom]} if nom in FICHES else None
    valeurs["FICHE"] = f'<script type="application/ld+json">{json.dumps(fiche, ensure_ascii=False)}</script>' if fiche else ""
    page = base
    for cle, v in valeurs.items():
        page = page.replace("{" + cle + "}", v)
    for langue, racine, sortie in ((1, "", SITE / f"{nom}.html"), (2, "../", SITE / "en" / f"{p['en']}.html")):
        texte = re.sub(r"\[\[(.*?)\|\|(.*?)\]\]", lambda m: m[langue], page, flags=re.S).replace("{R}", racine)
        if langue == 1:  # espaces insécables devant « ? » et dans les guillemets
            texte = texte.replace(" ?", "\u00a0?").replace("« ", "«\u00a0").replace(" »", "\u00a0»")
        assert "[[" not in texte and "||" not in texte, sortie
        sortie.write_text(texte)

# Plan du site pour les moteurs de recherche
lignes = []
for nom, p in PAGES.items():
    fr, en = URL + ("" if nom == "index" else nom + ".html"), URL + "en/" + ("" if nom == "index" else p["en"] + ".html")
    liens = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{u}"/>' for l, u in (("fr", fr), ("en", en), ("x-default", fr)))
    lignes += [f"  <url><loc>{u}</loc>{liens}</url>" for u in (fr, en)]
(SITE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(lignes) + "\n</urlset>\n")
(SITE / "robots.txt").write_text(f"User-agent: *\nDisallow: /source/\nSitemap: {URL}sitemap.xml\n")
