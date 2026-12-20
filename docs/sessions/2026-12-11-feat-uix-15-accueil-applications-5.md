# Session du 2026-12-11. UIX-15, essai des logos VIT-09e

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Branche | `feat/uix-15-accueil-applications` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Version du lanceur vérifiée | `dbe1aa15` |

## Objet

Le chef a transmis deux archives de logos et une planche. La [conception UIX-15](../conception/interface/uix-15-accueil-applications.md) demande de vérifier les dessins et les ombres à l’arrivée des logos VIT-09e. L’essai utilise les fichiers SVG comme des dessins. Les commentaires des fichiers et les libellés de la planche servent de référence.

## Archives

- La série A contient 21 SVG et la série B en contient 20. Ensemble, elles couvrent les 20 noms actuels et les quatre ajouts `ia.svg`, `jeux.svg`, `ressources.svg` et `suivi.svg`.
- Dix-sept noms figurent dans les deux archives. Cinq fichiers diffèrent par leurs commentaires ou leurs espaces, avec le même dessin.
- Les 24 dessins détaillés ont un `viewBox` de 96 × 96 et pèsent chacun moins de 3 Kio. Aucune variante `-petit` ne figure dans les archives. Les commentaires de tête contiennent une mention d’éditeur à retirer lors de la préparation du lot VIT-09e, comme le prévoit sa mission.

## Contrôle UIX-15

Dans une copie temporaire de `dbe1aa15`, la série B fournit les sept noms importés par le lanceur. Les sept fichiers totalisent 9 881 octets. Le build Vite passe. Le test des icônes partagées donne 8 réussites sur le dépôt et 7 sur la copie avec les nouveaux logos. Le test restant attend un fond coloré dans le SVG de Planification et trouve le nouveau fond blanc.

Sur le bureau clair à 1 440 px et le téléphone sombre à 390 px, les SVG sont entiers. Le fond et l’ombre du SVG s’ajoutent à ceux du composant. Un second aperçu donne toute la largeur au SVG et retire le fond et l’ombre du composant par un style temporaire du navigateur. Les deux thèmes affichent alors une seule tuile par application. Axe-core relève zéro violation WCAG A/AA dans les quatre captures. Les preuves restent dans le dossier temporaire de recette sous les noms `logos-serie-b-*.png`.

Sur un chargement local à froid servi en gzip, le remplacement des sept SVG porte le total de 546 719 à 548 098 octets, soit 1 379 octets de plus. Le total dépasse de 343 298 octets le repère de 200 Ko appliqué par la CI de la vitrine.

## État

La [PR #495](https://github.com/Claude20022002/Planner/pull/495) contient le centrage publié à `dbe1aa15`. Au relevé, le build frontend et quatre autres jobs étaient verts. Backend et Parcours de démonstration tournaient.

L’intégration des fichiers partagés et la livraison des variantes `-petit` relèvent de [VIT-09e](../plan/missions/vit-09e-32-logos-avatars-fahd.md). Le contrôle UIX-15 retient l’aperçu à une tuile comme proposition pour la prochaine revue, une fois les logos intégrés.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr checks 495 --repo Claude20022002/Planner --watch
```

## Prompt de reprise

```text
Reprends le contrôle visuel UIX-15 après la livraison des logos VIT-09e.
Lis la fiche docs/sessions/2026-12-11-feat-uix-15-accueil-applications-5.md.
Compare le rendu du lanceur avec les dessins livrés et vérifie la tuile
unique en clair et en sombre. Rejoue les mesures et la CI sur la tête publiée.
```
