# Session du 2026-12-05 (soir) · MOT-16a, étape 3 · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (étapes lancées sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; code : `e6edc625` (3a), `1c9348a9` (3b), `60280556` (3c) |

Session précédente : `2026-12-05-feat-mot-16a-jeux-publics.md` (étapes 1 et 2, début de l'étape 3).

## Objectif de la session

Finir l'étape 3 du plan MOT-16 (XHSTT) : table de règles commune et verdict (3a), conversion des instances mesurables (3b), retour au format XHSTT et essai avec HSEval (3c), d'après le plan court validé.

## Plan

- Plan court `docs/conception/moteur-planification/mot-16a-conversion-xhstt.md`, **validé par le coordinateur** le 5 déc. à 17 h 35 (E3-2 à E3-9), complété par E3-10 et E3-11 (oui du chef, 18 h 30 ; confirmés par le coordinateur, 18 h 40).
- Plan parent `mot-16-benchmark-public.md` (`etude/mot-16-benchmark-public`), visé par le chef ; § 4.2.2 corrigé (E3-9).

## Fait

- `44d3a6c4` : ligne « Validé » du plan court, seule.
- `aa3f83ef` : plan court, E3-10 et E3-11 ; § 5, `xhstt_lecture.py` en plus.
- `e6edc625` : **3a**.
  - `bench/public/xhstt_lecture.py` (147 lignes) : lecture (appartenances développées, ressources données par groupe) et découpe générique (E3-5).
  - `bench/public/xhstt.py` (197 lignes) : une décision par contrainte (statut, raison, clé de traduction), lue par le rapport et par la conversion. Découpe impossible → non prise en charge (E3-2) ; doubles approchées (E3-9) ; pause dite par `suivantId` (E3-6) ; `LimitBusyTimes` obligatoire hors jour → ignorée (E3-10).
  - `couverture.py` : notes ; tests sur une instance fictive paramétrable (`tests/xhstt_fictif.py`).
- `609236c1` : plan court, § 1 (critère « aucune erreur d'entrée ») et § 4 (pauses d'après les leçons visées ; enseignant fictif par événement), demandés par le coordinateur.
- `1c9348a9` : **3b**.
  - `bench/public/xhstt_conversion.py` (184 lignes) : vœux, `suivantId`, jetons de salle et de domaine, `d_plage`, `d_plafond`, `d_ensemble`, `s04` ; distanciel (E3-4) ; leçons d'ombre (E3-11) ; poids (E3-8).
  - Option `--convertir` (dossier hors du dépôt seulement).
- `60280556` : **3c**.
  - `bench/public/xhstt_retour.py` (106 lignes) : solution.v1 → `SolutionGroup`, archive pour `hseval -tlc`, relecture inverse.
  - Note « rôles de salle sans `AssignResource` obligatoire : plus strict ».
  - 4 tests d'aller-retour (le message du commit en annonce 5 par erreur).
- Sur `etude/mot-16-benchmark-public` : `d7da4f0c`, § 4.2.2 corrigé (E3-9), dans un commit seul.
- Hors du dépôt :
  - rapport `hors-depot\mot-16a\couverture-xhstt-2014-2026-12-05-3c.json` ;
  - les 13 instances converties dans `conversion-xhstt-2026-12-05\` ;
  - l'essai HSEval dans `essai-hseval-2026-12-05\`.
- Rapports et questions au coordinateur : `boites\claude-2\sortie\` (18 h 15 : E3-10 et E3-11 ; 19 h 15 : rapport de l'étape 3).

**Résultat : XHSTT-2014 compte 13 instances mesurables et 12 non prises en charge.** Les 13 sont converties et lues par `bench.verifier` sans erreur d'entrée.

Essai 3c (poste, hors serveur ; noyau 60 s, 1 fil, graine de développement 101) :

| Instance | Banc | HSEval |
|---|---|---|
| GR-H1-97 | faisable, C = 0 | **0.00000** |
| BR-SA-00 | 23 leçons non placées | 24.00126 |
| UK-SP-06 | 1 089 non placées | 2178.00814 |
| NL-KP-09 | 946 non placées | 1962.99999 |

Toute l'infaisabilité HSEval s'explique exactement par les leçons non placées (`AssignTime`) et leurs rôles de salle vides (`AssignResource`). Pour NL-KP-09, il faut retirer 50 rôles qu'aucune `AssignResource` obligatoire ne vise. À 60 s, le noyau place mal les instances à contraintes déclarées dures : c'est un repère, pas une mesure.

## Vérifié

- `pytest bench/public bench/field bench/verifier` : **203 réussis**, 1 sauté. `bench/public` seul : 52, dont 23 sur XHSTT (lancé avec `--basetemp` dans le bloc-notes : le dossier temporaire sous `%TEMP%` est refusé).
- `node scripts/verifier-neutre.mjs` : passe.
- Fichiers de `bench/public/` sous 200 lignes, avec un commentaire de rôle en tête.
- Aucune instance publique dans le dépôt : le test qui y veille passe ; conversions et rapports sont hors du dépôt.
- Non lancé :
  - la suite complète `pytest bench` ;
  - une solution complète avec leçons d'ombre passée par HSEval (NL-KP-09 n'était pas complète à 60 s).

## Écarts avec le plan

- Un fichier en plus, `xhstt_lecture.py`, pour rester sous 200 lignes (plan court § 5, `aa3f83ef`).
- Critère du § 1 : « pas de code 2 » au lieu de « code 0 sur une solution vide » (le vérificateur rend 1 sur une solution vide) ; accord du coordinateur, § 1 corrigé.
- Enseignant fictif par événement, pas par contrainte : un seul fictif pour toute la contrainte aurait créé de faux conflits entre classes. Indisponibilité d'une salle fixée : enseignant fictif (règle native) quand aucune salle n'est à choisir. Les deux sont dans le § 4.
- Règle des pauses reconnue d'après les leçons visées (FI-MP-06 n'a pas d'attribut `Duration`) ; accord du coordinateur.
- Verdict 15 → 13 (E3-10) et leçons d'ombre (E3-11), décidés par le chef.
- Rôles de salle sans `AssignResource` obligatoire : salle exigée quand même (h07), plus strict ; notés au rapport (NL-KP-09 : 31), sans traduction nouvelle.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| E3-2 à E3-9 | conversion XHSTT | propositions retenues (coordinateur, 17 h 35) | close |
| E3-10 | `LimitBusyTimes` obligatoire hors jour → non prise en charge | oui (chef, 18 h 30 ; coordinateur, 18 h 40) | close |
| E3-11 | leçons d'ombre pour un événement à plusieurs salles | oui (chef, 18 h 30 ; coordinateur, 18 h 40) | close |
| E1-1 | exécuter KHE et `validator.cc` sur le poste | oui (chef) | close |
| E1-3 | brouillons aux responsables des jeux | le chef les envoie | à faire par le chef |
| E2-1 | règles UD2 exactes dans le noyau | — | ouverte, chef |
| 3 (plan) | compte d'ITC 2019 | — | ouverte, chef ; bloque l'étape 4 |
| E3-3 (suite) | CP-SAT et les contraintes déclarées | tâche confiée à Codex par le coordinateur | avant l'étape 5 |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan visé ; étapes 1, 2 et 3 faites** (XHSTT : 13 mesurables, converties, retour essayé avec HSEval) ; étape 4 (ITC 2019) en attente du compte ; étape 5 en attente de la tâche CP-SAT de Codex et du verdict de MOT-14.
- Fichier du module MOT : non modifié (MOT-16 n'y est pas encore ; la ligne viendra avec la fusion du banc).
- Chantier : aucun ouvert pour MOT-16.

## Reste à faire, dans l'ordre

1. Coordinateur : relire `aa3f83ef` à `60280556` et `d7da4f0c` ; pousser les deux branches.
2. Chef : compte d'ITC 2019 (question 3) ; E2-1 ; envoi des brouillons (E1-3).
3. Étape 4 : lecteur et rapport de couverture des 36 instances d'ITC 2019, après le compte.
4. Étape 5 (mesures, sur le serveur, protocole figé) : après la tâche CP-SAT de Codex et le verdict de MOT-14.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push -u origin feat/mot-16a-jeux-publics
git -C "..\travaux-planner\mot-16-benchmark-public" push origin etude/mot-16-benchmark-public
```

Pas de PR vers `main` à cette étape : le banc n'y est pas encore (question 15). La branche attend la relecture du coordinateur.

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur, plan visé par le chef le
5 déc.), sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md),
le plan court docs/conception/moteur-planification/mot-16a-conversion-xhstt.md (validé, E3-2 à E3-11),
cette fiche (docs/sessions/2026-12-05-feat-mot-16a-jeux-publics-2.md) et la précédente (même nom sans -2),
puis ta boîte ..\boites\claude-2\ (messages non traités à la racine ; rapports dans sortie\).
Fait : étapes 1 et 2 (manifeste, téléchargement, ITC 2007, validator.cc à 0 écart) ; étape 3 (XHSTT) :
table de règles commune (xhstt.py, xhstt_lecture.py), 13 mesurables sur 25, conversion (xhstt_conversion.py,
--convertir), retour XHSTT (xhstt_retour.py), essai HSEval : GR-H1-97 à 0.00000, infaisabilités expliquées.
Hors dépôt : ..\instances-publiques\ (jeux), ..\hors-depot\mot-16a\ (validateurs compilés, rapports,
conversions, essais). HSEval : « hseval.exe -tlc archive.xml -i<instance> », chemin absolu.
Reste : étape 4 (ITC 2019 : lecteur et couverture des 36 instances) après le compte du chef (question 3) ;
étape 5 après la tâche CP-SAT de Codex (E3-3) et le verdict de MOT-14.
En attente : question 3 et E2-1 (chef). Les paires d'ITC 2007 restent scellées jusqu'au verdict de MOT-14.
pytest : --basetemp dans le bloc-notes (%TEMP% refusé). Pas de code hors du plan validé ; questions avant
toute supposition. Aucune instance publique dans le dépôt ; aucune mesure sur le serveur ; commits locaux,
sans ligne de co-auteur Claude (décision du chef du 3 déc.), jamais de push ; suivi.md non modifié ;
fiche de session en fin de session.
```
