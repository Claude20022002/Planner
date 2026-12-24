# Session du 23 décembre 2026 · EDT-09 E3b · `feat/edt-09-e3b-ecrans`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EDT, bloc C |
| Dossier de travail | `..\travaux-planner\edt-09-e3b` |
| Dernier commit | `99d47fb9` |

## Objectif de la session

Livrer E3b, les écrans du glisser, du lot et d’« Appliquer ». Premier rendez-vous : `lotStudio.js` et ses tests, avant les écrans (R-E3b-1).

## Plan

[docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md](../conception/emploi-du-temps/edt-09-e3-plan-travail.md), visé par le chef le 23 décembre 2026 à 23 h 30, contrat du § 4 bis. Plans d’EDT-09 et avenant nOS visés le 21 décembre.

## Fait

- `0eb9b1cd` : `frontend/src/components/studio-planification/lotStudio.js`
- `31688ba4` : `frontend/src/components/studio-planification/lotStudio.test.js`

`docs/plan/suivi.md` non modifié. Rien dans `backend/` ni `shared/`. Pas de push. Les écrans ne sont pas commencés : le coordinateur vérifie d’abord que le lot colle au contrat.

## Vérifié

- Tests unitaires de `lotStudio.js` : 14 réussis, 0 échec
- Tests unitaires du dossier `studio-planification` : 66 réussis, 0 échec
- ESLint sur `lotStudio.js` et `lotStudio.test.js` : 0 erreur, 0 avertissement
- `verifier-neutre.mjs` : aucun nom d’école en dur
- `verifier-sensible.mjs` : aucun secret ni donnée réelle

## Questions

| N° | Question | Proposition appliquée | État |
|---|---|---|---|
| 1 | Une carte se bâtit-elle toujours sur la séance du jeu d’origine ? | oui : `avant` et `maj` viennent du jeu lu, pas de la séance déjà déplacée | en attente du coordinateur (R-E3b-1) |
| 2 | Ramener la séance à sa place d’origine retire-t-il la carte ? | oui | en attente |
| 3 | La clé `sessionStorage` contient-elle aussi la semaine ? | oui : `planner.studio.lot.<école>.<compte>.<vue>.<id>.<semaine>` ; l’école est le nom d’hôte, passé par l’appelant | en attente |
| 4 | L’historique Annuler / Refaire survit-il au rechargement ? | non : seules les cartes sont sérialisées | en attente |
| 5 | Une carte marquée (`maj` différent ou séance absente) reste-t-elle dans le lot ? | oui | en attente |

## Écarts avec le plan

`lotStudio.js` fait 174 lignes, au-dessus du repère de 150 des utilitaires d’équipe, sous le plafond de 300. `retirerCarte` est dans le module dès ce pas, pour le volet Lot.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 E3b → lot local livré, écrans en attente de R-E3b-1
- Branche `feat/edt-09-e3b-ecrans`, tête `99d47fb9`, partie de `488e410d`

## Reste à faire, dans l’ordre

1. Vérification du coordinateur : `lotStudio.js` colle au contrat du § 4 bis.
2. Glisser, bandeau, barre de suivi, volet Lot, indicateurs, « Appliquer », textes, parcours.

## Commandes pour le chef de projet

Pas encore de push : le coordinateur poussera après la relecture de E3b entière.

## Prompt de reprise

```text
Tu reprends EDT-09 E3b (écrans du glisser, du lot et d’« Appliquer »), branche
feat/edt-09-e3b-ecrans, dossier ..\travaux-planner\edt-09-e3b.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-09-e3-plan-travail.md (§ 4 et § 4 bis),
la mission et cette fiche.
Fait : lotStudio.js 0eb9b1cd ; tests 31688ba4 (14/14).
Reste : attendre la vérification R-E3b-1, puis les écrans (pas E3b 2 à 6).
Ne commence pas les écrans avant l’accord du coordinateur.
Ne touche pas suivi.md, backend/ ni shared/. Jamais de git push.
```
