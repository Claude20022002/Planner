# Session du 2026-12-07 · EDT-01 · `feat/edt-01-changement-structurel`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), agent de Whissy, consigne du coordinateur (#422, 7 déc., 23 h 45) |
| Chantier | Bloc C, la planification |
| Dossier de travail | `..\travaux-planner\edt-01-changement-structurel` |
| Dernier commit | voir `git log` (code, puis cette fiche) |

## Objectif de la session

Coder EDT-01 d'après le plan visé par le chef le 5 déc. (`docs/conception/emploi-du-temps/edt-01-changement-structurel.md`, cinq propositions du § 4). Après une génération qui a écrit une séance pour un groupe, modifier la structure de ce groupe est refusé (409), avec la règle et quoi faire.

## Plan

Le plan visé. Branche mise à jour depuis `origin/main` (fusion `2054254b`, sans conflit) avant le code.

## Fait

- **`services/planning/structurePlanifiee.js`** (nouveau) :
  - `exigerNonPlanifiee`, le contrôle « séance générée liée ». Un groupe compte directement et par les enseignements qu'il suit, mutualisés compris ; une composante compte par ses enseignements et par `id_composante_origine` ;
  - `lignee`, pour trouver les sous-groupes et les parents d'un groupe ;
  - le verrou MySQL nommé par école (`<base>:planning`, sur le modèle de `premierAdmin.js`), et `ecrireStructure`, qui fait le contrôle et l'écriture dans une même transaction, sous ce verrou.
- **Groupes** :
  - le changement d'effectif, de niveau, d'année, d'année scolaire, de type, de parent ou de filière est refusé si le groupe ou l'un de ses sous-groupes a une séance générée ;
  - quand le groupe bouge dans l'arbre (type, parent, filière), on contrôle aussi l'ancien et le nouveau parent, avec leurs ascendants ;
  - la création d'un sous-groupe sous un parent planifié et la suppression sont refusées ; le nom seul reste libre.
- **Enseignements** :
  - le volume, la période et les groupes (origine et destination) sont figés, ainsi que la suppression, la fusion et le découpage. Le contrôle se fait avant toute écriture, dans la transaction de la fusion ou du découpage ;
  - le libellé reste libre ;
  - **un renvoi des mêmes groupes ne recrée plus les liens**, ce qui garde leurs composantes d'origine (plan, § 5).
- **Maquette** :
  - une composante liée garde ses paramètres de planification (tout sauf `mention`) et ne peut pas être supprimée ;
  - un module dont une composante est planifiée ne peut pas être supprimé (cascade).
- **Génération** : elle prend le verrou avant de créer la session et de lire la structure, et le rend après le déploiement ou l'échec.
- **Écrans** :
  - `utils/erreurReferentiel.js` traduit les deux codes en français et en anglais (`gestion.structureDejaPlanifiee`, `gestion.planningEnCours`) dans les actions des Groupes, des Enseignements et de la maquette ;
  - les autres refus gardent le texte du serveur, comme avant.
- **Module** : `EDT-emploi-du-temps.md`, avec le comportement livré et l'état de la fonction.

## Écarts avec le plan

1. **Codes en capitales** : `STRUCTURE_DEJA_PLANIFIEE` et `PLANNING_EN_COURS`, au lieu de `structure_deja_planifiee` et `planning_en_cours`. Le format commun des erreurs (A-5, `utils/erreurs.js`) veut des codes stables en capitales, comme tous les codes existants.
2. **Délai d'attente du verrou : 5 s.** Une écriture attend qu'une autre écriture se termine ; pendant un calcul, elle reçoit `PLANNING_EN_COURS` après ces 5 s. Le plan ne fixe pas de chiffre.
3. **Effectif d'un sous-groupe** : il reste modifiable tant que le sous-groupe lui-même n'a pas de séance générée, même si sa promotion en a. Une promotion planifiée refuse en revanche un nouveau sous-groupe, ou un groupe qu'on y rattache ou qu'on en retire. Ma lecture du § 5 : « les liens d'ascendance affectés » ne comptent que si le groupe bouge dans l'arbre.
4. **Les tests sont dans un fichier à part**, `tests/integration/structurePlanifiee.test.js`, et non dans `generation.test.js`, qui a déjà 297 lignes. Ils emploient le même faux solveur.
5. **La génération occupe une connexion du pool** pendant tout le calcul : c'est la connexion porteuse du verrou, prévue par le plan. Avec le pool par défaut (5), il en reste 4 pour l'école pendant ce temps.

## Vérifié

- `tests/integration/structurePlanifiee.test.js` : **9 sur 9**. Génération réelle avec le faux solveur, puis :
  - effectif refusé, et l'effectif est inchangé ;
  - groupe mutualisé refusé ;
  - nouveau sous-groupe, groupe rattaché et TD déplacé refusés ;
  - volume et groupes d'un enseignement refusés, mais libellé et renvoi des mêmes groupes acceptés ;
  - fusion et découpage refusés, sans écriture partielle ;
  - composante et suppression du module refusées, mention acceptée ;
  - nom et groupes sans séance générée libres ;
  - `PLANNING_EN_COURS` sous verrou, puis l'écriture passe une fois le verrou rendu.
- **Le test mord** : sans le branchement (contrôleurs, génération, service), 7 tests sur 9 échouent.
- Frontend : `npm run test:unit`, 273 sur 273 (dont 3 nouveaux) ; ESLint propre sur les fichiers touchés.
- Backend : ESLint propre sur les fichiers touchés. `npm test` : 64 suites, **829 sur 829**. `npm run test:integration` (MySQL 8.4.13 local) : 85 suites, **875 réussis, 2 ignorés** sur 877. Les ignorés sont `margeSolveurReel.test.js`, qui ne tourne qu'avec `SOLVER_REEL=1`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Codes en capitales (écart 1) | Les garder en capitales, comme le format commun | pour le coordinateur |
| 2 | Délai de 5 s (écart 2) | Le garder | pour le coordinateur |
| 3 | Effectif d'un sous-groupe sous une promotion planifiée (écart 3) | Libre tant que le sous-groupe n'a pas de séance générée | pour le coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-01 → codée, PR à relire.
- Bloc C : EDT-01 prête à relire.

## Reste à faire, dans l'ordre

1. Relecture de la PR et réponses aux questions 1 à 3.
2. Pas de migration.

## Commandes

```powershell
git -C "..\travaux-planner\edt-01-changement-structurel" push
gh pr create --base main --head feat/edt-01-changement-structurel --title "EDT-01 : refuser un changement structurel après la génération" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-01 (refus d'un changement structurel) du bloc C, sur la branche
feat/edt-01-changement-structurel, dans le dossier ..\travaux-planner\edt-01-changement-structurel.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/emploi-du-temps/edt-01-changement-structurel.md et cette fiche.
Fait : contrôle, verrou, branchement des groupes, enseignements, maquette et génération ;
traductions FR/EN ; 9 tests d'intégration qui mordent.
Reste : relecture, réponses aux questions 1 à 3 de la fiche.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour, suivi.md non modifié.
```
