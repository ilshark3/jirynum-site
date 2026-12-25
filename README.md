# jirynum-site

Site de [Jirynum](https://github.com/ilshark3/jirynum-app), en ligne sur <https://jirynum.freeboxos.fr/>.

HTML, CSS et JavaScript simples. Le serveur sert les fichiers tels quels.

- `source/` : les modèles des pages, en français et en anglais côte à côte. **C'est ici qu'on modifie les textes**, puis `python3 source/generer.py` recrée les pages. À relancer aussi après un changement de `style.css` ou d'un script, sinon les navigateurs gardent l'ancien.
- `source/partage.html` : le modèle des images affichées quand on partage un lien, à capturer en 1200×630 vers `img/partage-*.jpg`.
- `index.html`, `dotfile.html`, `nouveautes.html` `en/`, `sitemap.xml` et `robots.txt` : les fichiers créés, à ne pas modifier à la main.
- `style.css`, `script.js`, `themes.js`, `langue.js`, `img/` : partagés par toutes les pages.
- `paysage.js` : les paysages dessinés dans le style du logo, utilisés par `bureau.js` et `fonds.js`.
- `fonds.js` : les dix transitions de fond de la page Linux (WebGL, écrites pour le site).
- `son/clic.wav` : le son de l'appli, joué seulement si on active le bouton.
- `img/*-800.webp` : les captures en 800 px pour les téléphones, à refaire quand une capture change.
- `bureau.js` : le bureau de démonstration de l'accueil (image du visiteur, widgets, couleurs), repris du code de l'appli
