# assets/images/

Ce dossier est vide par défaut : le site affiche des monogrammes/dégradés
générés en CSS à la place des photos et captures d'écran, donc rien n'est
"cassé" tant que vous n'ajoutez pas vos propres fichiers.

Pour utiliser vos vraies images, ajoutez les fichiers ci-dessous puis
remplacez le bloc `.portrait-frame__monogram` / `.about__photo-monogram`
correspondant dans `index.html` par une balise `<img>` (l'attribut `src`
et le commentaire à suivre sont déjà indiqués juste au-dessus de chaque
bloc dans le code) :

- `profile.jpg` — grande photo professionnelle utilisée dans le Hero
- `about.jpg` — photo utilisée dans la section « À propos »
- captures d'écran de vos projets pour la section Galerie (ex. `projet-1.jpg`, `projet-2.jpg`, …) :
  remplacez alors le contenu de `.gallery__item` (actuellement une icône sur fond dégradé)
  par `<img src="assets/images/projet-1.jpg" alt="...">`

Formats recommandés : `.jpg` ou `.webp`, compressés pour le web (< 300 Ko par image).
