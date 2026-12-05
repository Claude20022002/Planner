# Session du 2026-12-05 · étude 17 · `etude/vit-28-pages-solveurs`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | hors chantier. VIT-28 n'est pas ouverte. |
| Dossier de travail | `..\travaux-planner\etude-vit-28` |
| Dernier commit | `aa06b673` pour l'étude. Le commit de cette fiche suit. |

## Objectif de la session

Écrire `docs/etude-marche/17-pages-solveurs.md` pour préparer la rubrique « Solveur », sans plan de conception et sans code.

## Plan

Consigne du coordinateur du 5 décembre 2026, 16 h 35. Les pages publiques n'ont pas pu être ouvertes. L'étude reprend les études 01 et 16, MOT-15, et MOT-16 sur `origin/etude/mot-16-benchmark-public`.

## Fait

- `aa06b673` : étude 17, 159 lignes. Sept produits. Neuf sections du § 6 de MOT-15. Points P-100 à P-104. Quatre questions.

## Vérifié

Aucun test. Le fichier fait 159 lignes, sous la limite de 300. `suivi.md` et `decisions.md` n'ont pas été touchés. Aucun push.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Seconde lecture des pages encore « non lu », dans le même fichier, avant le plan VIT-28 ? | oui | en attente du chef |
| 2 | aSc et QB365 suffisent-ils comme deux solveurs scolaires en plus ? | oui. FET et Untis après lecture de leurs pages. | en attente du chef |
| 3 | La page publique nomme-t-elle Timefold 1.35 et OR-Tools CP-SAT 9.15 ? | oui, une phrase. Le produit s'appelle Planner Solveur. | en attente du chef |
| 4 | Un montant figure-t-il avant VEN-02 ? | non | en attente du chef |

## État laissé

- État de la fonction, pour `suivi.md` : VIT-28 reste fermée. L'étude 17 est écrite, en local, sur `etude/vit-28-pages-solveurs`.
- Chantier : aucun chantier ouvert pour ce travail.

## Reste à faire, dans l'ordre

1. Le chef répond aux quatre questions.
2. Si la question 1 est oui, une session ouvre les pages encore marquées « non lu » et ne remplit que ces cases.
3. Le plan de conception de VIT-28 attend cette lecture et l'ouverture du chantier par le chef.

## Commandes pour le chef de projet

La base proposée est `doc/etude-planificateurs`, branche dont celle-ci est partie. Le chef tranche.

```powershell
git -C "..\travaux-planner\etude-vit-28" push -u origin etude/vit-28-pages-solveurs
gh pr create --base doc/etude-planificateurs --head etude/vit-28-pages-solveurs --title "Étude 17 : pages produit des solveurs" --fill
```

## Prompt de reprise

```text
Tu reprends l'étude 17 (etude-vit-28) hors chantier, sur la branche etude/vit-28-pages-solveurs,
dans le dossier ..\travaux-planner\etude-vit-28.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/etude-marche/17-pages-solveurs.md et cette fiche.
Fait : l'étude est écrite sans ouvrir le web, commit aa06b673.
Reste : remplir seulement les cases « non lu » si le chef accepte la question 1.
Questions en attente : 1 à 4 de cette fiche.
Règles : pas de code ; pas de plan VIT-28 ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
