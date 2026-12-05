# Session du 2026-12-05 (nuit) · MOT-16a, étape 4 (plan court) · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (étapes lancées sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; plan : `c71a2aa4`, `7e3c6ec4` |

Sessions précédentes : `2026-12-05-feat-mot-16a-jeux-publics.md` (étapes 1 et 2) et `…-2.md` (étape 3, XHSTT).

## Objectif de la session

Reprendre MOT-16a. Les étapes 4 et 5 étaient bloquées, alors le chef a répondu aux questions en attente et demandé le plan court de l'étape 4 (ITC 2019), sans code.

## Plan

- Plan parent `mot-16-benchmark-public.md` (`etude/mot-16-benchmark-public`), visé par le chef.
- Plan court écrit cette session : `docs/conception/moteur-planification/mot-16a-couverture-itc2019.md`, **à valider** par le coordinateur.

## Fait

- Boîte : les quatre messages de MOT-16a de 13 h 59 à 16 h 55, déjà traités, rangés dans `traites\`.
- Réponses du chef (outil de questions) :
  - **question 3 : oui**, il crée le compte d'ITC 2019 ;
  - **E2-1 : après le verdict** de MOT-14 (extension du contrat, règles génériques) ;
  - **en attendant :** écrire le plan court de l'étape 4 ;
  - puis **E4-6 : non**, la règle du plan tient.
- Format d'ITC 2019 relu à la source : texte du site extrait de son script (`bundle.js`), dans le bloc-notes, hors du dépôt. Pages lues : *Format*, *Instances* (statistiques) et FAQ (W1 : on peut valider sans déposer).
- `c71a2aa4` : plan court de l'étape 4.
  - E4-1 à E4-11, chacune avec sa proposition.
  - Table de règles commune.
  - Trois corrections du § 4.2.3 du plan parent :
    - le domaine de temps est exact, par un régime par durée et un enseignant fictif propre à la classe ;
    - une salle indisponible s'occupe par une leçon fictive épinglée ;
    - les trajets passent par un campus par salle, exact si l'inégalité triangulaire tient.
- `7e3c6ec4` : réponse du chef à E4-6, inscrite dans le plan.
- Demande de validation au coordinateur : `boites\claude-2\sortie\2026-12-05-1930-mot-16a-etape-4-plan-court.md`. Elle porte aussi les réponses du chef à la question 3 et à E2-1, à inscrire dans `decisions.md`.

## Vérifié

- Le code n'a pas changé, donc `pytest` n'a pas été relancé.
- `node scripts/verifier-neutre.mjs` : passe.
- Faits du plan relus dans le contrat (`bench/BENCHMARK_CONTRACT.md` v1.4) :
  - bornes du service ;
  - refus de `contraintesDeclarees` avec `calendrier` ;
  - `h12` ne juge que les voisines.
- Faits relus dans le code : `regime` est un texte libre (`Creneau.java`, `Lecon.java`, `bench/kernel/export.py`) ; le manifeste a déjà les 36 entrées d'ITC 2019, en accès « compte », sans empreinte.

## Écarts avec le plan

- Aucun code. Le plan parent dit « non pris en charge » pour les temps et salles permis et pour la salle indisponible ; le plan court le corrige (E4-2 à E4-4). Ces corrections attendent la validation et iront ensuite dans un commit seul, sur `etude/mot-16-benchmark-public`.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 3 (plan) | compte d'ITC 2019 | oui, créé par le chef (5 déc., soir) | close ; dépôt des 36 fichiers à faire par le chef |
| E2-1 | règles UD2 exactes dans le noyau | après le verdict de MOT-14 (chef, 5 déc., soir) | close |
| E4-6 | retirer les options à plusieurs jours ou au 7ᵉ jour | non, la règle du plan tient (chef) | close |
| E4-1 à E4-5, E4-7 à E4-11 | couverture d'ITC 2019 | propositions dans le plan court, § 3 | ouvertes, coordinateur |
| E1-3 | brouillons aux responsables des jeux | — | à faire par le chef |
| E3-3 (suite) | CP-SAT et les contraintes déclarées | tâche de Codex | avant l'étape 5 |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan visé ; étapes 1, 2 et 3 faites ; étape 4 : plan court à valider** (`c71a2aa4`, `7e3c6ec4`) ; le code de 4a attend la validation et le dépôt des fichiers ; étape 5 en attente de la tâche CP-SAT de Codex et du verdict de MOT-14.
- Fichier du module MOT : non modifié.
- `suivi.md` : non modifié.

## Reste à faire, dans l'ordre

1. Coordinateur : valider le plan court (E4-1 à E4-5, E4-7 à E4-11) ; inscrire la question 3, E2-1 et E4-6 dans `decisions.md`.
2. Chef : créer le compte et déposer les 36 fichiers dans `..\instances-publiques\itc2019\<nom>.xml` ; pousser la branche.
3. Étape 4a :
   - `itc2019_lecture.py`, `itc2019.py` et tests ;
   - accès « compte » dans `telecharger.py` ;
   - empreintes dans un commit seul ;
   - rapport de couverture des 36, hors du dépôt ;
   - corrections du § 4.2.3, en commit seul sur `etude/mot-16-benchmark-public`.
4. Étape 4b, seulement si une instance est mesurable (E4-10) : ajout au plan, puis conversion et retour.
5. Étape 5 : après la tâche CP-SAT de Codex et le verdict de MOT-14.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push origin feat/mot-16a-jeux-publics
```

Pas de PR vers `main` à cette étape (question 15 : le banc n'y est pas). La branche attend la relecture du coordinateur.

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur, plan visé par le chef le
5 déc.), sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md),
le plan court de l'étape 4 docs/conception/moteur-planification/mot-16a-couverture-itc2019.md (E4-1 à E4-11 ;
vérifie qu'il porte la ligne « Validé » avant tout code), celui d'XHSTT (mot-16a-conversion-xhstt.md, modèle de
la table de règles), cette fiche (docs/sessions/2026-12-05-feat-mot-16a-jeux-publics-3.md) et la précédente (-2),
puis ta boîte ..\boites\claude-2\ (messages non traités à la racine ; tes envois dans sortie\).
Fait : étapes 1, 2 et 3 (XHSTT : 13 mesurables, convertis, retour essayé avec HSEval) ; étape 4 : plan court
écrit (c71a2aa4, 7e3c6ec4), envoyé au coordinateur pour validation. Réponses du chef : compte d'ITC 2019 oui (il le
crée et dépose les 36 fichiers dans ..\instances-publiques\itc2019\<nom>.xml) ; E2-1 après le verdict de MOT-14 ;
E4-6 non (option à plusieurs jours ou au 7e jour → non prise en charge).
Reste : étape 4a (itc2019_lecture.py, itc2019.py, accès « compte » de telecharger.py, empreintes en commit seul,
rapport de couverture des 36 hors dépôt, corrections du § 4.2.3 en commit seul sur etude/mot-16-benchmark-public),
après la validation ET le dépôt des fichiers ; 4b seulement si une instance est mesurable (E4-10) ; étape 5 après
la tâche CP-SAT de Codex (E3-3) et le verdict de MOT-14. Les paires d'ITC 2007 restent scellées.
pytest : --basetemp dans le bloc-notes (%TEMP% refusé). Pas de code hors du plan validé ; questions avant toute
supposition. Aucune instance publique dans le dépôt ; aucune mesure sur le serveur ; rien envoyé au site d'ITC 2019
sans accord du chef ; commits locaux, sans ligne de co-auteur Claude (décision du chef du 3 déc.), jamais de push ;
suivi.md non modifié ; fiche de session en fin de session.
```
