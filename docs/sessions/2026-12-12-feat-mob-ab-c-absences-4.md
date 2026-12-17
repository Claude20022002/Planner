# Session du 2026-12-12 · MOB-15, lot 10 · `feat/mob-ab-c-absences`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C côté étudiant |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` |
| Dernier commit de code | `2d241cc6` |

## Objectif

Vérifier l'intégration de #500 à l'étape 4 de MOB-12 et relever le signal de reprise de G6-9.

## Vérifié

- GitHub confirme #499 fusionnée dans `main` (`24c465eb`), #501 ouverte (`f4d39dfc`, avec le conflit résolu) et #500 ouverte vers `feat/mob-ab-c` (`75455c00`).
- `feat/mob-ab-c` est à `b65ee9f0`, avec les changements du lot 2 dans le dossier de travail. Ni #499 ni la tête de #500 (`75455c00`) ne sont dans l'historique de cette branche locale. Le lot 10 attend son intégration à l'étape 4 de MOB-12.
- Les deux suites ciblées `deposer-version-c` et `absences-version-c` passent (7 tests). `git diff --check 16ee6e14..75455c00` passe.
- Le test de l'écran simule `deposer` et attend un appel avec `uri` et `type` seuls. Avec #499, `lireFichierLocal(uri, octets)` exige de comparer la taille lue à `octets`. Si l'appel de `mobile/src/app/etudes/deposer.jsx` arrive tel quel sur C, le dépôt échoue avec `LECTURE` avant tout envoi, y compris pour un fichier valide.

## État laissé

Le message de 10 h 46 accorde le périmètre de G6-9 (progression après 1 s, « Arrêter » après 10 s, arrêt réel vérifié et modifications autorisées dans `justificatifs/api.js` et les textes français et anglais). Il réserve le démarrage à un signal distinct, après #499 et #501 sur `main`, puis l'intégration prévue dans la version C. Aucun code n'a été modifié sur cette étape.

## Reste à faire

1. Lors de l'intégration à l'étape 4 de MOB-12 avec #499 et #501, proposer de transmettre `fichier.octets` à `deposer` et de vérifier le contrat dans le test de l'écran, puis de vérifier le dépôt d'un PDF fictif.
2. Après le signal du coordinateur, intégrer `feat/mob-ab-c` dans `feat/mob-ab-c-absences` et reprendre G6-9 suivant le périmètre accordé.

## Commandes pour le chef de projet

```powershell
gh pr view 501 --json state,mergeCommit
git -C "..\travaux-planner\mob-ab-c-absences" push origin feat/mob-ab-c-absences
```

La commande `push` publie la fiche sur la branche de #500. L'intégration se fait localement sur `feat/mob-ab-c` par la session MOB-12.

## Prompt de reprise

```text
Reprends MOB-15, lot 10, sur feat/mob-ab-c-absences. Lis la boîte Codex et
docs/sessions/2026-12-12-feat-mob-ab-c-absences-4.md. #499 est sur main.
Vérifie #501 sur main, puis l'intégration locale de #500 à l'étape 4 de MOB-12.
À cette intégration, vérifie que l'écran transmet fichier.octets à deposer
et que le test couvre le contrat de lecture de #499. Au signal du coordinateur,
intègre feat/mob-ab-c dans ta branche et reprends G6-9 : progression après 1 s,
« Arrêter » après 10 s et test de l'arrêt réel de la requête.
```
