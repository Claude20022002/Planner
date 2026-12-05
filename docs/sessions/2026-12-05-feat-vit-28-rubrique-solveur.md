# Session du 2026-12-05 · VIT-28 · `feat/vit-28-rubrique-solveur`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VIT, ouvert par le chef le 5 décembre 2026 à 17 h 45 |
| Dossier de travail | `..\travaux-planner\vit-28-rubrique` |
| Dernier commit | le commit de cette fiche |

## Objectif de la session

Écrire le plan de conception de la rubrique Solveur. Aucun code.

## Plan

[vit-28-rubrique-solveur.md](../conception/vitrine/vit-28-rubrique-solveur.md), en attente du chef. Mission du coordinateur du 5 décembre 2026 à 17 h 34.

## Fait

- `ece48edc`. Plan de la rubrique, 206 lignes. Pages, neuf sections, politiques, poids estimé, tests, quatre étapes. Les questions 1 à 4 de l'étude 17 sont recopiées.

## Vérifié

- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur. 7 exceptions déjà justifiées.
- `git diff --cached --check` : rien à signaler.
- Le plan fait 206 lignes, sous le plafond de 300.
- Aucun test du site. La mission interdit le code.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Les prix indexés des concurrents doivent-ils figurer sur la page publique ? | Les garder dans l'étude. La grille publique décrit l'offre Planner. | chef |
| 2 | Faut-il garder FET et Untis dans le périmètre de la future page ? | Les garder comme références de conception. Réserver les comparaisons chiffrées aux moteurs prévus par MOT-16. | chef |
| 3 | La page publique nomme-t-elle Timefold 1.35 et OR-Tools CP-SAT 9.15 comme adversaires ? | Oui, à la publication des résultats MOT-16, avec les versions mesurées. | chef |
| 4 | Un montant Planner figure-t-il sur la page avant VEN-02 ? | Présenter les conditions de l'essai et les offres prévues. Publier les montants après VEN-02. | chef |
| 5 | L'adresse anglaise garde-t-elle le segment `solveur` ? | Oui. `/en/solveur/`. | chef |
| 6 | Tant que MOT-15 ne crée pas de clé d'essai, quel bouton l'en-tête montre-t-il ? | Aucun. | chef |
| 7 | Comment s'affiche une section dont la preuve n'existe pas ? | Elle est absente du HTML. Pas le mot "Bientôt". | chef |
| 8 | Une première mise en ligne peut-elle précéder le benchmark ? | Oui. Sections 1, 2, 7 et 9, et la section 6 si la question 4 est acceptée. | chef |
| 9 | Où le menu place-t-il Solveur ? | Ressources, après Comparer. | chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-28, plan écrit, en attente du chef, branche `feat/vit-28-rubrique-solveur`.
- `docs/plan/suivi.md`, `docs/plan/decisions.md` et le fichier du module ne sont pas modifiés.
- Chantier VIT : le code attend la validation et une base qui contient les composants de #368 et le décompte du candidat le plus lourd.

## Reste à faire, dans l'ordre

1. Le chef valide le plan et répond aux neuf questions.
2. Le coordinateur désigne la base de code.
3. L'étape 2 du plan, seulement après ce visa. Rubrique française et anglaise, sans benchmark, sans API, sans politique.

## Commandes pour le chef de projet

La branche part de `origin/etude/vit-28-pages-solveurs`.

```powershell
git -C "..\travaux-planner\vit-28-rubrique" push -u origin feat/vit-28-rubrique-solveur
gh pr create --base main --head feat/vit-28-rubrique-solveur --title "VIT-28 : plan de la rubrique Solveur" --fill
```

## Prompt de reprise

```text
Tu reprends VIT-28 (rubrique Solveur) du chantier VIT, sur la branche feat/vit-28-rubrique-solveur,
dans le dossier ..\travaux-planner\vit-28-rubrique.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-28-rubrique-solveur.md
et cette fiche (docs/sessions/2026-12-05-feat-vit-28-rubrique-solveur.md).
Fait : plan seul, commit ece48edc, 206 lignes, en attente du chef.
Reste : validation, réponses aux neuf questions, puis l'étape 2 si le chef confirme
la sortie sans benchmark. La base de code doit contenir les composants de #368
et le décompte du candidat srcset le plus lourd. Le coordinateur désigne cette base.
Questions en attente : les neuf questions du plan, pour le chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
