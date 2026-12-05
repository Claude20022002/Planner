# Session du 2026-12-05 · étude 17 · `etude/vit-28-pages-solveurs`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | hors chantier. VIT-28 n'est pas ouverte. |
| Dossier de travail | `..\travaux-planner\etude-vit-28` |
| Dernier commit | le commit de cette fiche |

## Objectif de la session

Ouvrir les pages publiques des solveurs et remplir les cases encore marquées « non lu » dans `docs/etude-marche/17-pages-solveurs.md`.

## Plan

Consigne du coordinateur du 5 décembre 2026 à 16 h 45. Même demande que le message de 16 h 35, déjà traitée sur cette branche.

## Fait

Les outils de lecture des pages et la commande curl ont été refusés. Aucune page publique n'a été ouverte. Aucun prix, aucun chiffre et aucune fonction n'ont été ajoutés.

Relecture des documents déjà cités. MOT-15 dans le dossier. Études 01 et 16. MOT-16 sur `origin/etude/mot-16-benchmark-public`, paragraphe 4.3. Ce paragraphe dit que Hexaly ne publie ni le nombre de graines, ni la médiane, ni le temps du premier planning faisable, et qu'une page compare 10 minutes chez lui à 6 heures sur une autre machine. L'étude 17 le reprend déjà. Seule la ligne de méthode a changé. Elle note les deux essais, à 16 h 35 et à 16 h 51.

## Vérifié

Aucun test. Le fichier d'étude reste sous 300 lignes. `suivi.md` et `decisions.md` n'ont pas été touchés. Aucun push.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Seconde lecture des pages encore « non lu », dans le même fichier, avant le plan VIT-28 ? | oui | en attente du chef |
| 2 | aSc et QB365 suffisent-ils comme deux solveurs scolaires en plus ? | Oui. FET et Untis attendent une lecture de leurs pages. | en attente du chef |
| 3 | La page publique nomme-t-elle Timefold 1.35 et OR-Tools CP-SAT 9.15 ? | oui, une phrase. Le produit s'appelle Planner Solveur. | en attente du chef |
| 4 | Un montant figure-t-il avant VEN-02 ? | non | en attente du chef |

## État laissé

- État de la fonction, pour `suivi.md` : VIT-28 reste fermée. L'étude 17 est en local sur `etude/vit-28-pages-solveurs`. Les cases « non lu » le restent.
- Chantier : aucun chantier ouvert pour ce travail.

## Reste à faire, dans l'ordre

1. Le chef répond aux quatre questions.
2. Une session qui peut ouvrir le web remplit seulement les cases « non lu ».
3. Le plan de conception de VIT-28 attend cette lecture et l'ouverture du chantier par le chef.

## Commandes pour le chef de projet

La base proposée est `doc/etude-planificateurs`, branche dont celle-ci est partie. Le chef tranche. La branche locale est en avance de ses commits d'étude et en retard de deux commits de coordination sur `origin/doc/etude-planificateurs`.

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
Fait : l'étude est écrite sans ouvrir le web. Deux essais, 16 h 35 et 16 h 51, ont été refusés.
Les cases « non lu » restent vides. Commits aa06b673, dc2f8283, puis le commit de cette fiche.
Reste : remplir seulement les cases « non lu » quand une session peut ouvrir les pages.
Questions en attente : 1 à 4 de cette fiche.
Règles : pas de code ; pas de plan VIT-28 ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
