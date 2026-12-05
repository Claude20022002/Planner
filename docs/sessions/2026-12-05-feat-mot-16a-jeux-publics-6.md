# Session du 2026-12-05 (soir, fin) · MOT-16a, retour XHSTT avec leçons d'ombre · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (étapes lancées sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; fusion du banc : `346dbf05` |

Sessions précédentes : `…-jeux-publics.md` (étapes 1 et 2), `…-2.md` (étape 3), `…-3.md` et `…-4.md` (plan court de l'étape 4), `…-5.md` (étape 4a).

## Objectif de la session

Reprendre MOT-16a. L'étape 5 attend toujours le verdict de MOT-14 : E6a est en recette, et E6b attend que le chef fige les critères. CX-30 est acceptée et dans le banc. Le chef a choisi (5 déc., vers 20 h 40) :

- faire tout de suite la preuve demandée par le coordinateur à 19 h 40 : le retour XHSTT d'une solution complète avec leçons d'ombre ;
- faire entrer CX-30 par une **fusion locale** du banc dans la branche, faite par l'agent.

## Plan

- Plan parent `mot-16-benchmark-public.md`, visé par le chef ; plan court de l'étape 3, `mot-16a-conversion-xhstt.md` (E3-4, E3-8, E3-11).
- La preuve était prévue « à l'étape 5 » par le coordinateur ; elle passe avant, sur la réponse du chef. Aucun code neuf dans le dépôt.

## Fait

- `346dbf05` : fusion locale de `origin/etude/mot-14-banc-solveur` (`349a8b5d`, CX-30), sans conflit. Les 8 commits ne touchent que `bench/adapters`, `bench/tasks` et des fiches de MOT-14.
- Essai hors du dépôt, sur le poste, 1 fil, graine 101 : `..\hors-depot\mot-16a\retour-ombres-2026-12-05\`. Il contient `essai.py`, les solutions, les archives XHSTT, les sorties HSEval, `essai.jsonl` et `LISEZMOI.md`.

## Résultat : retour prouvé sur ES-SS-08

| Instance | Moteur | Banc | Ombres | Relecture inverse | HSEval 2.15 |
|---|---|---|---|---|---|
| ES-SS-08 | noyau, 60 s | faisable, complète, C = 400 | 41/41, à l'heure de la principale | identique hors salles des leçons à distance | **0.02557** |
| ES-SS-08 | CP-SAT (CX-30), 300 s | faisable, complète, C = 5 200 | 41/41 | identique | **0.07529** |
| ES-SS-08, NL-KP-09 | CP-SAT, 60 s | aucune solution | — | — | — |

- Infaisabilité HSEval nulle : les salles des ombres, écrites dans les rôles à choisir, sont acceptées par le validateur officiel.
- Le noyau, relancé, redonne le même résultat (C = 400, 0.02557).
- **Salles des leçons à distance** : le noyau en donne une à 29 leçons, car `s07` est à 0 (E3-8). Le retour la retire (E3-4). Le vérificateur du banc compte pourtant ces salles dans `h01_room_clash`. La question est posée au coordinateur, avec ma proposition : garder `s07` à 0 et l'écrire sous le tableau.
- **Coût XHSTT** : C du banc et objectif de HSEval ne sont pas sur la même échelle. Je propose de publier le coût de HSEval tel quel ; le point va au plan de l'étape 5.

## Vérifié

- Après la fusion, `pytest bench/public bench/field bench/verifier bench/adapters/tests/test_cpsat_declarees.py`, avec `..\bench-venv\Scripts\python` et `--basetemp` dans le bloc-notes : **278 réussis**. Le test de propriétés (CX-02) est passé cette fois.
- `node scripts/verifier-neutre.mjs` : passe.
- Non lancé : la suite complète `pytest bench` ; aucune mesure sur le serveur ; rien envoyé à HSEval en ligne ni au site d'ITC 2019.

## Écarts avec le plan

- La preuve était prévue à l'étape 5 ; elle est faite avant, sur la décision du chef.
- Fusion du banc dans la branche : faite par l'agent, sur l'accord du chef (règle de la question 15).

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| — | `s07` à 0 dans les conversions : une salle donnée à une leçon à distance compte dans `h01_room_clash` | garder 0, l'écrire sous le tableau XHSTT | coordinateur |
| — | Coût officiel de XHSTT : coût de HSEval ou calcul à nous ? | HSEval tel quel ; au plan de l'étape 5 | coordinateur |
| E1-3 | brouillons aux responsables des jeux | — | chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **étapes 1 à 4 faites**. Le retour XHSTT avec ombres est prouvé sur ES-SS-08 (noyau et CP-SAT, infaisabilité HSEval nulle). CX-30 est fusionnée en local. L'étape 5 attend le verdict de MOT-14.
- Fichier du module MOT : non modifié. `suivi.md` : non modifié.
- Boîte : rapport au coordinateur dans `sortie\2026-12-05-2055-mot-16a-retour-ombres-prouve.md`. Le message de 19 h 40 reste à la racine, car sa partie EDT-02 n'est pas commencée.

## Reste à faire, dans l'ordre

1. Chef : pousser `feat/mot-16a-jeux-publics` (fusion et fiche) et, si ce n'est pas fait, `etude/mot-16-benchmark-public`.
2. Coordinateur : relire ; trancher `s07` et le coût XHSTT.
3. Étape 5, après le verdict de MOT-14 : protocole figé, liste des instances, `--estimate`, pilote sur 3 instances.
4. Page publique (étape 6).
5. EDT-02 : dans une nouvelle session.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push origin feat/mot-16a-jeux-publics
git -C "..\travaux-planner\mot-16-benchmark-public" push origin etude/mot-16-benchmark-public
```

Pas de PR vers `main` (question 15 : le banc n'y est pas).

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur, plan visé par le chef le
5 déc.), sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md),
les plans courts mot-16a-conversion-xhstt.md et mot-16a-couverture-itc2019.md,
cette fiche (docs/sessions/2026-12-05-feat-mot-16a-jeux-publics-6.md), puis ta boîte ..\boites\claude-2\.
Fait : étapes 1 à 4 ; CX-30 fusionnée en local (346dbf05) ; retour XHSTT d'une solution complète avec
leçons d'ombre prouvé sur ES-SS-08 (noyau 60 s : HSEval 0.02557 ; CP-SAT 300 s : 0.07529 ; infaisabilité 0),
essai hors dépôt ..\hors-depot\mot-16a\retour-ombres-2026-12-05\. Questions au coordinateur : s07 à 0
(salle d'une leçon à distance comptée dans h01_room_clash) et coût officiel de XHSTT (HSEval tel quel).
Reste : étape 5 après le verdict de MOT-14 (vérifier d'abord qu'il est rendu) ; page publique ensuite.
Les paires d'ITC 2007 restent scellées.
pytest : ..\bench-venv\Scripts\python, --basetemp dans le bloc-notes (%TEMP% refusé). Pas de code hors du plan
validé ; questions avant toute supposition. Aucune instance publique dans le dépôt ; aucune mesure sur le serveur ;
rien envoyé au site d'ITC 2019 sans accord du chef ; commits locaux, sans ligne de co-auteur Claude (décision du
chef du 3 déc.), jamais de push ; suivi.md non modifié ; fiche de session en fin de session.
```
