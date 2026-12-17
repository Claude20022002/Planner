# Session du 2026-12-12 · coordination (équipe mobile) · `doc/coordination-2026-12-12-equipe-mobile`

| | |
|---|---|
| Fait par | le coordinateur |
| Chantier | coordination (mobile d'abord, MOB-13) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-12-equipe-mobile` |
| Dernier commit | voir `git log -1` sur la branche |

## Objectif de la session

Mettre Alexis, Whissy, Codex et l'agent de Cursor sur les fonctions de l'application, en parallèle ; répondre au chef sur la CI et la protection de `main`.

## Fait

- **Missions** : [Alexis](../plan/missions/mob-02-mob-08-enseignant.md), [Whissy](../plan/missions/mob-whissy-fonctions.md), [Cursor](../plan/missions/cursor-recette-et-accessibilite.md). Codex relancé, plan du délai de lecture relu et visé.
- **Codex** : son bac à sable n'écrit plus dans Git. Fusion de la version C dans son lot 10 (`fc408309`) et commit de son plan (`f2fea662`) faits par le coordinateur ; branche `fix/bib-07a-document-refuse` créée.
- `mobile/__tests__/barre-onglets.test.js` revenu à la version commitée, sur accord du chef.
- **Avant le retour en public** : recherche de clés, jetons et adresses dans ce qui est poussé depuis le 20 novembre. Aucune clé ni jeton. Une adresse professionnelle réelle dans une fiche de #504, à retirer.

## Vérifié

- Documentation de GitHub : CI gratuite sur un dépôt public avec les machines standard, jeux de règles disponibles sans payer.
- `mobile/app.json` de la version C n'a toujours pas d'image de lancement (cause donnée par le constat du 9 déc.).
- **Non vérifié** : la construction Android elle-même ; les tests des branches d'Alexis sur la version C.

## État laissé

- MOB-02 → plan visé, à coder. MOB-08 (téléphone) → accepté sous preuve. MOB-03 → construction à corriger. BIB-07a, délai → plan visé, à coder.

## Reste à faire, dans l'ordre

1. Relire et commiter le travail de Codex (G6-9, roue, document refusé) ; lui donner le délai de lecture.
2. Relire les lots 3 à 9 de la version C, puis donner à Alexis le signal pour les fichiers partagés.
3. Protection de `main` et `CODEOWNERS` après le retour en public, si le chef le confirme.
4. #437, #391, #504 et #505 à relire après correction.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, docs/plan/suivi.md (l'état en tête) et docs/sessions/2026-12-12-doc-coordination-2026-12-12-equipe-mobile.md, puis applique le skill coordination. Commence par le rapport de Codex, puis relis les lots de la version C (dossier mob-ab-c).
```
