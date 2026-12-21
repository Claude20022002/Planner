# UIX-15 · Illustration du fond de l’accueil Applications

| | |
|---|---|
| Fonction | UIX-15 · accueil web après connexion |
| Conception de référence | [UIX-15](uix-15-accueil-applications.md), proposition 5 |
| État | Validé par le chef le 11 décembre 2026, aperçu et trois propositions approuvés |

## Objet

Ajouter une illustration originale et légère au fond de `/applications`. Le chef a choisi l’option illustrée à la relecture du commit `20b0f22f`. Le décor évoque l’organisation d’une journée d’école à travers des feuilles pliées et des formes de planning. Il occupe le coin inférieur de la page, à la fin du sens de lecture. Les zones des tuiles, de la recherche et de la barre restent lisibles.

## Proposition à valider

1. **Illustration et placement.** Valider l’aperçu de feuilles de papier pliées bleu grisé et pervenche. Sur bureau, placer le dessin en bas à la fin du sens de lecture. Sur téléphone, le réduire et le placer au-dessous de la grille. Utiliser la même illustration dans les deux thèmes, avec une opacité ajustée, sur le fond de charte prévu par le plan. Le décor reste statique.
2. **Poids.** Proposer un seul fichier WebP transparent d’au plus 15 Kio pour le décor, servi depuis Planner et chargé avec une priorité basse. Mesurer le poids de la ressource et le transfert complet à froid. Vérifier la médiane Slow 3G de la première tuile utilisable avec le protocole de la fiche UIX-15.
3. **Livraison.** Intégrer sur la branche UIX-15 après visa et actualiser #495 avec les captures et les mesures correspondant à sa nouvelle tête. Le chef publie la branche.

## Fichiers et recette

- `frontend/src/components/layouts/DashboardLayout.jsx` et un WebP dans les ressources source du lanceur. Utiliser une image décorative vide pour les technologies d’assistance et sans interaction. Les propriétés logiques positionnent le décor en RTL.
- `frontend/tests/parcours/applications.spec.cjs` pour protéger le rendu par route, la place du décor et l’absence de débordement à 320 px. Rejouer les parcours Applications avec les trois rôles, le zoom à 200 %, axe-core A/AA en clair et sombre et le mouvement réduit.
- Ajouter des captures fictives en clair et sombre après intégration. Consigner la taille du WebP, les transferts à froid et la mesure Slow 3G dans la fiche de session et la description de #495.
- Refaire le contrôle des logos VIT-09e lorsque leurs SVG arrivent, sur le rendu qui sera alors en vigueur.

Le motif est une proposition générée avec l’outil d’image intégré. Le PNG de l’aperçu pèse 1 218 916 octets. Le fichier WebP de production reste à exporter et à mesurer après approbation.

## Avenant. Nuages de fond

Le chef demande quelques nuages discrets dans le fond d’Applications. Ajouter des dégradés radiaux statiques répartis sur l’écran, en clair et en sombre. Leur bleu vient de la charte. L’illustration des feuilles pliées reste au bas de la page. Les nuages sont appliqués au fond de la route `/applications` et ne chargent aucune image.

Vérifier les captures en clair et en sombre. Contrôler le fond sur Applications et son absence après navigation. Rejouer axe-core et noter le poids du premier chargement.

## Avenant du 12 décembre. Logo de l’école et logo Planner

Le chef demande le logo de l’école dans la barre de l’accueil Applications et le logo Planner en bas à gauche du fond, avec une visibilité comparable aux nuages. La barre lit l’identité déjà chargée pour l’école connectée. Elle affiche son image ou son nom court si l’image est absente ou indisponible. Le titre Applications identifie la page lorsque le site utilise l’identité générique.

Le décor affiche le logo horizontal officiel de Planner à faible opacité, dans sa variante claire ou sombre. Le logo se place à gauche et les feuilles pliées à droite, y compris pour l’interface de droite à gauche. Les deux images sont décoratives et restent au-dessous du contenu sur téléphone.

Modifier la variante utilisée par Applications dans `MarquePlanner.jsx` et isoler les deux images du fond dans `DecorApplications.jsx`. Vérifier le logo configuré et le repli sur le nom avec des données fictives. Contrôler les deux thèmes, le placement à 320 px, la navigation et le poids transféré.

## Correction du 12 décembre. Logo au chapeau et à l’horloge

Le chef désigne `vitrine/public/favicon.svg` comme source du logo de fond. Le lanceur en embarque une copie identique dans ses ressources publiques. Le build du frontend reçoit son propre dossier et les fichiers partagés. Le dessin carré se place en bas à gauche à 9 % d’opacité en clair et en sombre. La barre continue de prendre le logo configuré pour l’école.

Vérifier le chargement du bon SVG, son placement à 320 px en arabe et le rendu en clair et en sombre. Reprendre les captures et mesurer le transfert à froid.
