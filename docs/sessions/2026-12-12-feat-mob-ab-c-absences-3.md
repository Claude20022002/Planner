# Session du 2026-12-12 · MOB-15, lot 10 · `feat/mob-ab-c-absences`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, version C côté étudiant |
| Dossier de travail | `..\travaux-planner\mob-ab-c-absences` |
| Dernier commit de code | `2d241cc6` |

## Objectif

Vérifier la publication du correctif de recette et suivre la reprise du lot 10 à l'étape 4 de MOB-12.

## Plan

[Audit MOB-15](../conception/application/mob-15-audit-ecrans.md), § 10 et § 13, et missions `mob-15-lot-10-absences` et `mob-12-finir-version-c` sur `doc/coordination-2026-12-12`.

## Vérifié

- La liste des commits de la [PR #500](https://github.com/Claude20022002/Planner/pull/500) contient `2d241cc6`. Sa tête `75455c00` inclut la [fiche de recette Android](2026-12-12-feat-mob-ab-c-absences-2.md). La PR est ouverte et annoncée fusionnable vers `feat/mob-ab-c` à `77801fe9`.
- Le lot 10 n'est pas intégré à la [version C](https://github.com/Claude20022002/Planner/pull/457). La branche locale est à `b65ee9f0`, avec le lot 2 en cours dans son dossier de travail.
- La [PR #499](https://github.com/Claude20022002/Planner/pull/499) de D-1 et D-2 est ouverte. Le contrôle mobile passe et les contrôles serveur et parcours étaient en cours. La [PR #501](https://github.com/Claude20022002/Planner/pull/501) des textes est ouverte.
- Les 95 suites et 656 tests mobiles repassent sur `75455c00`. Contrôle de neutralité et `git diff --check` conformes. La recette Android au PDF fictif est consignée dans la fiche précédente. L'essai photo sur build natif reste prévu au pilote d'après la décision du 11 décembre.

## État laissé

MOB-15, lot 10, première livraison publiée et en attente d'intégration. L'étape 4 est confiée à la session MOB-12 après l'arrivée des correctifs VSC-03a et le signal du coordinateur. La boîte Codex ne contient pas de visa pour la reprise de G6-9.

## Questions au coordinateur

1. Confirmer le périmètre de la progression et d'« Arrêter » après la fusion de #499. Proposition déjà déposée. Afficher la progression après 1 s et « Arrêter » après 10 s, conserver le fichier et la sélection, et vérifier l'arrêt de la requête. Confirmer le droit de modifier `mobile/src/justificatifs/api.js` et les textes nécessaires, en tenant compte de #501.

## Reste à faire, dans l'ordre

1. Confirmer la fusion de #499 et relever le visa dans la boîte Codex avant de poursuivre G6-9 selon le périmètre donné.
2. Suivre la fusion des correctifs VSC-03a dans C, puis vérifier l'intégration de #500 à l'étape 4 de MOB-12, avant le lot 12.

## Commandes pour le chef de projet

```powershell
gh pr checks 499
gh pr view 501
gh pr view 500
git -C "..\travaux-planner\mob-ab-c-absences" push origin feat/mob-ab-c-absences
```

La commande de publication concerne cette fiche. La PR #500 contient déjà les commits de la première livraison.

## Prompt de reprise

```text
Reprends MOB-15, lot 10, sur feat/mob-ab-c-absences. Lis la boîte Codex et les fiches de session 2026-12-12-feat-mob-ab-c-absences-2.md et -3.md. La PR #500 contient 2d241cc6, et les 656 tests mobiles passent. Vérifie l'intégration à l'étape 4 de MOB-12 après les correctifs VSC-03a et le signal du coordinateur. Après fusion de #499 et visa sur le périmètre, reprends la progression et « Arrêter » (G6-9).
```
