# Session du 2026-12-12 · MOB-15, lot 10 · `feat/mob-ab-c-absences`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C côté étudiant |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` |
| Branche au début du contrôle | `375e16f8` |

## Objectif

Vérifier la fusion de #501, l'intégration locale de #500 à l'étape 4 de MOB-12 et le passage de `fichier.octets` à `deposer`.

## Vérifié

- Les références GitHub donnent `30af516d` pour `main`, `f4d39dfc` pour la tête de #501 et `375e16f8` pour celle de #500. `main` contient #499 (`24c465eb`) et les textes de #501 en sont encore absents.
- La branche locale `feat/mob-ab-c` est à `b65ee9f0`. Elle ne contient ni #499 ni le commit livré pour #500 (`75455c00`). Le dossier de MOB-12 contient encore les modifications du lot 2.
- Dans `mobile/src/app/etudes/deposer.jsx`, les deux branches passent `uri` et `type` à `deposer`. Le test de #500 attend exactement ces deux clés. Avec les fonctions de #499 et une lecture simulée, l'appel sans `octets` a renvoyé `LECTURE` sans envoi. L'appel avec la taille exacte a déclenché un `POST` simulé.
- Tests du mobile : 95 suites et 656 tests réussis. Contrôle de neutralité et `git diff --check` réussis.

## État laissé

MOB-15, lot 10 : #500 attend son intégration locale par la session MOB-12. Le dernier message de la boîte définit le périmètre de G6-9 et réserve le démarrage à un signal distinct. Aucun nouveau signal reçu au contrôle.

## Reste à faire

1. À l'étape 4 de MOB-12, vérifier que `mobile/src/app/etudes/deposer.jsx` transmet `fichier.octets` à `deposer`, que le test de l'écran l'exige et qu'un PDF fictif peut être déposé.
2. Au signal du coordinateur, intégrer `feat/mob-ab-c` dans `feat/mob-ab-c-absences` et reprendre G6-9. Afficher la progression après 1 s, proposer « Arrêter » après 10 s et vérifier que la requête est effectivement arrêtée. Le périmètre accordé comprend `mobile/src/justificatifs/api.js` et les textes français et anglais de `mobile/src/justificatifs/textes.js`.

## Commandes pour le chef de projet

```powershell
gh pr view 501 --json state,mergeCommit
git -C "..\travaux-planner\mob-ab-c-absences" push origin feat/mob-ab-c-absences
```

La branche de #500 existe déjà. La commande `push` publie cette fiche.

## Prompt de reprise

```text
Reprends MOB-15, lot 10, sur feat/mob-ab-c-absences. Lis la boîte Codex et
docs/sessions/2026-12-12-feat-mob-ab-c-absences-5.md. Vérifie la fusion de #501
et l'intégration locale de #500 à l'étape 4 de MOB-12. Vérifie le passage de
fichier.octets à deposer, le test de l'écran et un dépôt de PDF fictif. Au signal
du coordinateur, intègre feat/mob-ab-c dans ta branche et reprends G6-9 selon
le périmètre accordé. Progression après 1 s, « Arrêter » après 10 s et test de
l'arrêt réel de la requête.
```
