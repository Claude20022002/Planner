# Session du 2026-12-28 · COU, qui gère un devoir · `fix/devoirs-portee-classe`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), session « Cours étudiant » |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\fix-devoirs-portee-classe` |
| Base | `main` à `82c142ffc` (#734 fusionnée) |

## Objectif de la session

Appliquer à tous les devoirs la règle décidée par le chef le 28 décembre.

## Plan court

- **Règle** : un devoir se gère par son auteur, un enseignant qui a la classe visée (remplaçant compris) et le responsable de la filière.
- **Devoir donné à tout le module** : son auteur et le responsable de la filière.
- **Tous les autres** : 404, comme pour un devoir qui n'existe pas.
- **Où** : une seule écriture, dans `services/devoirs/accesDevoir.js`, pour les devoirs fichier et les devoirs quiz. Elle s'appuie sur `peutViserClasse`, déjà utilisée à la création.

## Fait

- `accesDevoir.js` : la règle, et 404 pour tous les refus.
- `rendusFichier.js` : même refus pour la lecture d'une copie.
- `services/quiz/devoirs.js` : la même règle. Le responsable pédagogique garde ses droits dans sa portée.
- Suppression d'un devoir quiz : son auteur et les responsables.
- Tests : `devoirsPortee.test.js`, nouveau ; quatre fichiers adaptés (404 au lieu de 403).
- Fichier du module COU à jour.

## Vérifié

- ESLint sur les services et les tests touchés : 0 erreur, un avertissement de longueur sur `services/quiz/devoirs.js`, qui dépassait déjà 300 lignes.
- Tests sans base : 186 verts (devoirs, droits, architecture), et la suite des routes déclarées, verte aussi.
- Neutralité : rien à signaler.

## Non vérifié

Tests avec base, **jamais joués** sur cette branche ; la coordination les lancera sur une base commune :

- `backend/tests/integration/devoirsPortee.test.js` (nouveau)
- `backend/tests/integration/devoirs.test.js`
- `backend/tests/integration/devoirsFichier.test.js`
- `backend/tests/integration/devoirsReglesRetard.test.js`
- `backend/tests/integration/devoirsPointsAVerifier.test.js`

À rejouer avec eux, non modifiés mais sur le même chemin : `devoirsThemes.test.js`, `devoirsFichierConservation.test.js`, `devoirsPointsAVerifierDeuxEcoles.test.js`, `mesClasses.test.js`, `quizIa.test.js`, `habilitations/routes.cours.test.js`.

## Compatibilité

Mêmes routes, mêmes réponses pour qui a le droit. Le site et le téléphone ont déjà une phrase pour un devoir introuvable : pas de rupture pour les versions installées.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Qui supprime un devoir quiz, copies comprises ? Proposition : son auteur et les responsables. | oui, chef de projet, 28 déc. | codé ainsi |

## Reste à faire, dans l'ordre

1. Jouer les tests avec base, corriger ce qu'ils montrent.
2. Pousser, ouvrir la PR ; fusion par le chef.

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) : règle codée et relue, à éprouver avec une base.

## Prompt de reprise

```text
Tu reprends la règle « qui gère un devoir » (chantier COU), sur fix/devoirs-portee-classe, dans ..\travaux-planner\fix-devoirs-portee-classe.
Lis AGENTS.md et docs/sessions/2026-12-28-fix-devoirs-portee-classe.md.
Fait : le code, les tests écrits. Reste : jouer les tests avec base (liste dans la fiche).
Règles : commits en local, ni push ni fusion ; textes publics neutres ; le SHA complet va à « Coordination Cursor pour Planner ».
```
