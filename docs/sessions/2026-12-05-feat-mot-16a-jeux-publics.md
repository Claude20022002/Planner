# Session du 2026-12-05 · MOT-16a, étape 1 · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (plan seulement jusqu'au 5 déc. ; étape 1 lancée sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics`, depuis `origin/etude/mot-14-banc-solveur` `32e96192` (question 15) |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; code : `5f9aa32d` (étape 1), `efbdfcd5` (étape 2, sans validateur), `f7f17f75` (étape 3, début), `d621681f` (validateur d'Udine) ; plan court : `a97777f0` |

## Reprise de 17 h (même jour, même branche)

- Réponses reçues : coordinateur, 16 h 55, E1-2 oui (OptHub) et E3-1 retenue (règle des 6 jours maintenue) ; E2-1 portée au chef. Chef, en session à 17 h 25 : **E1-1 oui** (compiler et exécuter sur ce poste), **E1-3 oui** (il envoie les brouillons).
- **Fin de l'étape 3 arrêtée avant le code** (AGENTS.md, point 7). La lecture des 19 instances mesurables contredit le plan sur deux points :
  - FI-PB-98, FI-WP-06, IT-I4-96 et US-WS-09 ont une découpe obligatoire impossible en leçons de 1 ou 2 créneaux. Le plan les dit non prises en charge ; `xhstt.py` ne l'applique pas. Le verdict passerait de 19 à **15 mesurables**.
  - CP-SAT et MILP refusent toute contrainte déclarée, or les 15 instances en demandent.
  - Plan court de la conversion, avec ses questions E3-2 à E3-9 : `a97777f0`, `docs/conception/moteur-planification/mot-16a-conversion-xhstt.md`. Il attend la validation du coordinateur (message de 17 h 24 dans `sortie\`).
- **Validateurs essayés** (E1-1), hors du dépôt, notes dans `..\hors-depot\mot-16a\validateurs\LISEZMOI.md` :
  - `validator.cc` compilé (g++ 15.2, MSYS2). `d621681f` : `bench/public/validateurs.py` lit son verdict et le confronte à `itc_cost` (6 tests). **51 solutions des impaires (7 du noyau, 44 d'OptHub) : 0 écart, composante par composante**, aucune violation dure. L'étape 2 est close.
  - HSEval de KHE 2.15 compilé (plate-forme et HSEval seulement, sources intactes, un en-tête de compatibilité pour Windows écrit par nous). Essai sur GR-H1-97, un seul événement placé : `371.00000`, valeur attendue. `hseval -r` est cassé en 2.15 ; `hseval -t` donne le coût total.
- Rapport au coordinateur : `sortie\2026-12-05-1740-mot-16a-validateurs-essayes.md`.
- Vérifié : `pytest bench/public bench/field` **37 réussis** (avec `--basetemp` dans le bloc-notes : le dossier temporaire de pytest sous `%TEMP%` est refusé par le bac à sable) ; `node scripts/verifier-neutre.mjs` passe.

## Objectif de la session

Étape 1 du plan MOT-16 : manifeste, téléchargement tracé, relecture des sources injoignables, validateurs officiels trouvés et essayés à la main, brouillons des messages aux responsables des jeux.

## Plan

`docs/conception/moteur-planification/mot-16-benchmark-public.md` sur `etude/mot-16-benchmark-public` (`845a56ff`). **Visé par le chef** le 5 déc. vers 15 h 30 (message à Claude n° 2), à faire confirmer par le coordinateur au retour du chef. Questions 1, 5, 8, 13 à 17 : propositions retenues par le coordinateur (15 h 30). Questions du chef 2, 3, 4, 6, 7, 9 à 12 et 18 : ouvertes. L'étape suit la règle la plus stricte de la question 4 : rien de copié.

## Fait

- `5f9aa32d` :
  - `bench/public/manifeste.json` : 60 fichiers. 21 instances d'ITC 2007, les paires `acces: scellee` (question 5). XHSTT-2014 en une archive de 25 instances. 36 instances d'ITC 2019 `acces: compte`, sans adresse (question 3). `validator.cc` et KHE 2.15. Plus 46 meilleures connues (21 ITC 2007, 25 XHSTT), avec source, date de la solution et date de lecture.
  - `bench/public/telecharger.py` (100 lignes) : télécharge hors du dépôt (`..\instances-publiques\` par défaut), arrête sur une empreinte fausse sans rien garder, ne lit jamais une scellée ni une instance à compte, refuse une destination dans le dépôt, n'inscrit une empreinte absente qu'avec `--noter`.
  - Tests `bench/public/tests/` : 9 sur le téléchargement, 7 sur le manifeste, dont « aucune instance publique suivie par git ».
- Téléchargement réel avec `--noter` (5 déc., 15 h 40), hors du dépôt : 11 instances impaires, `XHSTT-2014.zip` (un seul `XHSTT-2014.xml`), KHE 2.15. `validator.cc` concorde avec l'empreinte relevée à la lecture. Second passage : 14 fichiers présents, 10 scellées et 36 à compte sautés.
- Brouillons des trois messages (ITC 2019, XHSTT, OptHub), hors du dépôt : `boites\claude-2\sortie\2026-12-05-1545-mot-16a-brouillons-responsables.md`.
- **Étape 2, partie sans validateur** (accord du coordinateur, 16 h 05) : `efbdfcd5`.
  - `cbctt.convert(path, poids_ud2=False)` : par défaut, l'instance de MOT-14 ne change pas (même empreinte qu'avant sur les 11 impaires, vérifié contre l'ancienne version du fichier). Avec `poids_ud2`, `s02` vaut 5 (jours minimaux), `s04` vaut 2 (cours isolés) et les autres règles 0 (question 13).
  - Le `.ectt` d'OptHub donne la même instance que le `.ctt` (même empreinte sur les 11 impaires).
  - `ecrire_solution` et `lire_solution` : format officiel « cours salle jour période ». Comme `validator.cc`, `lire_solution` écarte les lignes hors format (certains fichiers d'OptHub finissent par « Cost: … » et « Time: … »).
  - 7 tests sur une instance fictive (coût UD2 calculé à la main : 28).
- **Mesures internes** (sur le poste, hors serveur, impaires, poids UD2, 60 s, 1 fil, graine de développement 101 ; jamais une graine du protocole). Scripts, `mesures.jsonl` et solutions au format officiel rangés dans `..\travaux-planner\hors-depot\mot-16a\mesures-internes-2026-12-05\`.

  | Instance | Noyau : C du banc | Noyau : coût UD2 | Meilleure connue | CP-SAT |
  |---|---:|---:|---:|---|
  | comp01 | — | — | 5 | rien |
  | comp03 | 79 | 334 | 64 | rien |
  | comp05 | 246 | 681 | 283 | rien |
  | comp07, comp09, comp11 | dépassement de temps | — | 6, 96, 0 | rien |
  | comp13 | 187 | 370 | 59 | rien |
  | comp15 | 85 | 339 | 62 | rien |
  | comp17 | 98 | 392 | 56 | rien |
  | comp19 | 100 | 318 | 57 | rien |
  | comp21 | 123 | 428 | 74 | rien |

  - **comp01** est infaisable dans notre modèle : la capacité y est dure (déjà prouvé par comptage dans MOT-14, `REFERENCE_SOLVERS_STUDY.md`), alors qu'elle est molle dans ITC 2007. C'est une instance « non prise en charge » au sens du § 4.2.
  - **Dépassements de temps** : le processeur était chargé à 98 % par d'autres travaux du poste. `comp11` rejouée ensuite : faisable avec les poids par défaut (C 756) comme avec les poids UD2 (C 150). Sur le serveur, MOT-14 résolvait les 10 autres impaires en 60 s. Ces chiffres ne valent que comme repère.
  - **CP-SAT** ne rend aucune solution complète en 60 s à un fil, comme dans la comparaison de MOT-14 (`bench/adapters/scip/COMPARAISON.md`, comp11 `unknown`).
  - **Coût UD2 entre 4 et 6 fois la meilleure connue.** C'est attendu à 60 s, avec un objectif seulement approché : `s02` compte les paires d'un même jour, pas les jours manquants ; `s04` compte les trous, pas les cours isolés ; la stabilité de salle est ignorée. Pour le benchmark public, le levier est la **couverture de l'objectif UD2** dans le solveur (jours minimaux et cours isolés exacts) : c'est un choix pour le noyau, à porter au coordinateur.

- **Étape 3, début** : `f7f17f75`.
  - `bench/public/couverture.py` (47 lignes) : format commun du rapport de couverture. Chaque contrainte est traduite, approchée ou ignorée. Une obligatoire ignorée, ou un trait de structure hors contrat, rend l'instance « non prise en charge ». Le rapport donne les parts du poids souple ignoré et approché, comptées par contrainte (repère, pas le coût officiel).
  - `bench/public/xhstt.py` (107 lignes) : lit l'archive (zip ou xml, hors dépôt) et classe les 16 types d'après le § 4.2.2 du plan. Les types de ressources visés se lisent dans l'instance : `Teacher`, `Class`, `Room` et `Student`, les mêmes dans les 25 instances.
  - 5 tests sur une instance XHSTT fictive.
  - **Résultat sur XHSTT-2014** (rapport hors dépôt : `..\travaux-planner\hors-depot\mot-16a\couverture-xhstt-2014-2026-12-05.json`) : **19 mesurables, 6 non prises en charge**.
    - Cycles de 10 jours : AU-SA-96, DK-FG-12, DK-HG-12, DK-VG-09.
    - Enseignant ou classe à choisir, obligatoire (`AssignResource`, `PreferResources`) : AU-BG-98, AU-SA-96, AU-TE-99.
    - `ClusterBusyTimes` obligatoire : DK-FG-12, DK-HG-12 ; `AvoidSplitAssignments` obligatoire : AU-BG-98.
    - Entièrement traduites : GR-H1-97 et ZA-WD-09.
    - Poids souple ignoré élevé : BR-SA-00, BR-SM-00, BR-SN-00 (95 %), surtout par `ClusterBusyTimes` et les trous des enseignants (`LimitIdleTimes`), sans équivalent dans le contrat.

## Ce que la relecture des sources a établi (5 déc., 15 h 30 à 15 h 45)

- **ITC 2007** : QUB toujours injoignable. La source retenue est **OptHub** (Udine), qui sert les `.ectt` sans compte ; le `.ctt` n'y existe plus. Sur les 11 impaires, le `.ectt` donne **les mêmes cours, cursus et indisponibilités** que nos `.ctt` locaux. Il n'ajoute qu'une section `ROOM_CONSTRAINTS` et un champ par cours et par salle (salles préfixées `r`). **Conséquence pour l'étape 2** : `cbctt.py` doit lire le `.ectt` (ou une conversion en mémoire) ; UD2 ignore `ROOM_CONSTRAINTS`.
- **`validator.cc`** de `potassco/teaspoon` (commit `bf332c16`, SHA-256 `6dd906a4…`) : en-tête v1.0 de 2008, mais il **lit le format `.ectt`**. En UD2, il compte capacité + 5 × jours minimaux + 2 × cours isolés + stabilité de salle, et ne compte pas les contraintes de salle (seulement en UD3 et UD4).
- **Meilleures connues d'ITC 2007**, relues sur OptHub : `comp05` **283** (solution du 19 juil. 2022) et `comp12` **289** (20 févr. 2026). Les 19 autres sont égales à `cbctt.py`. Les noms des fichiers de solution d'OptHub contiennent les adresses électroniques des auteurs : ni ces noms ni ces adresses n'entrent au manifeste.
- **XHSTT-2014** : archive `XHSTT-2014.zip`, sans compte ; tableau `overview.html` relu cellule par cellule (25 lignes). Un coût « 12.2330 » se lit 12 d'infaisabilité et 2 330 d'objectif ; le manifeste garde le texte publié et sa lecture.
- **ITC 2019** : les 36 noms et leurs groupes sont relus dans le `bundle.js` du site (test 6, early 10, middle 10, late 10). Les adresses des fichiers et le tableau des meilleures solutions passent par le serveur après connexion : ils restent à lire dans un navigateur, avec le compte de la question 3.

## Vérifié

- `pytest bench/public` : **28 réussis** (après `f7f17f75`) ; `bench/field` vert.
- Fichiers de `bench/public/` sous 150 lignes, avec un commentaire de rôle en tête.
- `node scripts/verifier-neutre.mjs` : passe (code 0).
- Recoupement d'`itc_cost` avec les coûts publiés par OptHub, hors dépôt : **44 solutions** des impaires (jusqu'à 4 par instance, dont la meilleure), **0 écart**. Ce n'est pas le validateur officiel : OptHub ne valide pas ses solutions.
- Suite complète `pytest bench` : 871 réussis et 1 échec, `EngineTests::test_cbc`. Windows avait gardé `cbc.log` verrouillé pendant le nettoyage du dossier temporaire (WinError 32). Relancé seul, il passe. Aucun fichier du banc modifié.
- Rien sur le serveur ; seules les mesures internes de l'étape 2, sur le poste. Aucune instance publique, brute ou convertie, dans le dépôt (test `test_aucune_instance_publique_suivie_par_git`).
- **Non fait à 16 h, fait à la reprise de 17 h (voir plus haut) : les validateurs essayés à la main.** Compiler `validator.cc` (g++ de MSYS2 présent) puis l'exécuter sur `comp01` et une solution d'OptHub a été **refusé par le contrôle des permissions** de la session : un programme téléchargé ne s'exécute pas sans accord. Je n'ai pas contourné ce refus. KHE demande aussi `make`, absent de ce poste.

## Questions

| N° | Question | Proposition | Décide | État |
|---|---|---|---|---|
| E1-1 | Compiler et exécuter `validator.cc` et KHE 2.15 sur ce poste, pour l'essai à la main de l'étape 1 ? | oui : le chef autorise la commande dans la session (ou la lance lui-même), dans un dossier hors du dépôt ; sinon on le fera dans un conteneur Docker jetable | chef | **oui, sur ce poste** (chef, 17 h 25) ; fait |
| E1-2 | La source d'ITC 2007 devient OptHub (`.ectt`), QUB étant injoignable. On s'y tient ? | oui, avec la comparaison au `.ctt` de QUB si le site revient (question 17) | coordinateur | **oui** (coordinateur, 16 h ; `decisions.md`) |
| E1-3 | Brouillons aux responsables : le chef les envoie-t-il ? | oui, depuis l'adresse du projet ; d'ici là, lier sans copier | chef | **oui, il les envoie** (chef, 17 h 25) |
| E2-1 | Ajouter au noyau et au contrat les règles UD2 exactes (jours minimaux, cours isolés, stabilité de salle) ? | oui, comme extension de contrat demandée par MOT-16, par le propriétaire du noyau, après le verdict de la note sur 10 ; règles génériques, aucun réglage par instance | chef (le noyau est partagé) | ouverte, portée au chef par le coordinateur ; rien dans le noyau d'ici là |
| E3-1 | Quatre instances XHSTT ont un cycle de deux semaines (10 jours). Le plan dit « plus de 6 jours : non prise en charge ». Le calendrier du contrat v1.3 (`lecons[].semaines`) pourrait-il les dire ? | garder la règle du plan pour l'instant ; étudier la traduction par semaines avec la conversion (fin de l'étape 3) | coordinateur | **retenue** (16 h 55) ; tout code qui change le verdict lui revient d'abord |
| E3-2 à E3-9 | Conversion XHSTT : verdict 19 → 15, CP-SAT et les contraintes déclarées, événements sans salle, découpe, créneaux, ressources, poids, correction du § 4.2.2 | voir `mot-16a-conversion-xhstt.md`, § 3 | coordinateur (E3-3 : le chef si l'on retire un adversaire) | ouvertes |

Écarts avec le plan :
- source d'ITC 2007 : OptHub au lieu de QUB, injoignable (E1-2) ;
- `convert(…, poids_ud2=…)` : option, pas un changement du comportement par défaut, pour ne pas changer les instances de MOT-14 ;
- part du poids souple : le plan parle du « poids ignoré » ; le rapport donne en plus le poids approché, séparé.

Fichier du module MOT : non modifié. Il ne parle pas encore de MOT-15 ni de MOT-16 sur la branche du banc, qui n'est pas sur `main` ; la ligne viendra avec la fusion du banc (coordinateur).

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan visé ; étapes 1 et 2 faites (validateurs essayés, 51 solutions à 0 écart) ; étape 3 commencée (rapport de couverture XHSTT), conversion arrêtée en attente du plan court `a97777f0`** ; étape 4 à faire (compte d'ITC 2019).
- QUA-13 lot b, confié à Claude n° 2 à 15 h 45 : **non commencé ici** (AGENTS.md, point 13 ; accord du coordinateur, 16 h 05). Il ira à une session neuve ; le dossier `..\travaux-planner\qua-13-lot-b` (`test/qua-13-lot-b`, `origin/main` `0d06663a`) est prêt et vide de modifications.
- Chantier : aucun ouvert pour MOT-16.

## Reste à faire, dans l'ordre

1. Coordinateur : relire `a97777f0`, `d621681f` et cette fiche ; pousser la branche ; **valider le plan court** (E3-2 à E3-9).
2. Chef : envoyer les brouillons (E1-3) ; E2-1 ; compte d'ITC 2019 (question 3).
3. Après validation : étape 3a (table de règles commune, verdict corrigé, rapport refait hors du dépôt), 3b (conversion des 15 mesurables, vérifiées par `bench.verifier`), 3c (`xhstt_retour.py`, essai avec `hseval -t`). Puis corriger le § 4.2.2 du plan parent sur `etude/mot-16-benchmark-public` (E3-9, E3-3).
4. Étape 4 (ITC 2019) : lecteur et rapport de couverture des 36 instances, après le compte (question 3).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push -u origin feat/mot-16a-jeux-publics
```

Pas de PR vers `main` à cette étape : le banc n'y est pas encore (question 15).

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur, plan visé par le chef le
5 déc.), sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md)
et cette fiche (docs/sessions/2026-12-05-feat-mot-16a-jeux-publics.md), puis ta boîte ..\boites\claude-2\.
Fait : manifeste (60 fichiers, 46 meilleures connues), telecharger.py, 16 tests ; instances hors du dépôt
dans ..\instances-publiques\ (itc2007\*.ectt impaires, xhstt\XHSTT-2014.zip, validateurs\).
Étape 2 aussi : cbctt lit le .ectt, poids_ud2 en option, solution officielle (efbdfcd5) ; mesures internes
hors dépôt dans ..\hors-depot\mot-16a\mesures-internes-2026-12-05\.
Validateurs compilés hors dépôt (E1-1, accord du chef) : ..\hors-depot\mot-16a\validateurs\ (LISEZMOI.md) ;
validateurs.py (d621681f) ; itc_cost = validator.cc sur 51 solutions (0 écart) : étape 2 close. HSEval de KHE
2.15 marche en « hseval -tlc » (« -r » cassé en 2.15).
Étape 3 commencée : couverture.py et xhstt.py (f7f17f75) ; conversion ARRÊTÉE avant le code : plan court
docs/conception/moteur-planification/mot-16a-conversion-xhstt.md (a97777f0), questions E3-2 à E3-9 au
coordinateur (verdict 19 → 15 mesurables ; CP-SAT refuse les contraintes déclarées). Lis sa réponse dans ta
boîte avant tout code ; s'il valide : étapes 3a, 3b, 3c du plan court, puis correction du § 4.2.2 du plan parent.
Puis étape 4 (ITC 2019, après le compte de la question 3). En attente : E2-1 (chef), E3-2 à E3-9 (coordinateur).
37 tests (bench/public, bench/field) : lancer pytest avec --basetemp dans le bloc-notes (%TEMP% refusé).
Pas de code hors du plan validé ; questions avant toute supposition.
Les paires d'ITC 2007 restent scellées jusqu'au verdict de MOT-14. Aucune instance publique dans le dépôt ;
aucune mesure sur le serveur ; commits locaux seulement, jamais de push ; suivi.md non modifié ;
fiche de session en fin de session.
```
