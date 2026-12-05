# Session du 2026-12-05 (soir, suite) · MOT-16a, étape 4a (couverture d'ITC 2019) · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (étapes lancées sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics` (et `..\travaux-planner\mot-16-benchmark-public` pour le plan parent) |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; code : `731edb01` ; empreintes : `0ce592d2` |

Sessions précédentes : `…-jeux-publics.md` (étapes 1 et 2), `…-2.md` (étape 3, XHSTT), `…-3.md` (plan court de l'étape 4), `…-4.md` (validation inscrite).

## Objectif de la session

Étape 4a dès le dépôt des 36 fichiers d'ITC 2019 : lecteur, table de règles, rapport de couverture, accès « compte », empreintes, corrections du plan parent.

## Plan

- Plan parent `mot-16-benchmark-public.md` (`etude/mot-16-benchmark-public`), visé par le chef.
- Plan court `mot-16a-couverture-itc2019.md` : validé par le coordinateur le 5 déc. à 19 h 45 ; **E4-12 et E4-13 ajoutées, retenues par le chef** le 5 déc. vers 20 h 20.

## Fait

- Dépôt des fichiers : 35 sur 36 au premier contrôle (`lums-fal17.xml` manquait), puis 36 sur 36 après ajout par le chef. Chaque fichier commence par `<problem` et finit par `</problem>`.
- `d1eb8a6c`, plan seul : deux questions que le plan ne tranchait pas, posées au chef et retenues :
  - **E4-12** : la borne « corps de 5 Mio » ne se mesure que sur le JSON converti ; 4a la note « à mesurer en 4b » ;
  - **E4-13** : une leçon épinglée seulement pour les blocs d'indisponibilité qui touchent (jour, heure, semaines) une option d'une classe qui peut prendre la salle ; les autres sont retirés et comptés.
- `731edb01`, code de l'étape 4a :
  - `bench/public/itc2019_lecture.py` (164 lignes) : lecture du XML par flux ; combinaisons de classes par cours (liens parent-enfant) ; inégalité triangulaire des trajets (numpy) ;
  - `bench/public/itc2019.py` (195 lignes) : structure (options à plusieurs jours ou au 7ᵉ jour, semaines à choisir, calendrier, étudiants, blocs utiles, tailles du contrat), table de règles des distributions (§ 4), rapport au format commun de `couverture.py`, note d'E4-6, ligne de commande avec `--json` refusé dans le dépôt ;
  - `bench/public/telecharger.py` : accès « compte » (E4-1) : fichier déposé et juste → `present`, empreinte fausse → arrêt, sans empreinte → `--noter`, absent → `compte`, jamais de réseau ;
  - tests : `tests/itc2019_fictif.py` (instance fictive), `tests/test_itc2019.py` (16 tests), 3 tests de plus dans `tests/test_telecharger.py`.
- `0ce592d2`, manifeste seul : empreintes SHA-256 des 36 instances (36 `null` remplacés, rien d'autre ; relance sans `--noter` : `present 36`).
- `1d4a4a17` sur `etude/mot-16-benchmark-public`, commit seul : § 4.2.3 corrigé (domaines exacts et pénalités ignorées, salle indisponible par leçon épinglée, trajets par salle) et § 5 (fichiers de 4a et de 4b).
- Rapport de couverture des 36, hors du dépôt : `..\hors-depot\mot-16a\couverture-itc2019-2026-12-05.json` (et `.txt`, sortie de la commande), produit par le code de `731edb01`.

## Résultat : 0 instance mesurable sur 36

Comme le plan parent l'annonçait (§ 4.2.3, « peu ou pas d'instance d'ITC 2019 mesurable »). Instances bloquées, par raison (une instance a souvent plusieurs raisons) :

| Raison | Instances |
|---|---|
| `SameDays` obligatoire, aucun équivalent | 32 |
| répartition des étudiants (cours à plusieurs combinaisons, E4-7) | 28 |
| `SameRoom` obligatoire, aucun équivalent | 28 |
| `SameTime` obligatoire, refusée avec calendrier | 26 |
| `WorkDay` obligatoire, aucun équivalent | 26 |
| `Precedence` obligatoire, aucun équivalent | 25 |
| semaines à choisir (E4-5) | 23 |
| options à plusieurs jours (E4-6) | 22 |
| `DifferentDays` obligatoire, refusée avec calendrier | 20 |
| `SameAttendees` obligatoire, trajets non triangulaires (E4-8) | 17 |
| hors des bornes du service : créneaux | 10 |
| `MaxDayLoad` obligatoire | 10 |
| `MinGap`, `SameWeeks`, `SameStart` (avec calendrier) | 9 chacune |
| `MaxDays`, `MaxBlock` | 8 chacune |
| options au 7ᵉ jour (E4-6) ; hors des bornes : vœux | 7 chacune |
| `DifferentTime` | 6 |
| `MaxBreaks`, `DifferentWeeks` | 5 chacune |
| hors des bornes : leçons ; `DifferentRoom` | 2 chacune |
| `Overlap` | 1 |

Les plus proches : `lums-sum17` (seule raison : options à plusieurs jours ; sans elles, des classes restent sans option), `lums-spr18` (plusieurs jours et 721 créneaux), `wbg-fal10` (plusieurs jours et répartition des étudiants). Note d'E4-6 : aucune instance ne deviendrait mesurable en retirant ses options hors contrat.

Conséquence (E4-10) : **l'étape 4 s'arrête au rapport** ; pas de 4b (ni conversion, ni retour, ni validation en ligne).

## Vérifié

- `pytest bench/public bench/field bench/verifier` avec `..\bench-venv\Scripts\python` et `--basetemp` dans le bloc-notes : **222 réussis, 1 échec** : `bench/verifier/tests/test_properties.py::test_properties_hypothesis`. Ce Python a `hypothesis` (les sessions précédentes lançaient un Python sans, d'où « 1 ignoré »). L'échec est **intermittent** : 3 relances sur 3 réussies, et la graine donnée (`190760584096496683925169259459652499722`) passée par `--hypothesis-seed` réussit aussi. Fichier de CX-02 (Codex), non touché par cette session ; signalé au coordinateur.
- `bench/public/tests/test_itc2019.py` et `test_telecharger.py` : 28 réussis ; `test_manifeste.py` après les empreintes : 7 réussis.
- Deux mutants détectés : filtre des blocs d'E4-13 retiré (1 échec) ; inégalité triangulaire toujours vraie (2 échecs).
- Lecture confrontée au site : les nombres de classes des 10 instances *early* sont ceux publiés (1 239, 1 852, 983, 2 641, 882, 575, 561, 2 526, 1 001, 711). « Days Per Class » : 7 instances à 1,00 en arrondi (calcul par option), le site en annonce 6 (par classe) ; écart d'arrondi probable (`iku-fal17` à 1,003).
- `node scripts/verifier-neutre.mjs` : passe.
- Non lancé : aucune mesure de solveur, rien envoyé au site d'ITC 2019.

## Écarts avec le plan

- `itc2019_lecture.py` : 164 lignes au lieu des 150 visées (sous la limite de 300).
- La borne de 2 000 salles du contrat est vérifiée en plus des quatre que le plan citait (écrit au § 4 du plan court dans `d1eb8a6c`).
- Test « ensemble de salles → un jeton » (§ 7) : non écrit, car le jeton relève de la conversion (4b), qui n'aura pas lieu.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| E4-12, E4-13 | corps de 5 Mio ; blocs utiles | propositions retenues (chef, 5 déc., 20 h 20) | closes |
| E1-3 | brouillons aux responsables des jeux | — | à faire par le chef |
| E3-3 (suite) | CP-SAT et les contraintes déclarées | tâche de Codex | avant l'étape 5 |
| — | Étendre le contrat ou le modèle à ITC 2019 (rapport : `SameDays`, étudiants, `SameRoom` en tête) ? | choix de produit (question 2 du plan parent) | chef, quand il le voudra |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **étapes 1 à 4 faites** ; étape 4 close au rapport (0 instance d'ITC 2019 mesurable sur 36, E4-10) ; étape 5 en attente de la tâche CP-SAT de Codex et du verdict de MOT-14.
- Fichier du module MOT : non modifié. `suivi.md` : non modifié.
- Boîte : le message du coordinateur de 19 h 40 reste à la racine (sa partie EDT-02 n'est pas commencée). Rapport au coordinateur déposé dans `sortie\`.
- À la demande du chef, état de Whissy relevé et donné au chef dans la conversation (rien écrit à Whissy ni dans le dépôt).

## Reste à faire, dans l'ordre

1. Chef : pousser `feat/mot-16a-jeux-publics` et `etude/mot-16-benchmark-public`.
2. Coordinateur : relire l'étape 4a ; voir l'échec intermittent du test de propriétés (CX-02).
3. Étape 5 : après la tâche CP-SAT de Codex et le verdict de MOT-14 ; le retour XHSTT d'une solution complète avec leçons d'ombre y est à prouver.
4. Page publique (étape 6) : y reprendre le rapport d'ITC 2019 et la note NL-KP-09.
5. EDT-02 (consigne du coordinateur de 19 h 40) : dans une nouvelle session.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push origin feat/mot-16a-jeux-publics
git -C "..\travaux-planner\mot-16-benchmark-public" push origin etude/mot-16-benchmark-public
```

Pas de PR vers `main` à cette étape (question 15 : le banc n'y est pas).

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur, plan visé par le chef le
5 déc.), sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md),
le plan court de l'étape 4 docs/conception/moteur-planification/mot-16a-couverture-itc2019.md (E4-1 à E4-13),
cette fiche (docs/sessions/2026-12-05-feat-mot-16a-jeux-publics-5.md), puis ta boîte ..\boites\claude-2\.
Fait : étapes 1 à 4. Étape 4a : lecteur et table d'ITC 2019 (731edb01), empreintes des 36 (0ce592d2),
§ 4.2.3 du plan parent corrigé (1d4a4a17), rapport hors dépôt ..\hors-depot\mot-16a\couverture-itc2019-2026-12-05.json :
0 instance mesurable sur 36, donc pas d'étape 4b (E4-10).
Reste : étape 5 après la tâche CP-SAT de Codex (E3-3) et le verdict de MOT-14 (retour XHSTT d'une solution
complète avec leçons d'ombre à prouver) ; page publique ensuite. Les paires d'ITC 2007 restent scellées.
pytest : ..\bench-venv\Scripts\python, --basetemp dans le bloc-notes (%TEMP% refusé) ; test_properties.py
(hypothesis) échoue parfois, signalé au coordinateur. Pas de code hors du plan validé ; questions avant toute
supposition. Aucune instance publique dans le dépôt ; aucune mesure sur le serveur ; rien envoyé au site d'ITC 2019
sans accord du chef ; commits locaux, sans ligne de co-auteur Claude (décision du chef du 3 déc.), jamais de push ;
suivi.md non modifié ; fiche de session en fin de session.
```
