# Session du 2026-12-04 (début d'après-midi, 12 h 45 à 13 h 45) · MOT-14 et coordination · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT ; VIT-27 à la demande du chef |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-04-etude-mot-14-banc-solveur-12.md` |

## Fait

| Objet | Où |
|---|---|
| **Plan de VIT-27 (a)** importé du bundle de Codex (`refs/codex/vit27a`, `dc78459b`, base `25a3794a`) et relu | `feat/vit-27-modules-vendus`, dossier `vit-27-modules-vendus` |
| **CX-23** (`objective_placed`) déposée et lancée chez Codex à 12 h 50 | `etude/mot-14-epinglees` |
| **Recette d'E1 sur le serveur** : les deux mesures de T1, point 4 | résultats hors dépôt, `..\travaux-planner\hors-depot\mesure-e1-2026-12-04\` |
| Fiche de la mission corrective **CX-24** (fichier d'arrêt) écrite, **pas encore déposée** | `bench/tasks/TASK-CX-24-arret-par-intervalle.md` |
| Rapports rangés : Codex (VIT-27), Claude n° 2 (T5 reportée) | `boites\` |

## Vérifié

### VIT-27 : chaque ligne « Disponible » contre le code (`25a3794a`)

- 34 lignes « D » : chaque fichier cité existe (50 fichiers ; `Cours.jsx` et `Enseignements.jsx` sont sous `frontend/src/pages/gestion/`). Les lignes et routes citées ont été lues : `generationAutomatiqueRoutes.js:28-35`, `agendaRoutes.js:25`, `imprevuRoutes.js`, `examenRoutes.js:23-36`, `EnseignantDashboard.jsx:156-163`, `campusRoutes.js`, `SalleDialog.jsx`, `suiviRoutes.js:21-27`, `suivi.js` (heures, export CSV), `presenceRoutes.js`, `annonceRoutes.js`, `salleRoutes.js`, `ZoneDepot.jsx:8-10`, `Jeux.jsx:256-259`, `Quiz.jsx:90`, `Statistiques.jsx` (occupation des salles, charge). Quelques numéros de ligne décalés de 1 à 3, sans effet.
- Les lignes « B » qui dépendent d'un interrupteur sont exactes : `SURVEILLANCES_ACTIVES`, `ANNONCES_ENSEIGNANTS_ACTIVES`, `DEVOIRS_ACTIFS` (tous `false`), `sondages_actifs` (éteint par défaut), `APPEL_HORS_LIGNE_CLES`, `IA_CLE`. Aucun rôle parent (`Users.js:33`). Concordant avec l'audit de Cursor (`7e7c86d5`).
- **Deux phrases promettent plus que le code** (corrections proposées au chef, à reporter dans le plan avant la phase (b)) :
  1. Ressources, « Réservez des salles **et traitez les demandes de réservation** » : depuis la décision du 15 octobre, seule l'administration réserve ; valider ou refuser ne vaut que pour d'anciennes demandes encore en attente (`reservationRoutes.js:15-18`). Proposé : « Réservez des salles pour vos réunions, jurys et événements. »
  2. Vacataires et heures, « Consultez le **service prévu** et réalisé des enseignants » : `/suivi/modules` donne l'avancement par enseignement, `/suivi/enseignants` les heures réalisées par enseignant ; aucun service prévu par enseignant. Proposé : « Suivez l'avancement des enseignements et les heures réalisées par chaque enseignant. »
- Toutes les lignes « D » disent « présent dans le code de `25a3794a` » ; aucune n'est vérifiée en production (Planner n'y est pas encore déployé, valeurs des réglages non lues).
- Le plan fait 311 lignes (repère 300 : document, sans effet) ; VIT n'est pas un chantier ouvert dans le suivi de la base (question 10 du plan).

### E1 : les deux mesures de débit (serveur, méthode de CX-22)

Arbre `mesure-cx22b` : sources Java identiques à `f90a10ec` (36 fichiers, empreinte `9de25bd0…`). Privé 800, graine 201, cœurs 2 et 3, `nice`, script hors dépôt `mesure_e1.py`.

1. **`--stop-file` vers un fichier absent** (3 000 000 coups, départ planté, 15 paires alternées) : débit **36,5 %** de celui sans fichier (médiane ; min 33,5 %, max 41,5 %), empreintes identiques. **Point d'arrêt (−5 %) franchi** : réserve 1 de T1 confirmée. Cause lue : `Execution.continuer()` appelle `Files.exists` à chaque coup (`Execution.java:43-46`, `:61-64`). → CX-24.
2. **Construction sans départ, avec paquets `EN_MEME_TEMPS` durs** (`--feasibility`, 5 répétitions ; paquets = paires placées au même créneau par le planté, de même longueur ; le planté est **faisable** sous 5, 20 et 40 paquets, vérifié par le vérificateur) :

| Variante | 5 paquets | 20 paquets | 40 paquets |
|---|---|---|---|
| Aucun paquet | 0,031 s, 399 coups | 0,026 s | 0,026 s |
| `--idle-seconds` seul | 0,039 s | 0,037 s | 0,042 s |
| Paquets | 0,52 s, 1 315 coups | 2,2 s, 9 456 coups | **120 s (plafond), ~880 000 coups, 98 leçons non placées** |
| Paquets et `--idle-seconds` | 0,58 s | 2,2 s | idem, 98 non placées |

   - `--idle-seconds` seul : +10 ms, négligeable.
   - Réserve 2 de T1 : le surcoût par coup existe (×2 à ×6), mais **le vrai problème est la recherche** : le nombre de coups explose et, à 40 paquets, la construction échoue sur une instance faisable. Non corrigeable par une mission courte : à concevoir (plan, sans code).

## Décisions du coordinateur (réversibles)

- CX-24 (fichier d'arrêt lu au plus toutes les 50 ms ou tous les `intervalle` coups) part chez Codex **après** CX-23, sur la même branche ; critère de fusion : médiane ≥ 95 % sur le serveur.
- VIT-27 : le plan part au chef avec les deux corrections ci-dessus ; Codex les reporte au début de la phase (b), après le visa.

## À faire remonter au chef

1. **VIT-27 (a)**, taille L : visa du plan (`refs/codex/vit27a`), dix questions au § 3, deux corrections du coordinateur.
2. **E1** : `--stop-file` coûte 63 % du débit (CX-24 corrige) ; la construction échoue avec 40 paquets durs « en même temps » sur une instance faisable : proposer une étude de la construction avec paquets (plan seul).
3. PR des étapes 3 (`feat/mot-14-marge-deploiement`, `d3c09b2e`) puis 4 (`feat/mot-14-marge-solveur`, `4c39985d`) de la marge : poussées, **non fusionnées** dans `main` (vérifié par git ; `gh` absent du poste, l'état des PR n'est pas vérifié). E2 attend l'étape 3.
4. Q41 à Q51 (R13, R8b) toujours ouvertes.
5. T5 : Claude n° 2 n'a pas pu écrire dans `doc-parcours-applications` ; le chef ouvre une nouvelle session. Ses six questions préparées sont dans `boites\claude-2\sortie\traites\2026-12-04-1300-t5-nouvelle-session.md` (dont : salles et campus dans Ressources ou Planification ; tables des Enseignements sans module, schéma partagé, au chef).

## En cours à 13 h 45

| Tâche | Agent | État |
|---|---|---|
| CX-23 | Codex | lancée à 12 h 50 |
| Marge, étape 5 : code | agent de Cursor | lancée à 12 h 36, pas encore de commit |
| T5 | nouvelle session Claude (chef) | pas commencée |

## Prompt de reprise (remplace le précédent)

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis `docs/sessions/2026-12-04-etude-mot-14-banc-solveur-13.md` dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur et l'agent principal de MOT-14. Commence par `boites\envoyer.ps1 -Etat` et les `sortie\` de Codex, de Cursor et de `claude-2`. Puis :
> 1. **CX-23** : importer le bundle vers `refs/codex/cx-23`, recette (suite complète, mutant `coutPlace = candidat.cout()`), puis déposer **CX-24** (`-Fichier` sur `bench/tasks/TASK-CX-24-arret-par-intervalle.md`, `-Dossier mot-14-epinglees`) et, à sa livraison, refaire la mesure `stop` sur le serveur (`~/planner-bench/mesure_e1.py`, `PYTHONPATH` sur l'arbre mesuré).
> 2. **Marge, étape 5** (Cursor) : relecture avec `relecture-branche`, tests rejoués, mutants.
> 3. **VIT-27** : après le visa du chef, envoyer la phase (b) à Codex avec les deux corrections de la fiche 13.
> 4. **T5** : relire le travail de la nouvelle session quand elle rend son rapport.
> 5. Si le chef l'accepte : plan d'étude de la construction avec paquets durs (sans code).

## Suite, 14 h 20 : recettes et état des fusions

- **CX-23 recettée** : bundle importé (`refs/codex/cx-23`), `etude/mot-14-epinglees` avancée à `2b253790` (dossier identique au bundle) ; suite complète rejouée, **778 tests et 1 916 sous-tests** ; mutant `coutPlace = candidat.cout()` tué par 6 tests. `objective_placed` absent pour un planning complet (empreintes gardées) : accepté.
- **CX-24 lancée** chez Codex à 14 h 17 (base `2b253790`).
- **Étape 5 de la marge (Cursor, `fa9ef901`) : à corriger, un point.** Rejoué dans `mot-14-marge-recette` (remis ensuite à `5d6d7886`) : unitaires ciblés 35/35, suite unitaire 682/682, intégration sur `planner_marge_test` 36/36 puis 97/97 ; mutant de la séance forcée tué ; **mutant du report (`reportDecision.js:30`) survivant** : test demandé à Cursor (consigne de 14 h 17). Parcours Playwright du plan : pas encore lancés. `affectationRules.js` (395 lignes) et `salleController.js` (233) dépassaient déjà la limite avant la branche.
- **CI rouge sur `main`** depuis `25a3794a` : `npm audit --audit-level=high` du frontend échoue sur `dompurify` ≤ 3.4.18 (avis publié, dépendance facultative de `jspdf`, `^3.3.1`) ; 3.5.1 disponible. Toute PR hérite de l'échec (#329, #331).
- **PR** : aucune pour les étapes 3, 4 et 5 de la marge. #331 (`etude/mot-14-recherche`) apporte tout le banc dans `main` (323 fichiers) ; #332 (`doc/parcours-applications`) ne contient pas encore T5.

## Suite, 15 h 20 à 23 h 05 : correctifs de la CI, livraisons à recetter

- **CI de `main`** : deux correctifs préparés à la demande du chef, poussés par lui.
  - #335 (`fix/ci-audit-dompurify`, `5af70ba6`) : `dompurify` 3.5.1. Job « Build Frontend » rejoué en local : audit, lint, charte et build réussis.
  - #336 (`fix/audit-cross-spawn`, `35a64c88`), empilée sur #335 : `cross-spawn` 7.1.2 dans le frontend, le backend et la vidéo. Audit réussi ; 650 tests unitaires du backend sur 650.
- **PR des étapes 3 et 4 de la marge** ouvertes par le chef : #333 et #334.
- **Livrées, pas encore recettées** :
  - CX-24 (Codex, 14 h 41) : bundle `boites\codex\sortie\2026-12-04-cx-24-arret-par-intervalle.bundle`, base `2b253790`. Codex annonce 780 tests et 1 916 sous-tests, le mutant tué, un arrêt vu en 15 ms.
  - Correction de l'étape 5 (Cursor, 14 h 33) : `ed88c823` (test du report forcé au-delà du plafond, qui tue le mutant de `reportDecision.js:30`) et `153d5b1b` (fiche `-3`). La branche locale `feat/mot-14-marge-activation` n'est pas poussée.

## Prompt de reprise (remplace les précédents)

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis `docs/sessions/2026-12-04-etude-mot-14-banc-solveur-13.md` (toute la fiche, surtout les sections « Vérifié » et « Suite, 15 h 20 ») dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur de Planner et l'agent principal de MOT-14 (skills `coordination`, `relecture-branche`, `fin-de-session`). `gh` n'est pas dans le PATH : il est sous `%LOCALAPPDATA%\Microsoft\WinGet\Packages\GitHub.cli_*\bin\gh.exe` ; passer `--repo Claude20022002/Planner`. Commence par `boites\envoyer.ps1 -Etat`, les `sortie\` de Codex, de Cursor et de `claude-2`, et `gh pr list`. Puis, dans l'ordre :
> 1. **Fusions** : CI de #335 (`dompurify`) puis de #336 (`cross-spawn`, empilée). Ordre proposé au chef : #335, #336, puis #329 et #333 (migration 0100) après `gh pr update-branch`, puis #334. Ne pas fusionner #331 (elle verse tout le banc dans `main`, proposition : brouillon jusqu'au gel du protocole) ni #332 avant T5.
> 2. **Recette de CX-24** : importer le bundle vers `refs/codex/cx-24` dans `mot-14-epinglees`, avancer la branche si le dossier est identique (`git reset --mixed`), rejouer la suite complète (`bench-venv`, `--basetemp` à toi, profil Hypothesis `ci`) et le mutant. Puis refaire la mesure `stop` sur le serveur : ssh depuis PowerShell, envoyer l'arbre par `git bundle`, puis `~/planner-bench/mesure_e1.py stop … 15` avec `PYTHONPATH` sur ce nouvel arbre, cœurs 2 et 3, comme `~/planner-bench/mesure-e1.sh`. Critère de fusion dans le banc : médiane ≥ 95 % (avant : 36,5 %). Résultats hors dépôt, dans `..\travaux-planner\hors-depot\`.
> 3. **Étape 5 de la marge** : relire `ed88c823` et `153d5b1b`, rejouer le mutant du report dans `mot-14-marge-recette`, en le remettant ensuite à `5d6d7886` (base `planner_mysql_marge`, port 3331 ; le mot de passe se lit dans la configuration du conteneur, sans l'afficher). Lancer les parcours Playwright du § 8 du plan. Puis donner au chef le push et la PR, à fusionner après #334.
> 4. **T5** : relire le rapport de la nouvelle session Claude sur `doc/parcours-applications` (#332).
> 5. **Questions en attente du chef** : visa de VIT-27 (plan `refs/codex/vit27a`, dix questions et deux corrections de la fiche 13, puis phase (b) chez Codex) ; étude de la construction avec paquets durs (plan sans code) ; Q41 à Q51 (R13, R8b) ; retrait de l'exception `picomatch` de `deploy/audit-exceptions.json` ; autres alertes des audits complets (vidéo, mobile, backend), à traiter plus tard.
>
> Aucune ligne de code du modèle adaptatif sans plan validé. Jamais de `git push` ni de fusion. Fiche de session après chaque étape (45 minutes au plus).
