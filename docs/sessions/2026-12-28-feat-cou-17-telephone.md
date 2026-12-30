# Session du 2026-12-28 · COU-17 · `feat/cou-17-telephone`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session « COU-17 serveur » |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-17-telephone` |
| Dernier commit | celui qui ajoute cette fiche |

## Objectif de la session

Écrire les écrans du téléphone (étape 3 du plan), sur la branche du serveur (`e9be14ec1`, PR #734).

## Plan

[cou-17-regles-depot.md](../conception/espace-de-cours/cou-17-regles-depot.md), révisé et validé par le chef le 28 décembre 2026.

## Fait

- **Étudiant** (`mobile/src/devoir/PointsAVerifier.jsx`) : une case par point, au-dessus de « Rendre ma copie ». Le bouton dit combien il en reste. Les cases ne sont pas enregistrées. Elles se vident quand la copie est arrivée, et restent cochées si l'envoi échoue. Un point que l'enseignant corrige redevient à cocher.
- **Enseignant, nouveau devoir** (`mobile/src/enseignant/devoirs/ChampsPoints.jsx`) : cinq champs au plus, repris du dernier devoir de la classe. Une saisie commencée n'est jamais remplacée.
- **Enseignant, devoir publié** (`PointsPublies.jsx`) : corriger ou retirer un point, jamais en ajouter.
- `shared/devoirs/pointsAVerifier.js` : `pointsSaisis` et `pointsLus`, aussi pour le site.

Écrire un point dépend de `POINTS_A_VERIFIER_ACTIFS`, éteint. Le lire ne dépend que de la réponse du serveur : les points déjà écrits restent lus. Sans point, l'écran de l'étudiant est celui d'avant.

L'application du téléphone n'a que le français et l'anglais : les textes sont écrits dans ces deux langues. L'arabe viendra avec le site.

## Vérifié

- Tests du téléphone : `points-a-verifier.test.js` (20 cas), les autres tests des devoirs et du cours, et les gardes de textes : 18 fichiers, tous réussis.
- ESLint sur `mobile/src` entier : 0 erreur, 5 avertissements dans des fichiers non touchés. Neutralité bonne.
- **Pas encore fait** : la suite entière du téléphone et les tests du serveur (la CI les jouera ; `shared/devoirs/pointsAVerifier.js` gagne deux fonctions, ses bornes ne changent pas), et aucun essai sur un téléphone ou un émulateur : le rendu à 320 px, à 200 % et au lecteur d'écran n'a pas été vu.

## Questions

Aucune.

## État laissé

- COU-17, étape 3 (téléphone) → écrite, éteinte, à relire.
- COU-17, étape 4 (site) : pas commencée.

## Reste à faire, dans l'ordre

1. Fusion de #734, puis réunir `main` dans cette branche.
2. Relecture, envoi par la coordination, CI.
3. Recette sur un téléphone, interrupteurs allumés des deux côtés : clair et sombre, 320 px, texte à 200 %, lecteur d'écran, point écrit en arabe.
4. Site (étape 4).

## Commandes pour le chef de projet

Rien à lancer maintenant : la coordination relit et pousse.

## Prompt de reprise

```text
Tu reprends COU-17 (points à vérifier avant de rendre une copie), étape 3 : le téléphone, chantier COU,
sur la branche feat/cou-17-telephone, posée sur feat/cou-17-serveur (PR #734),
dans le dossier ..\travaux-planner\cou-17-telephone.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
..\travaux-planner\hors-depot\reprises-2026-12-28\regles-communes.md,
la conception docs/conception/espace-de-cours/cou-17-regles-depot.md
et cette fiche (docs/sessions/2026-12-28-feat-cou-17-telephone.md).
Fait : écrans de l'étudiant et de l'enseignant, éteints, avec leurs tests.
Reste : corrections de la relecture et de la CI, recette sur un téléphone, puis le site (étape 4).
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; commits en local, sans co-auteur,
jamais de git push ; SHA complet à « Coordination Cursor pour Planner » ; suivi.md non modifié.
mobile/node_modules est une jonction : aucune installation, ne supprimer aucun dossier de travail.
```
