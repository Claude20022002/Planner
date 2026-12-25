# Session du 2026-12-25 · EDT-09 P2 · `feat/edt-09-p2-problemes`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session « problèmes » de VS Code |
| Chantier | EDT |
| Dossier de travail | `..\travaux-planner\edt-09-p2-problemes` |
| Dernier commit | `dda0b0635` |

## Objectif de la session

Lot P2 du studio de planification : calcul « À signaler » du serveur, sans IA (sections, comptes, détail par sous-groupe, corrections), sa route, et l'onglet Problèmes du site. P3 (onglet Modifier, « Recommandé ») viendra avec son propre plan, après la fusion de P2.

## Plan

[edt-09-p2-plan-travail.md](../conception/emploi-du-temps/edt-09-p2-plan-travail.md), visé par le coordinateur le 25 déc. à 12 h 36 (questions 1 à 13 comme proposé). Conditions : contrôleur à moi, deux lignes de routes et la ligne de `routes.declarees` en commits à part, relus par l'équipe 6 ; `suivi.js` exporté à part avec un test ; rien dans `api.js` ni `i18n/index.js`.

## Fait

- `4ad051c08` plan seul ; `23c72637f` visa du coordinateur.
- `3d2f51b68` `export` de `TOLERANCE_RETARD_HEURES` (`suivi.js`), avec un test qui la lit.
- `70523cd8f` étape 2, calcul pur : `seances.js`, `volumes.js`, `donnees.js`, `sections.js` et leurs tests.
- `78ea0da97` fusion de `main` (#682, `routes.declarees`).
- `b00ce74a9` étape 3 : `lectures.js`, `libelles.js`, `index.js`, `studioProblemesController.js`, tests unitaires.
- `6a6ddfeb5` les deux lignes de `studioPlanificationRoutes.js` (à part).
- `512061015` la ligne de `routes.declarees` (à part, à relire par l'équipe 6).
- `072e70499` étape 4 : textes fr, en, ar (`addResourceBundle`), `phrases.js`, `filtre.js`, `ignores.js` et leurs tests.
- `f2b98246f` composants de l'onglet, hook, appel ; parcours `studio-p2-problemes.spec.cjs` écrit (sauté tant que S2 ne l'a pas monté).
- `e99456768` fichier du module EDT.
- `dda0b0635` deux fichiers d'intégration, **pas encore lancés**.

## Vérifié

- Serveur, unitaires (`tests/planification-problemes`, cache Jest à moi, `--maxWorkers=2`) : **7 suites, 62 tests passés** ; avec `routes.declarees.test.js` : **8 suites, 71 tests passés**.
- Site, `node:test` (`problemes/*.test.js`) : **19 tests passés** (trois langues, six formes du pluriel arabe, stockage refusé).
- ESLint propre sur tous les fichiers ; `verifier-neutre` avant chaque commit ; esbuild résout tous les imports de l'onglet.
- **Mesure (question 13)**, calcul pur sur les écoles fictives du banc (`bench/studio/jeu-fictif.mjs`, script local non commité) : p95 21 ms (8 promotions), 33 ms (40), **42 ms (100 promotions, 2 100 séances)**, « pourquoi » compris ; réponse de 6 à 74 Kio. Le « pourquoi » reste dans le calcul (bien sous 1 s).
- **Poids de l'onglet (EP-19)** : 31,5 Ko minifié, **8,4 Ko gzip** (textes des trois langues compris).
- **Non vérifié** : `tests/integration/studioProblemes.test.js` et `studioProblemesDeuxEcoles.test.js`. Le verrou des tests est tenu depuis 13 h 14 (recette à l'émulateur), sept sessions attendent ; ma ligne « ATTEND depuis 14:17 » est dans `verrou-tests.txt`.

## Écarts au plan, à relire

1. **Identifiant d'un conflit** : par ressource et **par jour** (`conflit_salle:salle:12:2027-01-12`), pas par créneau : deux séances qui se chevauchent sur des créneaux différents restent un seul problème.
2. **« Pourquoi aucune place »** : `evaluerPose` créneau par créneau (refus comptés par code), au lieu d'`evaluerGrille` (asynchrone, faite pour le navigateur) ; même évaluateur unique.
3. **`periodes` (liste)** au lieu de `periode` : une semaine peut toucher plusieurs périodes.
4. **Tests d'intégration** sous `backend/tests/integration/` (seul dossier lu par `jest.integration.config.js`), pas sous `tests/planification-problemes/`.
5. **Chargement** : la région est `aria-busy` et le texte « Calcul des problèmes… » est visible, **sans** `role="status"` : la barre d'état du studio reste la seule zone `status` de la page (règle d'E2).
6. **Ignorés** : `sessionStorage`, clé `planner.studio.problemes.ignores.<compte>.<semaine>` (identifiants seulement). La déconnexion ne les efface pas : `oublierLotsDuStudio` ne connaît que `planner.studio.lot.` (fichier commun, pas à moi). À ajouter par S2, si le coordinateur le veut.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Les six écarts ci-dessus vous vont-ils ? | proposé : oui | au coordinateur |
| 2 | `dateValide` de `studioPlanificationController.js` (`/semaine`) lève une `RangeError` sur une date impossible au bon format (`2035-13-45`) : 500 au lieu de 400 ? | proposé : correctif court par la piste S, avec un test | au coordinateur, signalé aussi à l'équipe 6 |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 P2 → codé, tests unitaires verts, intégration à lancer, relecture de l'équipe 6 demandée (`boites\securite\2026-12-25-1436-edt-09-p2-route-problemes-a-relire.md`).
- Chantier EDT : après P2, P3 (plan à écrire après la fusion de P2) ; le montage de l'onglet est à S2.

## Reste à faire, dans l'ordre

1. Sous `travaux-planner\verrou-tests.txt`, un fichier à la fois, `--maxWorkers=2` : `studioProblemes.test.js`, puis `studioProblemesDeuxEcoles.test.js` ; corriger s'il le faut (un commit par correctif).
2. Verdict de l'équipe 6 sur `6a6ddfeb5` et `512061015`.
3. PR ouverte par le chef ; S2 monte l'onglet et retire la ligne `test.skip` du parcours.
4. P3 : plan à part, après la fusion de P2.

## Commandes pour le chef de projet

À lancer **après** le passage des deux tests d'intégration et le verdict de l'équipe 6 :

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-p2-problemes" push -u origin feat/edt-09-p2-problemes
gh pr create --repo Claude20022002/Planner --base main --head feat/edt-09-p2-problemes --title "EDT-09 P2 : « À signaler » du studio, route et onglet Problèmes" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09 P2 (onglet Problèmes du studio, calcul « À signaler » du serveur) du chantier EDT,
sur la branche feat/edt-09-p2-problemes, dans le dossier ..\travaux-planner\edt-09-p2-problemes.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/emploi-du-temps/edt-09-p2-plan-travail.md et cette fiche
(docs/sessions/2026-12-25-feat-edt-09-p2-problemes.md), puis ta boîte (boites\coordinateur\sortie, boites\securite).
Fait : étapes 1 à 4 du plan, commitées (dernier commit dda0b0635) ; 62 tests unitaires du serveur, 71 avec routes.declarees,
19 tests du site ; mesure p95 42 ms à 100 promotions.
Reste : lancer, sous travaux-planner\verrou-tests.txt, un fichier à la fois et --maxWorkers=2, avec un cache Jest à toi,
backend/tests/integration/studioProblemes.test.js puis studioProblemesDeuxEcoles.test.js ; corriger ; attendre le verdict
de l'équipe 6 sur 6a6ddfeb5 et 512061015 ; donner au chef les commandes de push et de PR. Le node_modules du serveur est une
jonction vers travaux-planner\mob-presentation\backend\node_modules (celui du dépôt principal n'a pas @aws-sdk/client-s3).
Questions en attente : les six écarts au plan et dateValide de /semaine (fiche, § Questions).
Règles : pas de code hors du plan validé ; questions avant toute supposition ; fichiers de 300 lignes au plus (200 pour un
contrôleur) ; verifier-neutre avant chaque commit ; fiche de session à jour, suivi.md non modifié ; jamais de git push ;
pas de co-auteur.
```
