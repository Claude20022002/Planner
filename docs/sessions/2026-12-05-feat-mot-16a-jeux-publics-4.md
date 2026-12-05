# Session du 2026-12-05 (soir) · MOT-16a, étape 4 (validation inscrite) · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (étapes lancées sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; plan : `0c60a8b0` ; note XHSTT : `1a0ed0bf` |

Sessions précédentes : `…-jeux-publics.md` (étapes 1 et 2), `…-2.md` (étape 3, XHSTT), `…-3.md` (plan court de l'étape 4).

## Objectif de la session

Reprendre MOT-16a : étape 4a si le plan court était validé et les fichiers d'ITC 2019 déposés.

## Plan

- Plan parent `mot-16-benchmark-public.md` (`etude/mot-16-benchmark-public`), visé par le chef.
- Plan court `mot-16a-couverture-itc2019.md` : **validé par le coordinateur le 5 déc. à 19 h 45**, avec une correction sur E4-8.

## Fait

- Boîte : `2026-12-05-1945-etape-4-plan-valide.md` traité, rangé dans `traites\`. `2026-12-05-1940-etape-3-acceptee-puis-edt-02.md` reste à la racine : sa partie EDT-02 n'est pas commencée.
- `0c60a8b0`, plan seul :
  - ligne « Validé » remplie ;
  - E4-8 corrigée : avec des trajets non triangulaires et un `SameAttendees` obligatoire, l'instance est « non prise en charge », et le rapport en donne la raison ;
  - le § 4 ne range plus « approchée » parmi les traductions permises ;
  - § 6 et § 7 corrigés pour suivre E4-8 ;
  - E4-2 : le coût diffère de celui d'ITC, et seul le validateur officiel donne le coût ITC.
- `1a0ed0bf`, décision du coordinateur sur NL-KP-09 : la note du rapport XHSTT sur les rôles de salle facultatifs dit maintenant « plus stricte que l'original, coût jamais comparé à la meilleure solution connue ». Test mis à jour.
- Rapport au coordinateur : `boites\claude-2\sortie\2026-12-05-1937-mot-16a-etape-4-validation-inscrite.md`.

## Vérifié

- `pytest bench/public bench/field bench/verifier --basetemp <bloc-notes>` : 203 réussis, 1 ignoré. Le test ignoré, `test_properties.py`, demande `hypothesis`, absent de ce Python ; le coordinateur en compte 204 réussis.
- `node scripts/verifier-neutre.mjs` : passe.
- `..\instances-publiques\itc2019\` n'existe pas encore (vu à 19 h 37, heure du poste). L'étape 4a n'est donc pas commencée.

## Écarts avec le plan

- Aucun.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| E4-1 à E4-11 | couverture d'ITC 2019 | retenues ; E4-8 corrigée (coordinateur, 19 h 45) ; E4-6 non (chef) | closes |
| E1-3 | brouillons aux responsables des jeux | — | à faire par le chef |
| E3-3 (suite) | CP-SAT et les contraintes déclarées | tâche de Codex | avant l'étape 5 |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan visé ; étapes 1, 2 et 3 faites ; étape 4 : plan court validé** (`0c60a8b0`) ; le code de 4a attend le dépôt des 36 fichiers par le chef ; étape 5 en attente de la tâche CP-SAT de Codex et du verdict de MOT-14.
- Fichier du module MOT : non modifié.
- `suivi.md` : non modifié.
- EDT-02 (consigne du coordinateur de 19 h 40) : pas commencée. Elle s'ouvre dans une nouvelle session (AGENTS.md, point 13).

## Reste à faire, dans l'ordre

1. Chef : déposer les 36 fichiers dans `..\instances-publiques\itc2019\<nom>.xml` ; pousser la branche.
2. Étape 4a, dès le dépôt (elle passe devant EDT-02) :
   - `itc2019_lecture.py`, `itc2019.py` et tests ;
   - accès « compte » dans `telecharger.py` ;
   - empreintes dans un commit seul ;
   - rapport de couverture des 36, hors du dépôt ;
   - corrections du § 4.2.3, en commit seul sur `etude/mot-16-benchmark-public`.
3. Étape 4b, seulement si une instance est mesurable (E4-10) : ajout au plan, puis conversion et retour.
4. Étape 5 : après la tâche CP-SAT de Codex et le verdict de MOT-14. Le retour XHSTT d'une solution complète avec leçons d'ombre est à prouver à ce moment-là.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push origin feat/mot-16a-jeux-publics
```

Pas de PR vers `main` à cette étape (question 15 : le banc n'y est pas).

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur, plan visé par le chef le
5 déc.), sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md),
le plan court de l'étape 4 docs/conception/moteur-planification/mot-16a-couverture-itc2019.md (validé par le
coordinateur le 5 déc. à 19 h 45, E4-8 corrigée : trajets non triangulaires + SameAttendees obligatoire → non prise
en charge), celui d'XHSTT (mot-16a-conversion-xhstt.md, modèle de la table de règles), cette fiche
(docs/sessions/2026-12-05-feat-mot-16a-jeux-publics-4.md) et la précédente (-3), puis ta boîte ..\boites\claude-2\.
Vérifie d'abord que ..\instances-publiques\itc2019\ contient les 36 fichiers déposés par le chef ; sinon, arrête-toi
et dis-le.
Fait : étapes 1, 2 et 3 ; étape 4 : plan court validé (0c60a8b0) ; note NL-KP-09 au rapport XHSTT (1a0ed0bf).
Reste : étape 4a (itc2019_lecture.py, itc2019.py, accès « compte » de telecharger.py, empreintes en commit seul,
rapport de couverture des 36 hors dépôt, corrections du § 4.2.3 en commit seul sur etude/mot-16-benchmark-public) ;
4b seulement si une instance est mesurable (E4-10) ; étape 5 après la tâche CP-SAT de Codex (E3-3) et le verdict de
MOT-14. Les paires d'ITC 2007 restent scellées.
pytest : --basetemp dans le bloc-notes (%TEMP% refusé ; hypothesis absent : 1 test ignoré). Pas de code hors du plan
validé ; questions avant toute supposition. Aucune instance publique dans le dépôt ; aucune mesure sur le serveur ;
rien envoyé au site d'ITC 2019 sans accord du chef ; commits locaux, sans ligne de co-auteur Claude (décision du chef
du 3 déc.), jamais de push ; suivi.md non modifié ; fiche de session en fin de session.
```
