# Session du 24 décembre 2026, soir · QUA-19 et EXP-08 · équipe 6 (sécurité)

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session « QUA-19 et EXP-08, sécurité Planner », VS Code |
| Chantier | QUA (sécurité, hors chantier) ; EXP-08 (bloc A) |
| Dossier de travail | `..\travaux-planner\qua-19-limite-corps-json` |
| Dernier commit | cette fiche, sur `fix/qua-19-limite-corps-json` (au-dessus de `b646f8f0`, base `aeb497e1`) |

Reprise de l'équipe 6 à 22 h 29, avec le prompt de la [fiche de l'après-midi](2026-12-24-fix-qua-19-durcissement-serveur.md). Le chef a dit à 22 h 33 que cette session continue : l'autre session de l'équipe 6 n'était plus ouverte. Le détail des constats reste dans `travaux-planner\boites\securite\` (note `2026-12-24-2233-decisions-chef-soir.md`).

## Objectif de la session

Faire le point des PR de sécurité, faire trancher les questions en attente, fusionner les PR sur l'exception du chef, vérifier la fermeture de l'alerte des cookies ; puis, sur consigne du coordinateur (22 h 47), le plan court de la limite des corps JSON et une relecture d'isolation d'IAG-02 étape 3.

## Plan

- [Plan court de la limite des corps JSON](../conception/qualite/fix-qua-19-limite-corps-json.md), **visé par le chef le 24 déc. à 23 h 28** (propositions 1 à 6 acceptées ; la limite de la question 1 reste soumise à la mesure du § 5).
- Plan d'EXP-08 (`doc/exp-08-plan-intrusion`) : question 3 complétée par le chef.

## Décisions du chef (24 déc.)

| Heure | Décision |
|---|---|
| 22 h 33 | Cette session continue l'équipe 6. |
| 22 h 33 | Strix : `--max-budget` de 10 $ pour le seul premier passage, revu ensuite d'après sa consommation (`a9e28c75`, poussé). |
| 22 h 33 | Limite des corps JSON : tâche ouverte, plan court d'abord (confiée par le coordinateur à 22 h 47). |
| 22 h 33 | Confiance du relais intermédiaire du serveur : à inscrire au plan de durcissement du serveur, avec Traefik, après la recette du lot 3 (détail dans la boîte). |
| 22 h 33 | Alerte CodeQL n° 286 de #665 rejetée comme faux positif (plan des cookies, § 12). |
| avant 22 h 39 | **Exception** à « sans `--admin` » pour #663, #664, #665 et #642 : une à une, CI verte. |
| 23 h 28 | Visa du plan de la limite des corps JSON ; retrait des quatre dossiers de travail. |
| 23 h 52 | Visa de l'avenant A1 à A4 du plan des corps JSON (§ 9) : 1 Mo général, 10 Mo pour les cinq imports, 2 Mo pour les projets, plafond de 1 000 lignes pour l'import de comptes. |

## Fait

- Fusions en squash avec `--admin`, tête vérifiée (`--match-head-commit`), contrôles requis verts : #663 (`895c6ff4`, 22 h 39), #664 (`d4ee86f0`, 22 h 40), #665 (`02f343ce`, 23 h 17), #642 (`aeb497e1`, 23 h 26).
- Avant la première fusion, simulation des quatre squash dans l'ordre (`git merge-tree`) : aucun conflit. Avant #642, nouvelle simulation sur le `main` du moment (#667 et #670 entrés) : aucun conflit, et les deux relais Nginx combinés gardent l'en-tête de #663 et les libellés de #642.
- `fix/qua-19-limite-corps-json` : `e7de5a1e` (plan), `1efef5cc` (visa, repères sur `main`), puis cette fiche ; branche replacée sur `aeb497e1` (jamais poussée).
- Relecture de l'isolation de `feat/iag-02-i3-cache` (`37141e54`, puis `88157580`) : **prête**, rendue à la session de l'étape 3. Le test des lignes gelées que j'avais proposé est fait par elle (`88157580`), et elle a réduit les salles à leurs champs.
- Relecture de sécurité de #671 (ADM-01 lot d, `7aa8a94f`), confiée par le coordinateur à 23 h 50 : **conforme**, avec une recommandation (R1 : refuser par un test toute règle vide de `DROITS_PAGES`). Verdict dans `boites\securite\2026-12-24-2353-verdict-671-adm-01d.md`.
- Mesure du § 5 : `bench/qua-19/mesurer-corps.mjs` (`a742c8ee`), lancée hors ligne ; résultat et avenant au § 9 du plan.
- Code de la limite des corps JSON (25 déc., après la relecture et le push du coordinateur à 0 h 45) : `46b18273` (tests d'abord : `tests/middleware/lecteursCorps.test.js`, `tests/utils/limiteCorpsApp.test.js`, `tests/utils/importComptesPlafond.test.js`), puis `b646f8f0` : `middleware/limitesCorps.js` et `middleware/lecteursCorps.js` (1 Mo, 100 Ko pour les formulaires, 10 Mo pour les cinq imports en POST, 2 Mo pour les projets), le 413 `CORPS_TROP_GRAND` en français dans `errorHandler.js`, le validateur de l'avatar à `LIMITE_JSON`, le plafond de 1 000 lignes sur `/api/users/import` et `quotaLecture.test.js` qui reconnaît le lecteur par les constantes. `app.js` passe de 310 à 306 lignes.
- Dossiers retirés : `qua-19-en-tete-hote`, `qua-19-portees-ecole`, `qua-19-lecture-cookies`, `qua-19-durcissement-serveur`. Leurs jonctions `backend\node_modules` ont été ôtées d'abord ; leur cible `mob-presentation\backend\node_modules` est intacte (438 entrées avant et après).

## Vérifié

- #664 : le travail en échec a été relancé à 19 h 19 (2e passage), vert. La question 4 de la fiche de l'après-midi est fermée.
- **Alerte CodeQL n° 260 (lecteur des cookies, `main`) : `fixed` à 23 h 20**, au passage de CodeQL qui a suivi la fusion de #665.
- `verifier-neutre` passe sur les commits de la branche.
- Limite des corps JSON : avant le correctif, `lecteursCorps.test.js` échoue (module absent), `limiteCorpsApp.test.js` reçoit 400 au lieu de 413 et l'import de 1 001 comptes passe (201) ; après, les trois suites passent (18 tests) et `quotaLecture.test.js` passe (2 sur 2). Unitaires du serveur : **148 suites, 2 027 tests sur 2 027**. ESLint : aucune erreur (l'avertissement de longueur de `validationMiddleware.js` existait déjà). Tests d'intégration non lancés : la CI les jouera ; aucun ne dépend de l'ancienne limite (les « 10mb » trouvés sont des octets d'image et des identifiants).
- CI de `main` : passage complet vert sur `f7d75801` (#673) le 25 déc. à 0 h 40, images publiées ; les passages sur `aeb497e1`, `32700bd0` et `4bafc75f` avaient été annulés par les commits suivants.
- CI de `main` sur `aeb497e1` (combinaison des quatre PR, jamais testée telle quelle) : à 23 h 30, 11 contrôles verts, « Test Backend » et « Parcours de démonstration » en cours. **À relire au début de la session suivante.**

## Écarts avec le plan

- Code de la limite JSON : les constantes vivent dans un module à part, `middleware/limitesCorps.js`, et non dans `lecteursCorps.js` (§ 4). Les tests et le validateur les lisent ainsi sans créer de lecteur Express, ce dont `quotaLecture.test.js` a besoin (il observe la création des lecteurs).

- Mesure du § 5 du plan JSON, pour l'avatar : le dépôt n'a pas d'encodeur JPEG, et le plan exclut toute dépendance. Je propose donc une borne calculée (image de 300 × 300 px non compressée, soit 270 000 octets, puis en base64) au lieu d'une vraie image. Un JPEG de cette taille est toujours plus petit. Voir la question 1.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Mesure du plan JSON, avatar : borne calculée au lieu d'une image encodée | borne calculée, écrite à côté du résultat | **acceptée** (chef, 24 déc. soir) |
| 3 | Avenant A1 à A4 du plan JSON (§ 9) : 1 Mo général, 10 Mo pour les cinq imports, 2 Mo pour les projets, plafond de 1 000 lignes pour l'import de comptes | celle du § 9 | **visé** (chef, 23 h 52) |
| 2 | Mesure du plan JSON : champs sans longueur maximale dans le code (équipements d'une salle, textes d'une question de quiz, champs d'un projet de filière) | prendre la longueur de la colonne en base quand elle existe (`VARCHAR(255)` par défaut) ; pour une liste ou un `TEXT` sans borne, une valeur haute écrite dans le script et affichée avec le résultat : 20 équipements de 255 caractères ; énoncé et explication de 5 000 caractères, 8 choix de 1 000 | **acceptée** (chef, 24 déc. soir) |

## État laissé

- État des fonctions, pour `suivi.md` (le prochain coordinateur le reporte) :
  - QUA-19, durcissement du serveur : **#642 fusionnée** (lots 1a à 5) ; mise en production à faire (production à `61fde397`), puis recette du lot 3 et vérification du profil SMTP (lot 1b) ;
  - QUA-19, correctifs courts : **#663, #664, #665 fusionnées** ; alerte des cookies fermée ;
  - QUA-19, limite des corps JSON : plan visé (23 h 28) ; mesure du § 5 faite (`a742c8ee`, `bench/qua-19/mesurer-corps.mjs`) ; avenant A1 à A4 (§ 9) visé à 23 h 52 ; **code fait** (`46b18273`, `b646f8f0`), à relire par le coordinateur, puis PR, fusion à une fenêtre (13 h ou 20 h) et mise en production ;
  - EXP-08 : plan complet (plafond de Strix fixé) ; attend E3.
- Sur GitHub : `doc/exp-08-plan-intrusion` (`a9e28c75`) et l'avenant `0f51545b` sont poussés ; `fix/qua-19-limite-corps-json` ne l'est pas.
- Dossiers QUA-19 encore présents et non touchés ce soir : `fix-qua-19-nettoyage-textes` (#658 fusionnée), `qua-19-audit-securite`, `qua-19-codeql-faux-positifs` (#657 fusionnée), `qua-19-garde-mobile`, `qua-19-lot-b`, `qua-19-lot-c`, `qua-19-lots-3-5`. Leur ménage reste à proposer au chef, jonctions d'abord.

## Reste à faire, dans l'ordre

1. Relire la CI de `main` sur `aeb497e1` ; en cas de rouge, trouver si la combinaison des PR en est la cause.
2. ~~Plan JSON, code~~ fait (`b646f8f0`) ; reste la relecture, la PR « Limite de taille des corps JSON », la CI et la fusion. Pour mémoire : d'abord les tests rouges (§ 6, et le plafond de 1 000 lignes de l'import de comptes), puis `backend/middleware/lecteursCorps.js` (1 Mo, 100 Ko pour les formulaires, 10 Mo pour les cinq imports montés avant le lecteur général, 2 Mo pour les projets), le 413 en français et le validateur de l'avatar. `app.js` ne grossit pas.
3. Mission suivante de l'équipe 6 : `routes.declarees` d'ADM-01, dans une session neuve (accord du coordinateur, question au chef).
4. Après la mise en production (par le chef) : recette du lot 3 « deux adresses, deux compteurs » sur le serveur, en lecture seule et avec l'accord du chef dans la session.
5. EXP-08, quand E3 est fusionnée.
6. Plan de durcissement du serveur (relais intermédiaire, Traefik) : sur consigne.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\qua-19-limite-corps-json" push -u origin fix/qua-19-limite-corps-json
```

## Prompt de reprise

```text
Tu reprends l'équipe 6, sécurité de Planner (QUA-19 et EXP-08).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, puis cette fiche
(docs/sessions/2026-12-24-fix-qua-19-limite-corps-json.md, sur fix/qua-19-limite-corps-json,
dossier travaux-planner\qua-19-limite-corps-json) et le plan visé
docs/conception/qualite/fix-qua-19-limite-corps-json.md ; puis la note
travaux-planner\boites\securite\2026-12-24-2233-decisions-chef-soir.md.
Fait : #663, #664, #665 et #642 fusionnées (exception --admin du chef, 24 déc.) ; alerte CodeQL
des cookies fermée ; plan de la limite des corps JSON visé (23 h 28, avenant 23 h 52) ; plafond de
Strix fixé (10 $) ; #671 relue, conforme.
Ensuite : le code de la limite des corps JSON est fait (46b18273, b646f8f0) ; répondre à la relecture
du coordinateur, puis suivre la CI de la PR. La mission suivante, routes.declarees, se fait dans une
session neuve.
Ne prends rien d'autre sans consigne du coordinateur.
Règles : pas de code hors du plan visé ; aucun détail d'une faille ouverte hors de
travaux-planner\boites\securite\ ; serveur en lecture seule, après accord du chef dans ta
session ; Strix jamais contre la production ; suivi.md non modifié ; jamais de git push ;
aucune fusion sans consigne explicite du chef ; aucun co-auteur dans les commits.
```
