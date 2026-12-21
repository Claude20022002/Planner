# Session du 2026-12-11 · UIX-15 · `feat/uix-15-accueil-applications`

| | |
|---|---|
| Fait par | Codex |
| Chantier | UIX, bloc B du pilote |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Dernier commit de recette | `c711a20b` |

## Objectif de la session

Livrer le nouvel accueil web des applications après le visa du chef, avec les parcours, la grille d’interface et les captures comparatives.

## Plan

[Conception UIX-15](../conception/interface/uix-15-accueil-applications.md). Le chef a validé le plan et approuvé les huit propositions du § 3 le 11 décembre. La [fiche de conception](2026-12-11-feat-uix-15-accueil-applications.md) conserve le point de départ.

## Fait

- `8efe6ebb` consigne le visa et les huit réponses du chef.
- `140007c7` remplace les pictogrammes animés par les logos de Planner et ajoute la navigation aux flèches entre les tuiles autorisées.
- `7e28403b` adapte la barre et le fond du lanceur, distingue le catalogue vide d’une recherche infructueuse et ajoute les textes FR, EN et AR.
- `c711a20b` fixe les paliers de grille et vérifie les destinations, le clavier, le toucher, la droite à gauche, la coupure réseau et les états de chargement.

La barre utilise un positionnement statique sur `/applications` pour laisser les cibles du clavier visibles lorsque les commandes occupent plusieurs lignes.

## Vérifié

| Contrôle | Résultat |
|---|---|
| `npm run test:unit` | 312 sur 313, dont les 3 tests de déplacement des tuiles. Le test préexistant `ecransArabe.test.js` échoue car le sélecteur de la base `4edd3fd0` propose l’arabe. Le correctif est suivi dans la [PR #492](https://github.com/Claude20022002/Planner/pull/492). |
| `npm run lint` | 0 erreur, 16 avertissements dans des fichiers hors du lot. |
| `npm run build` | Réussi. Vite signale les gros fichiers de code générés, déjà signalés sur la version de départ. |
| `node shared/charte/generer.mjs --verifier` | Réussi. |
| Playwright Chromium | 10 parcours Applications, 11 Tableau de bord et 5 Connexion réussis. |
| Axe-core WCAG A/AA | 0 violation sur le document entier, barre comprise, en clair et en sombre. Résultat vérifié dans les parcours et sur les captures comparatives. |

Les parcours utilisent l’API locale et une base MySQL jetable. La première tentative expirait avant le chargement de la connexion avec Vite en développement. La reprise sur la version compilée a vérifié les trois rôles et les régressions. Le parcours de catalogue vide fournit une liste de rubriques vide au navigateur en mode développement, car le catalogue actuel renvoie des rubriques pour chaque rôle. Les parcours des autres modules restent à la CI.

## Captures fictives avant et après

| Format | Avant | Après |
|---|---|---|
| Bureau · 1440 × 900 · compte d’administration · français, clair | [Capture avant](captures/uix-15/avant-bureau.png) | [Capture après](captures/uix-15/apres-bureau.png) |
| Téléphone · fenêtre 390 × 844 · compte d’enseignement · anglais, sombre | [Capture avant](captures/uix-15/avant-telephone.png) | [Capture après](captures/uix-15/apres-telephone.png) |

Les deux paires montrent la page entière pour la même école fictive et le même jeu de comptes. La capture après sur téléphone dépasse la hauteur de la fenêtre à cause du défilement vertical de la grille en une colonne.

## Mesures avant et après

Point de départ `4edd3fd0`. Builds de production servis en local avec gzip et la même API fictive, administration en français, fenêtre de 1440 × 900, mouvement réduit. Trois nouveaux contextes Chrome par profil et par version. Les durées sont des médianes. Le poids est la somme de `transferSize` du document et des ressources chargées avant le clic. La destination est utilisable dès que « Ajouter un administrateur » est disponible.

| Mesure | Avant | Après |
|---|---:|---:|
| Chargement à froid de `/applications` | 571 813 octets | 537 834 octets |
| Fichier JavaScript différé de la route `Applications` | 3 789 octets | 5 755 octets |
| Tuile « Personnes » utilisable, réseau local | 1 012 ms | 1 034 ms |
| Tuile « Personnes » utilisable, Slow 3G (400 kbit/s, 400 ms) | 13 729 ms | 12 543 ms |
| De « Personnes » à la gestion des comptes, réseau local | 509 ms · 1 clic | 485 ms · 1 clic |
| De « Personnes » à la gestion des comptes, Slow 3G | 2 104 ms · 1 clic | 1 991 ms · 1 clic |

Les sept SVG source pèsent 6 976 octets au total. Vite les intègre au fichier différé de la route. Ce fichier prend 1 966 octets transférés de plus et le chargement complet en prend 33 979 de moins (5,9 %). Le chargement complet dépasse encore les 200 Ko d’EP-19. La mesure EP-17 décrit le trajet dans Planner avant et après.

## Grille d’interface pour la PR #495

| N° | Verdict et preuve |
|---|---|
| 1 | Oui. L’écran sert à ouvrir une application. Le nom de chaque destination reste visible et le champ filtre toute la liste. |
| 2 | Oui. Tab atteint la tuile active, les flèches suivent les colonnes, Entrée ouvre la destination et Tab atteint les raccourcis filtrés. La barre non fixe laisse visible le focus sur petit écran. |
| 3 | Oui. Axe-core relève 0 violation A/AA sur l’écran entier en clair et en sombre. |
| 4 | Oui. Les commandes ont un nom accessible. La recherche globale conserve une infobulle. Les logos sont décoratifs et les noms sont visibles. |
| 5 | Oui. Les cibles de la barre et les tuiles mesurent au moins 44 × 44 px. Les raccourcis filtrés et le champ gardent 44 px de hauteur. |
| 6 | Sans objet. L’écran propose des liens, des touches de navigation et une recherche. |
| 7 | Sans objet pour les données. Effacer le filtre remet le focus dans le champ et permet de ressaisir la recherche. |
| 8 | Oui. Les parcours distinguent le squelette de chargement, l’erreur de route, le catalogue vide et la recherche sans correspondance. |
| 9 | Oui pour le lanceur. Une recherche infructueuse peut être effacée. Un catalogue vide renvoie vers l’aide. L’écran d’erreur propose de réessayer. |
| 10 | Oui pour les textes du lanceur en FR, EN et AR. Les rubriques et les panneaux communs utilisent leur traduction existante ou le repli français. |
| 11 | Partiel. Les frontières communes montrent un indicateur d’attente. Sur Slow 3G, le premier chargement dépasse 10 s et l’indicateur ne présente ni progression chiffrée ni commande « Arrêter ». |
| 12 | Oui. Une colonne sous 700 px, vérification à 320 et 390 px ainsi qu’à un zoom de 200 % simulé. Le focus et le toucher permettent d’agir sans survol. |
| 13 | Oui. Les nouveaux styles d’alignement sont logiques. Le parcours arabe à 700 px contrôle le sens visuel des flèches et une rangée incomplète. |
| 14 | Prêt pour la PR. Les poids, temps et clics figurent dans cette fiche. |

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 8 | Choix du § 3 | Les huit propositions sont approuvées par le chef. | Clos |

## État laissé

UIX-15 est implémentée et commitée localement pour la [PR #495](https://github.com/Claude20022002/Planner/pull/495). Relecture, CI et écart du chargement à 200 Ko signalés au coordinateur. Les captures utilisent les logos disponibles dans la branche. Le contrôle visuel de leurs remplacements relève de la livraison VIT-09e.

## Commandes pour le chef de projet

Depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\uix-15-accueil-applications" push -u origin feat/uix-15-accueil-applications
gh pr view 495 --web
gh pr checks 495 --watch
```

La grille d’interface et le tableau de mesures sont prêts à être repris dans la description de la PR existante.

## Prompt de reprise

```text
Reprends la relecture d’UIX-15 sur feat/uix-15-accueil-applications dans
..\travaux-planner\uix-15-accueil-applications. Lis AGENTS.md, la boîte Codex,
le plan validé et docs/sessions/2026-12-11-feat-uix-15-accueil-applications-2.md.
Le lanceur, les tests, la grille et les quatre captures fictives sont commités.
Vérifie la PR #495. Suis le test préexistant du sélecteur d’arabe via #492,
l’intégration des logos VIT-09e et l’écart EP-19 consigné dans la fiche.
Les opérations de publication reviennent au chef de projet.
```
