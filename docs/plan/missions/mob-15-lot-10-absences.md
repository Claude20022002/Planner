# Mission · MOB-15, lot 10 · écrans d'absences et de dépôt de la version C

| | |
|---|---|
| État | **ouverte** le 2026-12-12, 0 h 57 |
| Agent | **Codex dans VS Code** (sans éditeur, il ne peut pas commiter) |
| Modèle recommandé | modèle moyen suffit (lot M, plan déjà visé) ; le plus fort si G6-9 demande de toucher l'envoi |
| Attribuée le | 2026-12-12, par le coordinateur, sur la priorité du chef (finir la version C côté étudiant) |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D ; audit [MOB-15](../../conception/application/mob-15-audit-ecrans.md), § 10 (G6-a, G6-b) et § 13 (lot 10) |
| Fonction | lot 10 de l'audit : constats G6-1 à G6-9 sur les écrans d'absences et de dépôt de la version C · taille M |
| Branche | `feat/mob-ab-c-absences`, créée depuis `feat/mob-ab-c` à `16ee6e14` (non poussée) |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` (créé par le coordinateur) |
| Plan | l'audit MOB-15, visé ; pas de nouveau plan. Une question avant toute supposition |

## Pourquoi ce découpage

L'agent de Cursor fait les lots 1 à 9, puis G11-7 et le lot 12, sur `feat/mob-ab-c`. Les quatre fichiers du lot 10 n'apparaissent dans aucun autre lot, sauf le lot 12 (échelle de texte et d'espaces), qui vient en dernier, après l'intégration de cette branche.

## Périmètre d'écriture

- `mobile/src/app/etudes/absences.jsx`, `mobile/src/app/etudes/deposer.jsx`
- `mobile/src/etudes/LigneAbsence.jsx`, `mobile/src/etudes/Diagrammes.jsx`, `mobile/src/etudes/diagrammesAbsences.js`
- leurs tests dans `mobile/__tests__/` (fichiers neufs, nommés `absences-*.test.js` ou `deposer-*.test.js`)
- sa fiche de session dans `docs/sessions/`

Ne pas toucher : `mobile/src/justificatifs/**` (l'ami du chef y corrige D-1, D-2 et les textes), `mobile/src/api/donnees.js`, `shared/charte/**`, `mobile/tailwind.config.js` (lot 12), tout autre écran, `docs/plan/suivi.md`, `docs/plan/decisions.md`. Les textes se prennent dans `justificatifs/textes.js` tels qu'ils sont ; une clé qui manque est une question au coordinateur.

## Ce qui est décidé

- G6-1 à G6-8 comme proposé dans l'audit (textes de `main` : `intro`, `depose`, `absencesCouvertes`, `confirmerRetrait`, `depot.pourAbsences`, `depot.choisi`, `depot.enlever`).
- G6-5 et G6-6 : les deux composants sont déjà dans `mobile/src/etudes/` (question 5 de l'audit).
- **G6-9** : l'indicateur dans le bouton (`depot.reduction`, puis `depot.envoi`) se fait ici. La progression et « Arrêter » demandent de changer `deposer` dans `justificatifs/api.js`, que l'ami du chef corrige (D-1) : ils attendent la fusion de `fix/vsc-03a-lecture-fichier` et viennent dans un second commit, après accord du coordinateur.

## Critère de « terminé »

Un commit par groupe de constats, chacun avec son test (rôle, nom et état lus ; « rien n'est effacé avant la confirmation » pour G6-4). Tests du mobile verts, `node scripts/verifier-neutre.mjs` propre. Fiche de session avec son prompt de reprise. L'agent de Cursor intègre ensuite la branche dans `feat/mob-ab-c` par une fusion simple.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12, 0 h 57 | fiche écrite ; dossier créé depuis `16ee6e14` ; consigne déposée chez Codex | ouverte |
| 2026-12-12, 10 h 50 | rapports de 9 h 52, 10 h 22 et 10 h 33 lus : G6-1 à G6-9 faits hors progression, recette sur l'émulateur, 656 tests déclarés ; #500 ouverte vers `feat/mob-ab-c` ; second lot (progression, « Arrêter ») accordé, au signal | à relire |
| 2026-12-12, 12 h 06 | **lot 10 relu, prêt à intégrer** (`96b4dc97`) : G6-1 à G6-8 et l'indicateur de G6-9 conformes à l'audit, périmètre tenu, 656/656 rejoués par le coordinateur, neutralité propre. Le point signalé par Codex est confirmé : `octets` à passer à `deposer` ; il est confié à la session de la version C, à l'intégration. G6-9 (progression, « Arrêter ») : attendre le signal | prêt |
| 2026-12-12, 13 h 25 | intégration dans C relue (`2ac7990a`) ; **signal de G6-9 donné** ; la roue de `absences.jsx` et l'exception de `couleurs-etat.test.js` s'ajoutent au périmètre | ouverte |
