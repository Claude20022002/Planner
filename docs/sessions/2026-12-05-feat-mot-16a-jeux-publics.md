# Session du 2026-12-05 · MOT-16a, étape 1 · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (plan seulement jusqu'au 5 déc. ; étape 1 lancée sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics`, depuis `origin/etude/mot-14-banc-solveur` `32e96192` (question 15) |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; code : `5f9aa32d` (étape 1), `efbdfcd5` (étape 2, sans validateur) |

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

## Ce que la relecture des sources a établi (5 déc., 15 h 30 à 15 h 45)

- **ITC 2007** : QUB toujours injoignable. La source retenue est **OptHub** (Udine), qui sert les `.ectt` sans compte ; le `.ctt` n'y existe plus. Sur les 11 impaires, le `.ectt` donne **les mêmes cours, cursus et indisponibilités** que nos `.ctt` locaux. Il n'ajoute qu'une section `ROOM_CONSTRAINTS` et un champ par cours et par salle (salles préfixées `r`). **Conséquence pour l'étape 2** : `cbctt.py` doit lire le `.ectt` (ou une conversion en mémoire) ; UD2 ignore `ROOM_CONSTRAINTS`.
- **`validator.cc`** de `potassco/teaspoon` (commit `bf332c16`, SHA-256 `6dd906a4…`) : en-tête v1.0 de 2008, mais il **lit le format `.ectt`**. En UD2, il compte capacité + 5 × jours minimaux + 2 × cours isolés + stabilité de salle, et ne compte pas les contraintes de salle (seulement en UD3 et UD4).
- **Meilleures connues d'ITC 2007**, relues sur OptHub : `comp05` **283** (solution du 19 juil. 2022) et `comp12` **289** (20 févr. 2026). Les 19 autres sont égales à `cbctt.py`. Les noms des fichiers de solution d'OptHub contiennent les adresses électroniques des auteurs : ni ces noms ni ces adresses n'entrent au manifeste.
- **XHSTT-2014** : archive `XHSTT-2014.zip`, sans compte ; tableau `overview.html` relu cellule par cellule (25 lignes). Un coût « 12.2330 » se lit 12 d'infaisabilité et 2 330 d'objectif ; le manifeste garde le texte publié et sa lecture.
- **ITC 2019** : les 36 noms et leurs groupes sont relus dans le `bundle.js` du site (test 6, early 10, middle 10, late 10). Les adresses des fichiers et le tableau des meilleures solutions passent par le serveur après connexion : ils restent à lire dans un navigateur, avec le compte de la question 3.

## Vérifié

- `pytest bench/public` : **23 réussis** ; `bench/field` vert.
- Recoupement d'`itc_cost` avec les coûts publiés par OptHub, hors dépôt : **44 solutions** des impaires (jusqu'à 4 par instance, dont la meilleure), **0 écart**. Ce n'est pas le validateur officiel : OptHub ne valide pas ses solutions.
- Suite complète `pytest bench` : 871 réussis et 1 échec, `EngineTests::test_cbc`. Windows avait gardé `cbc.log` verrouillé pendant le nettoyage du dossier temporaire (WinError 32). Relancé seul, il passe. Aucun fichier du banc modifié.
- Aucune mesure, rien sur le serveur. Aucune instance publique, brute ou convertie, dans le dépôt (test `test_aucune_instance_publique_suivie_par_git`).
- **Non fait : les validateurs essayés à la main.** Compiler `validator.cc` (g++ de MSYS2 présent) puis l'exécuter sur `comp01` et une solution d'OptHub a été **refusé par le contrôle des permissions** de la session : un programme téléchargé ne s'exécute pas sans accord. Je n'ai pas contourné ce refus. KHE demande aussi `make`, absent de ce poste.

## Questions

| N° | Question | Proposition | Décide | État |
|---|---|---|---|---|
| E1-1 | Compiler et exécuter `validator.cc` et KHE 2.15 sur ce poste, pour l'essai à la main de l'étape 1 ? | oui : le chef autorise la commande dans la session (ou la lance lui-même), dans un dossier hors du dépôt ; sinon on le fera dans un conteneur Docker jetable | chef | ouverte |
| E1-2 | La source d'ITC 2007 devient OptHub (`.ectt`), QUB étant injoignable. On s'y tient ? | oui, avec la comparaison au `.ctt` de QUB si le site revient (question 17) | coordinateur | ouverte |
| E1-3 | Brouillons aux responsables : le chef les envoie-t-il ? | oui, depuis l'adresse du projet ; d'ici là, lier sans copier | chef | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan visé ; étape 1 commitée, sauf l'essai des validateurs (permission) ; étape 2 commitée sauf la confrontation au validateur** ; étapes 3 et 4 à faire.
- Chantier : aucun ouvert pour MOT-16.

## Reste à faire, dans l'ordre

1. Coordinateur : relire `5f9aa32d` et cette fiche, pousser la branche.
2. Chef : questions E1-1 et E1-3 ; compte d'ITC 2019 (question 3).
3. Essai à la main de `validator.cc` sur `comp01` et une solution publiée, puis de KHE sur une instance XHSTT.
4. Fin de l'étape 2 : confronter `itc_cost` au validateur sur les 7 solutions du noyau rangées hors du dépôt et sur celles d'OptHub (0 écart exigé).
5. Coordinateur : la couverture exacte de l'objectif UD2 dans le noyau (jours minimaux, cours isolés) ; MOT-16 ne touche pas le noyau.
6. Étape 3 (XHSTT) : lecteur, rapport de couverture des 25 instances (question 16 retenue).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-16a-jeux-publics" push -u origin feat/mot-16a-jeux-publics
```

Pas de PR vers `main` à cette étape : le banc n'y est pas encore (question 15).

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner. Tu reprends MOT-16a (benchmark public du solveur), étape 1 finie sauf l'essai
des validateurs, sur feat/mot-16a-jeux-publics, dossier ..\travaux-planner\mot-16a-jeux-publics.
Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le plan (git show
origin/etude/mot-16-benchmark-public:docs/conception/moteur-planification/mot-16-benchmark-public.md)
et cette fiche (docs/sessions/2026-12-05-feat-mot-16a-jeux-publics.md), puis ta boîte ..\boites\claude-2\.
Fait : manifeste (60 fichiers, 46 meilleures connues), telecharger.py, 16 tests ; instances hors du dépôt
dans ..\instances-publiques\ (itc2007\*.ectt impaires, xhstt\XHSTT-2014.zip, validateurs\).
Étape 2 aussi : cbctt lit le .ectt, poids_ud2 en option, solution officielle (efbdfcd5) ; mesures internes
hors dépôt dans ..\hors-depot\mot-16a\mesures-internes-2026-12-05\.
Reste : essai de validator.cc et de KHE (question E1-1, accord du chef), confrontation d'itc_cost au
validateur (0 écart exigé), puis étape 3 (XHSTT : lecteur et rapport de couverture).
Les paires d'ITC 2007 restent scellées jusqu'au verdict de MOT-14. Aucune instance publique dans le dépôt ;
aucune mesure sur le serveur ; commits locaux seulement, jamais de push ; suivi.md non modifié ;
fiche de session en fin de session.
```
