# 🦁 Zoo Clicker

Un petit jeu « clicker » où tu construis ton zoo : vends des billets au guichet, adopte des animaux, construis de nouveaux enclos et regarde les visiteurs se promener !

Le jeu est fait en HTML/CSS/JS pur : pas de build, pas de serveur, pas de base de données.

## Jouer

- **Guichet 🎟️** : clique pour vendre des billets.
- **Carte du zoo** : une vue 2D avec les enclos, la buvette, la boutique et le petit train. Les visiteurs se baladent dans les allées d'un enclos à l'autre. Touche un emplacement pour ouvrir sa fiche.
- **Onglet 🏡 Enclos** (barre latérale) : construis de nouveaux enclos et adopte des animaux (x1, x10 ou Max). Plus tu as d'animaux, plus tu attires de visiteurs, qui paient chacun leur billet.
- **Paliers** : à 10, 25, 50 et 100 animaux d'une espèce, leur attractivité double. Un enclos contient au maximum 100 animaux.
- **Niveaux max** : chaque amélioration a un niveau maximum (de 3 pour le petit train à 25 pour le guichetier).
- **Trophées 🏆** : remplis tous les enclos d'un zoo pour gagner son trophée (+25 % de renommée).
- **Zoo Perso ⭐** : chaque espèce complète (100/100), quel que soit son zoo, rejoint ta collection. Dans le Zoo Perso, tu choisis lesquelles exposer dans 8 enclos, puis tu les parcours en carrousel, un grand enclos à la fois : flèches, points, flèches du clavier ou glissement du doigt. C'est ta vitrine de trophées, avec un rendu plus réaliste : emojis en couleur, textures, clôtures en bois et visiteurs qui passent.
- Chaque zoo a exactement **8 enclos et 2 bâtiments bonus** (buvette et boutique).
- **Améliorations** : prix du billet, guichet automatique, buvette, boutique, petit train…
- **Onglet Zoos** : ouvre de nouveaux zoos, chacun dans son lieu avec ses propres animaux : la Ferme du Bocage (Normandie), le Safari de la Savane (Kenya), la Station Banquise (cercle polaire), le Temple de la Jungle (Bornéo) et le Grand Aquarium (Grande Barrière de corail). Chaque zoo est plus difficile que le précédent, avec des prix plus élevés et une hausse de prix plus forte. Il augmente aussi ta renommée : +50 % de revenus dans tous tes zoos. Les zoos gagnent tous de l'argent en même temps.
- **VIP ⭐** : de temps en temps, un VIP apparaît. Clique dessus pour un bonus !

## Sauvegarde

- Sauvegarde automatique dans le navigateur (`localStorage`), toutes les 10 s et à la fermeture.
- Quand tu reviens, tu touches 50 % de tes revenus pendant ton absence (8 h maximum).
- **Options → Exporter** donne un code de sauvegarde. Colle-le dans **Importer** sur un autre appareil ou un autre navigateur pour retrouver ta partie.

## Mettre en ligne sur GitHub Pages

1. Crée un dépôt sur GitHub et envoie-y `index.html`, `style.css` et `game.js`.
2. Dans le dépôt : **Settings → Pages → Build and deployment**, choisis la branche `main` et le dossier `/ (root)`.
3. Au bout d'une minute environ, le jeu est en ligne à l'adresse `https://<ton-pseudo>.github.io/<nom-du-depot>/`.

## Tester en local

Ouvre un terminal dans ce dossier, puis :

```
python -m http.server 8765
```

Ensuite, ouvre http://localhost:8765 dans ton navigateur.
