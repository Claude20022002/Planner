# Session du 2026-12-24 · IAG-02 (étape 3, plan) · `etude/iag-02-etape-3-cache`

| | |
|---|---|
| Fait par | Claude Code (Claude Opus 5.5), équipe « études et IA » de VS Code, suite de la session de l'étape 2 |
| Chantier | IAG (avec EDT, bloc C) |
| Dossier de travail | `travaux-planner\iag-02-etape-3-cache` (depuis `origin/main` `660bb6a5`) |
| Dernier commit | celui de cette fiche ; plan `265785d6`, réponses du chef `8f830ce2` |

## Objectif de la session

1. Reprendre l'étape 2 (#666) après le push du coordinateur.
2. Écrire le plan de l'étape 3, le cache du jeu de données de l'assistant, d'après le plan parent.

## Plan

- [Avenant de l'étape 3](../conception/ia/iag-02-etape-3-cache.md), **à viser**.
- [Plan parent](../conception/ia/iag-02-assistant-planification.md) : § 4 « Le cache », § 8, § 9 (étape 3).

## Fait

**État de #666 (étape 2)**
- La PR est ouverte, poussée par le coordinateur ; la tête distante est celle de la branche locale (`2babda09`). Elle peut être fusionnée sans conflit, mais elle attend la revue exigée par la règle de `main`.
- La CI est verte, sauf « CodeQL » : l'alerte 287 (`js/missing-rate-limiting`, `assistantPlanificationRoutes.js:13`) est un **faux positif**.
  - Le limiteur global s'applique à tout `/api` (`app.js:172`), avant le montage de la route (`app.js:230`).
  - L'alerte 274, sur le studio, est le même cas ; elle a déjà été écartée.
- Le code est inchangé. Écarter l'alerte revient au coordinateur ou au chef.

**`265785d6`** : avenant de l'étape 3. Ce qu'il retient :
- une entrée par (école, semaine) ;
- les lignes brutes de chaque source sont gardées, avec leur version ;
- les séances sont relues ligne par ligne ;
- les autres sources sont relues en entier quand l'empreinte de leur liste `(identifiant, updatedAt)` change ;
- les sources sans horodatage sont relues à chaque usage ;
- l'assemblage se fait par `construireJeu` et `completerJeu` du studio, réutilisés tels quels ;
- un test de cohérence compare le jeu du cache à `jeuCompletDeLaSemaine` ;
- une marque « à revoir » couvre les écritures faites dans la même seconde ;
- une seule lecture est faite pour deux demandes simultanées ;
- la borne, la durée et l'isolation passent par une `WeakMap` sur le contexte de l'école ;
- il n'y a aucune migration et aucun fichier du studio n'est touché.

**`8f830ce2`** : réponses du chef aux questions 1, 2, 4 et 8.

**Commit suivant** : réponses du coordinateur (18 h 58), et sa remarque sur la q. 12, intégrée.
- « Hors contexte, rien en cache » doit passer par un accesseur sans repli (`stockage.getStore()`), et non par `contexteCourant()`, qui retombe sur l'école par défaut quand le mode strict est éteint. Vérifié dans `backend/contexte/etablissement.js`.
- `contexte/etablissement.js` est donc ajouté aux fichiers modifiés (+ 4 lignes).
- Un test hors contexte, mode strict éteint, est ajouté, avec une mutation qui le fait mordre.

**Hors du dépôt** : rapport déposé dans `boites\coordinateur\entree\2026-12-24-1849-iag-02-etape-3-plan-et-codeql-666.md`. La session du coordinateur n'était plus dans la liste des sessions.

## Vérifié

**Faits du code cités dans le plan**, lus le 24 déc. :
- `updatedAt` est présent dans le schéma de base pour les séances, disponibilités, salles, groupes, événements, enseignants, créneaux, cours et filières. C'est un `datetime` précis à la seconde.
- `ContrainteDeclaree` et `ValeurParametre` n'ont pas d'horodatage. Les autres modèles lus par le jeu en ont : réservations, sessions d'examen et leurs liaisons, enseignements et leurs liaisons, composantes, trajets, périodes.
- Les services et contrôleurs n'écrivent ni `UPDATE` brut ni `silent: true`.

**Contrôles**
- `verifier-sensible`, `verifier-neutre` et `verifier-ton` : propres.
- Aucune adresse IP.

**Pas lancé** : aucun test, puisque la session n'a pas écrit de code.

## Écarts avec le plan parent

Chacun est tranché par le chef à 18 h 47, comme proposé.
- **Clé** : (école, semaine) au lieu de (école, filière, semaine). Le jeu du studio couvre déjà toute l'école.
- **Invalidation** : la version est vérifiée à chaque usage, au lieu d'une invalidation à chaque écriture. Ainsi, ni `lots.js` ni les contrôleurs ne sont touchés.
- **Sources sans `updatedAt`** : relues à chaque usage, sans migration.
- **`updatedAt` « sur une base réelle »** : confirmé dans le dépôt et sur la base de test. Pour le serveur, une requête en lecture seule sur `information_schema`, que le chef lance s'il le veut.
- **`perimetre.js`** : reporté. C'est la question 9, au coordinateur.

## Questions

| N° | Question | De qui | État |
|---|---|---|---|
| 1, 2, 4, 8 | clé, invalidation, sources sans date, base réelle | chef | **réglées** (18 h 47, comme proposé) |
| 3, 5, 7, 9, 10, 11 | questions de structure du plan | coordinateur | **réglées** (18 h 58, comme proposé) |
| 12 | isolation entre écoles (`WeakMap` sur le contexte, accesseur sans repli) | coordinateur : avis favorable, remarque intégrée ; **chef : visée** (21 h 29) ; relecture de l'isolation par l'équipe 6 sur la branche du code | **réglée** |
| 6 | chiffre de la borne de mémoire | chef, après la mesure de (a) | plus tard |
| — | visa du plan entier (il touche l'isolation entre écoles, EP-12) | chef | **visé** (24 déc., 21 h 29) |
| — | alerte CodeQL 287 de #666 (faux positif, vérifié par le coordinateur) | chef : le coordinateur propose de fusionner #657 (exclusion de la règle) avant #666 | en attente |

## État laissé

- **IAG-02 étape 2** : #666 ouverte, CI verte sauf l'alerte CodeQL (faux positif), en attente de revue et de fusion.
- **IAG-02 étape 3** : plan sur `etude/iag-02-etape-3-cache`, PR #668. **Plan visé par le chef le 24 déc. vers 21 h 29, question 12 comprise** (`decisions.md` à reporter par le coordinateur). Reste la q. 6, après la mesure de (a).
- `suivi.md` n'est pas modifié ; c'est le coordinateur qui le reporte.

## Reste à faire, dans l'ordre

1. Le chef pousse le visa sur #668 et la fusionne ; le coordinateur reporte le visa dans `decisions.md`.
2. L'équipe 6 relit l'isolation sur la branche du code, à la fin de (b).
3. Fusion de #657 (exclusion de la règle CodeQL), puis de #666.
4. Code de l'étape 3, sur `feat/iag-02-i3-cache` depuis `main` :
   - (a) sources, cohérence et mesure ; le chiffre de la borne va au chef ;
   - (b) le cache ;
   - (c) le branchement dans `tour.js`, les tests d'intégration et les documents.
5. Après la fusion de #666 :
   - supprimer `sauvegarde-avant-rebase-iag02` ;
   - supprimer le dossier `iag-02-i2-propositions-lot`, après avoir vérifié les jonctions de `node_modules`.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-etape-3-cache" push origin etude/iag-02-etape-3-cache
gh pr edit 668 --title "IAG-02 étape 3 (avenant, visé par le chef le 24 déc.) : le cache du jeu de données de l'assistant"
```

## Prompt de reprise

```text
Tu reprends IAG-02 étape 3 (le cache du jeu de données de l'assistant de planification) du chantier IAG,
sur la branche etude/iag-02-etape-3-cache, dans le dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-etape-3-cache.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan parent
docs/conception/ia/iag-02-assistant-planification.md, l'avenant docs/conception/ia/iag-02-etape-3-cache.md
et cette fiche (docs/sessions/2026-12-24-etude-iag-02-etape-3-cache.md).
Fait : plan 265785d6, réponses du chef 8f830ce2 (questions 1, 2, 4, 8 comme proposé, 24 déc. 18 h 47).
L'étape 2 est la PR #666 (ouverte ; alerte CodeQL 287 = faux positif, limiteur global app.js:172).
PR du plan : #668. Questions 3, 5, 7, 9, 10, 11 visées par le coordinateur (18 h 58).
Plan entier visé par le chef le 24 déc. vers 21 h 29, question 12 comprise ; l'équipe 6 relira l'isolation
sur la branche du code. En attente : fusion de #657 puis de #666 avant tout code (le code modifie tour.js).
Ensuite : code sur feat/iag-02-i3-cache depuis main, sous-étapes (a), (b), (c) du § 9 de l'avenant ;
le chiffre de la borne (q. 6) va au chef après la mesure de (a), avant (b).
Règles : pas de code avant le visa ; client simulé seulement, ASSISTANT_PLANIFICATION_ACTIF=non partout,
aucune clé sur le poste ; aucun fichier du studio modifié ; tests lourds sous travaux-planner\verrou-tests.txt,
DB_PORT=3313, une suite à la fois ; pas de npm install ni de conteneur ; questions avant toute supposition ;
git add fichier par fichier, aucun co-auteur ; suivi.md non modifié ; jamais de git push.
```
