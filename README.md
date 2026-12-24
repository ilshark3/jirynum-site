# jirynum-site

Site de [Jirynum](https://github.com/ilshark3/jirynum-app), en ligne sur <https://jirynum.freeboxos.fr/>.

HTML, CSS et JavaScript simples. Le serveur sert les fichiers tels quels.

- `source/` : les modèles des pages, en français et en anglais côte à côte. **C'est ici qu'on modifie les textes**, puis `python3 source/generer.py` recrée les pages. À relancer aussi après un changement de `style.css` ou d'un script, sinon les navigateurs gardent l'ancien.
- `index.html`, `dotfile.html`, `nouveautes.html` et `en/` : les pages créées, à ne pas modifier à la main.
- `style.css`, `script.js`, `langue.js`, `img/` : partagés par toutes les pages.

## Changer les textes depuis le site

1. Ouvrir une fois `https://jirynum.freeboxos.fr/?modifier` : un bouton « Modifier les textes » apparaît, dans ce navigateur seulement (`?modifier=non` l'enlève).
2. Cliquer sur un texte et le changer. Tout est gardé dans le navigateur, le site public ne change pas.
3. « Copier pour Claude », puis coller la liste dans la conversation.

La liste donne chaque texte « Avant » et « Après ». Pour l'appliquer : changer le texte dans `source/` (les textes communs sont dans `base.html`, ceux des raccourcis dans `generer.py`), le traduire à côté, lancer `python3 source/generer.py`, puis envoyer. Le code est dans `modifier.js`.
