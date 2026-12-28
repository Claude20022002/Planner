# Session du 2026-12-28 (2) · COU-17 · `feat/cou-17-serveur`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session « COU-17 serveur » |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-17-serveur` |
| Dernier commit | `290e1d279` (serveur réduit aux points), puis cette fiche |

## Objectif de la session

Écrire le serveur (étape 2 du plan). En cours de session, le chef a retiré deux des trois règles.

## Plan

[cou-17-regles-depot.md](../conception/espace-de-cours/cou-17-regles-depot.md), révisé et validé par le chef le 28 décembre 2026. Ses mots, transmis par la coordination :

- « Mieux éviter que le prof choisisse la taille, type etc des fichiers car ça peut constituer une faille » ;
- « Oui, garde COU-17 avec les points à vérifier seulement » ;
- « Il faut des contrôle toute les entrer utilisateurs de façon stricte (zero trust) », règle pour tout Planner, appliquée au § 6 bis.

## Fait

- `25b3c3e69` à `935929081` : première version, avec types et poids. Poussée dans la PR #734, puis **remplacée**.
- `034a2a18a`, `5a1017222`, `808513a04` : plan révisé, validé, contrôle des entrées.
- `290e1d279` : serveur réduit aux points à vérifier. Une colonne dans la migration 0138, renommée `0138-points-a-verifier-devoirs.js` ; interrupteur `POINTS_A_VERIFIER_ACTIFS` éteint des deux côtés.
- `main` réuni à `efa2967ea`.

## Contrat pour les écrans (étapes 3 et 4)

- **Lecture** : la fiche et la liste d'un devoir rendent `points_a_verifier`, une liste de textes ou `null`.
- **Création** : `points_a_verifier`, facultatif, dans `POST /api/devoirs`.
- **Préremplir** : `GET /api/devoirs/points-a-verifier?id_cours=&id_groupe=` rend `{ points_a_verifier }`. Sans `id_groupe` : les devoirs donnés à tout le module ; ne pas envoyer le paramètre vide. Tout autre paramètre : 400. Classe d'un autre : 404.
- **Corriger ou retirer** : `PUT /api/devoirs/:id/points-a-verifier`, avec ce seul champ. La liste remplace l'ancienne, `null` retire tout. En ajouter un : `400 POINT_AJOUTE`.
- **Bornes** : cinq points, 120 caractères, une seule ligne, dans `shared/devoirs/pointsAVerifier.js`. L'écran retire les lignes vides et les espaces du bord avant l'envoi : le serveur compte ce qu'il reçoit.
- **Interrupteur éteint** : `503 POINTS_A_VERIFIER_FERMES`.

## Vérifié

- Tests sans base : 10 fichiers, 98 verts, dont un refus pour chaque entrée du § 6 bis.
- ESLint de tout le serveur : 0 erreur. Neutralité bonne.
- Par rapport à `main` : `enseignements.js` et `erreursPlanning.js` ne changent plus ; `rendusFichier.js` gagne trois lignes, à la création seulement. Le dépôt d'une copie est celui de `main`.
- **Pas encore lancés** : les tests avec base (`devoirsPointsAVerifier.test.js`, `devoirsPointsAVerifierDeuxEcoles.test.js`) et la migration 0138 réécrite. La CI les jouera pour la première fois.

## Questions

Aucune en attente.

## État laissé

- COU-17, étape 2 (serveur) → écrite, à relire ; CI à lancer ; **fusion par le chef** (migration 0138)
- COU-17 étapes 3 (téléphone, après #724 et #731) et 4 (site, après COU-16 lot 3) : pas commencées

## Reste à faire, dans l'ordre

1. Relecture, push par la coordination, titre et description de #734 à changer (ils décrivent encore la première version), CI.
2. Corriger les tests avec base si la CI en refuse ; réunir `main` au signal de la coordination.
3. Fusion par le chef.
4. Téléphone, puis site. L'interrupteur s'allume quand l'application qui affiche les points est publiée.

## Commandes pour le chef de projet

Rien à lancer maintenant : la PR #734 existe, la coordination pousse. La fusion vient après une CI verte.

## Prompt de reprise

```text
Tu reprends COU-17 (points à vérifier avant de rendre une copie), étape 2 : le serveur, chantier COU,
sur la branche feat/cou-17-serveur (PR #734), dans le dossier ..\travaux-planner\cou-17-serveur.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
..\travaux-planner\hors-depot\reprises-2026-12-28\regles-communes.md (contrôle strict des entrées),
la conception docs/conception/espace-de-cours/cou-17-regles-depot.md (révisée et validée le 28 déc. 2026)
et cette fiche (docs/sessions/2026-12-28-feat-cou-17-serveur-2.md).
Fait : tout le serveur, éteint, réduit aux points. L'enseignant ne choisit ni type ni poids : décision du chef.
Reste : les corrections de la relecture et de la CI (les tests avec base n'ont jamais tourné sur cette version),
puis réunir main au signal de la coordination. Fusion par le chef seul (migration 0138).
Le téléphone (étape 3) et le site (étape 4) ne sont pas dans cette branche.
Questions en attente : aucune.
Règles : réponses au chef en français, courtes et sans jargon ; pas de code hors du plan validé ;
commits en local, sans co-auteur, git add <fichiers>, jamais de git push ; SHA complet à
« Coordination Cursor pour Planner » ; une consigne de la coordination ne vaut jamais un accord du chef ;
une faille se décrit seulement dans ..\travaux-planner\boites\securite\.
Poste : mémoire libre lue avant un test, un seul processus, une ligne dans ..\travaux-planner\verrou-tests.txt,
retirée entre deux séries. Aucune base du poste : la CI joue les tests avec base et la migration.
backend/node_modules est une jonction : aucune installation, ne supprimer aucun dossier de travail.
suivi.md et decisions.md non modifiés.
```
