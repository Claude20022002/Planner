# Session du 2026-12-24 · Le job de la vitrine tourne sur toute PR · `chore/vit-paths-workflow`

| | |
|---|---|
| Fait par | session Claude de Cursor (Opus 5.5), à la demande du coordinateur de Cursor |
| Chantier | VIT (tâche à part, suite du correctif `fix/vit-25-boucles-edt-11`, PR #669) |
| Dossier de travail | `..\travaux-planner\vit-paths-workflow` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Le 24 déc., main était rouge sur la vitrine depuis EDT-11 (#636), et personne ne l'a vu : le filtre `paths` de `vitrine.yml` ne lançait pas le job. Cette tâche fait tourner le job sur toute PR vers main.

## Plan

[`chore-vit-paths-workflow.md`](../conception/vitrine/chore-vit-paths-workflow.md) : plan `65ae02c5`, visé par le coordinateur de Cursor le 24 déc. à 20 h (`7bc5c732`), avec l'option A. Il n'y a pas de visa du chef (réponse 3), qui est informé.

## Fait

| Commit | Contenu |
|---|---|
| `65ae02c5`, `7bc5c732` | le plan, puis son visa |
| `fcc1eeae` | `.github/workflows/vitrine.yml` : la ligne `paths` est retirée sous `pull_request`, avec un commentaire d'une ligne qui dit pourquoi ; le `push` garde son filtre |
| `74d7e3c3` | le plan (§ 4 et § 5) décrit le commentaire d'une ligne au-dessus de `pull_request:`, à la demande du chef |

Écart au plan, résolu par `74d7e3c3` : le § 4 prévoyait de réécrire le commentaire de tête. Le coordinateur a demandé un commentaire d'une ligne au-dessus de `pull_request`, et le commentaire de tête (« Le job de publication est réservé aux push sur main ») reste juste. Le plan dit maintenant ce que fait le code.

## Vérifié

- **Relevé des lectures** : je l'ai fait en traçant les lectures de fichiers (`fs`, y compris les imports nommés ESM, avec `syncBuiltinESMExports`) et les imports (chargeur ESM), pendant les étapes du job sur le dossier `vit-25-boucles-edt-11` :
  - étapes : `audit.mjs vitrine`, `test:unit`, `build`, `*.rendu.cjs`, `verifier-poids-ep19.mjs` ;
  - résultat : 188 fichiers lus hors de `vitrine/`, soit backend 42, frontend 22, mobile 5, solver 2, shared 65, `docs/conception/vitrine` 8, `docs/plan` 3 (dont `suivi.md`), `docs/presentation/video` 39, `deploy/audit-exceptions.json` et `scripts/audit.mjs` ;
  - le traceur est resté dans le dossier de brouillon de la session et n'entre pas dans le dépôt.
- `on:` relu par PyYAML : `pull_request` vaut `{ branches: [main] }`, et `push` garde ses sept chemins. `actionlint` n'est pas sur le poste.
- La publication ne change pas. L'image n'est sauvegardée, puis transmise en artefact et publiée (job « Publier ») que si `github.event_name == 'push' && github.ref == 'refs/heads/main'`, et les secrets de Docker Hub ne servent qu'à publier (vérifié aussi par le coordinateur).
- `verifier-neutre.mjs` et `verifier-sensible.mjs` passent.

Reste à la CI : le job « Construire le site vitrine » doit tourner sur la PR de cette tâche. Après la fusion, il doit apparaître sur la première PR qui ne touche pas `vitrine/` (le coordinateur le relève).

## Pistes, sans rien toucher

- Les autres workflows (backend, frontend, mobile, solveur) ont peut-être le même angle mort : des tests qui lisent hors de leur filtre `paths`. Le même relevé par traçage le dirait.
- `vitrine/tests/fonctionnalites.test.js` lit `docs/plan/suivi.md` et deux fichiers de module. Un renommage de ces fichiers casserait la vitrine. C'est désormais visible sur la PR, mais le lien est à savoir.

## État laissé

- Branche poussée par le coordinateur, PR #670, à fusionner après #669. Une fusion d'origin/main (`d5caa374`) a été poussée depuis.
- `74d7e3c3` (plan) et le commit de cette fiche sont en local, non poussés.
- `docs/plan/suivi.md` n'est pas modifié.

## Commandes pour le coordinateur

```powershell
git -C "..\travaux-planner\vit-paths-workflow" push origin chore/vit-paths-workflow
```

La PR #670 existe déjà : le push la met à jour.

## Prompt de reprise

```text
Tu reprends la tâche « le job de la vitrine tourne sur toute PR » (VIT), sur la branche chore/vit-paths-workflow,
dans le dossier ..\travaux-planner\vit-paths-workflow. Lis d'abord AGENTS.md, le plan
docs/conception/vitrine/chore-vit-paths-workflow.md (visé par le coordinateur de Cursor, 7bc5c732) et cette fiche.
Fait : fcc1eeae (paths retiré sous pull_request, push inchangé), 74d7e3c3 (plan aligné sur le commentaire
d'une ligne). PR #670 ouverte, à fusionner après #669. Reste : push des deux derniers commits par le
coordinateur, CI verte, fusion par le chef, puis vérifier que le job tourne sur une PR qui ne touche pas vitrine/.
Règles : aucun code hors du plan visé ; suivi.md non modifié ; jamais de git push.
```
