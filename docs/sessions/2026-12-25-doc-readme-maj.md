# Session du 2026-12-25 · README · `doc/readme-maj`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) |
| Chantier | QUA (documentation, hors chantier, demande du chef) |
| Dossier de travail | `..\travaux-planner\doc-readme-maj` |
| Dernier commit | `a01ccb0e` (README) |

## Objectif de la session

Mettre à jour le `README.md` de `main`, resté à l'état de fin novembre, d'après le projet au 25 déc. (`origin/main` à `9af441bb`).

## Plan

Documentation seule, sans code : relire le plan, le suivi, la feuille de route, le cahier des charges (QUA-18) et les fusions depuis le 30 nov., puis corriger chaque section qui ne dit plus vrai. Un chiffre n'est écrit qu'avec sa source et sa date.

## Fait

- `a01ccb0e` : README mis à jour :
  - le projet en bref : ordre du 21 nov., pilote par blocs du 7 déc., 234 fonctions (53 faites, 24 en cours, relevé du 24 déc.) ;
  - ce que fait Planner : studio, refus expliqués, douze rôles, évaluations du supérieur, projets de filière, documents, mobile de l'enseignant ; le noyau en second moteur ;
  - frais et caisse : le README les donnait comme faits, ils sont **remis dans « ce qui manque »**. Le plan FIN-01 est validé, mais le code attend VEN-02 ;
  - 31 modules groupés, au lieu de 15 ;
  - architecture, arborescence, tests (fichiers comptés), CI, Expo 58 ;
  - les sections « Travailler » et « Agents IA » suivent AGENTS.md.

## Vérifié

- `node scripts/verifier-neutre.mjs` : vert. Le contrôle de secrets du commit est vert.
- Liens relatifs du README : tous présents dans l'arbre.
- Le job `demarrage-readme` ne lit pas le README : les commandes d'installation sont inchangées.
- Les nombres de tests datés viennent du cahier des charges (19 déc. et 14 déc.). Les suites n'ont pas été relancées : seuls les fichiers ont été comptés, le 25 déc.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | L'en-tête du README nomme encore l'école d'origine (la mention de « Pour qui » est retirée). Faut-il l'anonymiser comme le cahier des charges ? | Proposition : garder l'en-tête tel quel ; le chef tranche | ouverte |

## État laissé

- État pour `suivi.md` (le coordinateur le reporte) : README à jour au 25 déc., branche prête, non poussée.

## Reste à faire, dans l'ordre

1. Relecture du chef, push, PR, fusion à une fenêtre de fusion.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\doc-readme-maj" push -u origin doc/readme-maj
gh pr create --base main --head doc/readme-maj --title "README : mise à jour au 25 décembre" --fill
```

## Prompt de reprise

```text
Tu reprends la mise à jour du README (documentation, hors chantier), sur la branche doc/readme-maj,
dans le dossier ..\travaux-planner\doc-readme-maj.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md et cette fiche
(docs/sessions/2026-12-25-doc-readme-maj.md).
Fait : README mis à jour au 25 déc. (a01ccb0e).
Reste : corrections demandées par le chef à la relecture, puis PR.
Questions en attente : 1 (nom de l'école d'origine dans le README).
Règles : questions avant toute supposition ; fiche de session à jour en fin de session,
suivi.md non modifié ; jamais de git push.
```
