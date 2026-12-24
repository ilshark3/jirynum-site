# jirynum-site

Site de [Jirynum](https://github.com/ilshark3/jirynum-app), en ligne sur <https://jirynum.freeboxos.fr/>.

HTML, CSS et JavaScript simples. Le serveur sert les fichiers tels quels.

- `source/` : les modèles des pages, en français et en anglais côte à côte. **C'est ici qu'on modifie les textes**, puis `python3 source/generer.py` recrée les pages.
- `index.html`, `dotfile.html`, `nouveautes.html` et `en/` : les pages créées, à ne pas modifier à la main.
- `style.css`, `script.js`, `langue.js`, `img/` : partagés par toutes les pages.
