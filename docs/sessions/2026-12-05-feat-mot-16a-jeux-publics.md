# Session du 2026-12-05 · MOT-16a, étape 1 · `feat/mot-16a-jeux-publics`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement) |
| Chantier | MOT, hors chantier (plan seulement jusqu'au 5 déc. ; étape 1 lancée sur la demande du chef) |
| Dossier de travail | `..\travaux-planner\mot-16a-jeux-publics`, depuis `origin/etude/mot-14-banc-solveur` `32e96192` (question 15) |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; code : `5f9aa32d` |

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

## Ce que la relecture des sources a établi (5 déc., 15 h 30 à 15 h 45)

- **ITC 2007** : QUB toujours injoignable. La source retenue est **OptHub** (Udine), qui sert les `.ectt` sans compte ; le `.ctt` n'y existe plus. Sur les 11 impaires, le `.ectt` donne **les mêmes cours, cursus et indisponibilités** que nos `.ctt` locaux. Il n'ajoute qu'une section `ROOM_CONSTRAINTS` et un champ par cours et par salle (salles préfixées `r`). **Conséquence pour l'étape 2** : `cbctt.py` doit lire le `.ectt` (ou une conversion en mémoire) ; UD2 ignore `ROOM_CONSTRAINTS`.
- **`validator.cc`** de `potassco/teaspoon` (commit `bf332c16`, SHA-256 `6dd906a4…`) : en-tête v1.0 de 2008, mais il **lit le format `.ectt`**. En UD2, il compte capacité + 5 × jours minimaux + 2 × cours isolés + stabilité de salle, et ne compte pas les contraintes de salle (seulement en UD3 et UD4).
- **Meilleures connues d'ITC 2007**, relues sur OptHub : `comp05` **283** (solution du 19 juil. 2022) et `comp12` **289** (20 févr. 2026). Les 19 autres sont égales à `cbctt.py`. Les noms des fichiers de solution d'OptHub contiennent les adresses électroniques des auteurs : ni ces noms ni ces adresses n'entrent au manifeste.
- **XHSTT-2014** : archive `XHSTT-2014.zip`, sans compte ; tableau `overview.html` relu cellule par cellule (25 lignes). Un coût « 12.2330 » se lit 12 d'infaisabilité et 2 330 d'objectif ; le manifeste garde le texte publié et sa lecture.
- **ITC 2019** : les 36 noms et leurs groupes sont relus dans le `bundle.js` du site (test 6, early 10, middle 10, late 10). Les adresses des fichiers et le tableau des meilleures solutions passent par le serveur après connexion : ils restent à lire dans un navigateur, avec le compte de la question 3.

## Vérifié

- `pytest bench/public` : **16 réussis**.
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

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan visé ; étape 1 commitée, sauf l'essai des validateurs (permission)** ; étapes 2 à 4 à faire.
- Chantier : aucun ouvert pour MOT-16.

## Reste à faire, dans l'ordre

1. Coordinateur : relire `5f9aa32d` et cette fiche, pousser la branche.
2. Chef : questions E1-1 et E1-3 ; compte d'ITC 2019 (question 3).
3. Essai à la main de `validator.cc` sur `comp01` et une solution publiée, puis de KHE sur une instance XHSTT.
4. Étape 2 (ITC 2007) : `cbctt.py` lit le `.ectt`, poids alignés, écriture de la solution officielle, confrontation d'`itc_cost` au validateur ; mesures sur les impaires seulement, sur le poste.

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
Reste : essai à la main de validator.cc et de KHE (question E1-1, accord du chef), puis étape 2 (ITC 2007 :
lecture du .ectt, poids alignés, retour au format officiel, confrontation au validateur, impaires seulement).
Les paires d'ITC 2007 restent scellées jusqu'au verdict de MOT-14. Aucune instance publique dans le dépôt ;
aucune mesure sur le serveur ; commits locaux seulement, jamais de push ; suivi.md non modifié ;
fiche de session en fin de session.
```
