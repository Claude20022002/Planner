# Session du 2026-12-24 · IAG-02 (étape 3, code) · `feat/iag-02-i3-cache`

| | |
|---|---|
| Fait par | Claude Code (Claude Opus 5.5), équipe « études et IA » de VS Code, suite de la session du plan |
| Chantier | IAG (avec EDT, bloc C) |
| Dossier de travail | `travaux-planner\iag-02-i3-cache` (depuis `origin/main` `f5e94ef6`, après la fusion de #657 puis de #666) |
| Dernier commit | celui de cette fiche ; code : (a) `5bdb2d7a`, (b) `37141e54`, (c) `88157580` |

## Objectif de la session

Coder l'étape 3 d'IAG-02 : le cache du jeu de données de l'assistant, en trois sous-étapes, (a), (b) et (c).

## Plan

- [Avenant de l'étape 3](../conception/ia/iag-02-etape-3-cache.md), **visé par le chef le 24 déc. vers 21 h 29, question 12 comprise**.
  - Il est sur `etude/iag-02-etape-3-cache` (PR #668), pas encore fusionné.
  - Question 6 (la borne de mémoire) tranchée par le chef à 22 h 39 : **12 entrées par école**. Commit `12c8fd2a` sur la branche du plan, pas encore poussé.
- [Plan parent](../conception/ia/iag-02-assistant-planification.md), § 4 et § 9.

## Fait

**`5bdb2d7a` · (a) sources et cohérence**
- `sourcesJeu.js` : les séances, relues ligne par ligne, et les sources à version. Elles reprennent les filtres et les attributs du studio.
- `sourcesReferentiel.js` : salles, trajets, événements, enseignants et disponibilités ; puis plages, paramètres et marges, relus à chaque usage.
- `assemblageJeu.js` : appelle `construireJeu` et `completerJeu` du studio, tels quels.
- `sourcesJeu.test.js` : le test des règles (q. 4).
- Test de cohérence : le jeu lu source par source est égal à `jeuCompletDeLaSemaine`.

**`37141e54` · (b) le cache**
- `cache.js`, en 181 lignes :
  - les versions sont lues avant toute lecture ;
  - une ligne datée des 2 dernières secondes est marquée « à revoir » ;
  - dépendances et portées ;
  - une lecture en cours est une promesse partagée ; une lecture qui échoue retire l'entrée ;
  - 12 entrées par école, 10 minutes sans usage ;
  - un balayeur, en `unref`.
- Isolation : une `WeakMap` sur l'objet contexte, lu par `contexteDeLaRequete()`, accesseur ajouté dans `contexte/etablissement.js` (+7 lignes).
- `cache.test.js` : 12 tests.

**`88157580` · (c) branchement et preuves**
- `tour.js` lit le jeu par `jeuParLeCache`.
- Les salles sont réduites à leurs champs dès la lecture. La portée par défaut de `Salle` joignait le campus et son nom, et l'entrée les gardait ; le test du contenu d'une entrée l'a trouvé.
- Scénarios d'intégration 1 à 10, et un fichier « deux écoles ».
- Test des lignes gelées en profondeur, proposé par l'équipe 6.
- Test « l'envoi au fournisseur est inchangé », dans `tour.test.js`.
- `.env.example`, `envois-sortants.md` et `IAG-ia.md` mis à jour.

**Hors du dépôt**
- Messages au coordinateur : #666 fusionnée ; relecture de l'isolation demandée.
- Rapport final déposé dans `boites\coordinateur\entree\`.

## Vérifié

**Tests unitaires**
- `tests/assistantPlanification`, `studio-planification`, `unit` et `utils` : **1 830 tests verts sur 1 830** (124 suites), après (c).
- Linter : rien à signaler sur les fichiers touchés.
- `verifier-sensible`, `verifier-neutre` et `verifier-ton` : rien à signaler. Aucune adresse IP.

**Tests d'intégration** (`DB_PORT=3313`, sous `verrou-tests.txt`, un fichier à la fois, verrou rendu à 23 h 06)
- `assistantPlanificationCache.test.js` : 18 tests sur 18.
- `assistantPlanificationCacheDeuxEcoles.test.js` : 2 sur 2.
- `assistantPlanification.test.js` (étape 2, avec le cache branché) : 6 sur 6.
- Deux échecs au premier passage, tous deux corrigés :
  - le défaut de `Salle`, dans le code ;
  - une attente fausse dans mon test : les plages d'une date sont toutes celles en vigueur, quel que soit leur jour.

**Mutations** : chacune fait échouer au moins un test, et le fichier a été restauré après chaque essai.

| Mutation | Test qui échoue |
|---|---|
| Lecture des co-enseignants faussée | cohérence : 2 tests sur 4 |
| `plages` passée en `version` | test des règles : 2 tests sur 5 |
| Comparaison des identifiants retirée | cache : 1 test |
| « À revoir » à 0 | cache : 1 test |
| Clé sans l'école | cache : 2 tests |
| `contexteCourant` à la place de l'accesseur | cache : 1 test |
| Promesse partagée retirée | cache : 1 test |
| Écriture dans `jeu.salles[0].equipements` | test gelé : `TypeError` |

**Mesure** (poste de développement, Node v22.23.4, données fictives seulement)

| Jeu | Séances | Entrée (JSON) | Lecture complète, studio / sources (p50) | Cache neuf | Usage sans modification (p50) | Usage après une modification (p50) | Lignes de version · sans version |
|---|---|---|---|---|---|---|---|
| Semaine fictive des tests | 2 | 3,3 Kio | 172 / 193 ms | 219 ms | 63 ms, 0 ligne lue | 67 ms, 1 séance relue | 32 · 11 |
| Même semaine grossie (≈ 100 promotions : 700 groupes, 250 salles, 800 disponibilités) | 2 102 | 991 Kio | 505 / 513 ms | 688 ms | **105 ms**, 0 ligne lue | **93 ms**, 1 séance relue | 3 882 · 11 |

Poids d'une entrée en mémoire, sur les écoles fictives du banc (`bench/studio/jeu-fictif.mjs`, avec le référentiel ajouté) :

| Étudiants | Mémoire par entrée |
|---|---|
| 480 | 55 Kio |
| 960 | 100 Kio |
| 4 800 | 420 Kio |
| 12 000 | 1,1 Mio |

Ce qu'on en retient :
- Les requêtes de version restent légères : environ 100 ms pour 3 900 lignes. L'invalidation explicite n'est pas nécessaire (q. 2).
- Les scripts de mesure sont restés hors du dépôt : un test temporaire et un script dans le dossier de travail, retirés.

**Pas lancé**
- La suite d'intégration entière ; elle est laissée à la CI.
- Les parcours, puisque l'étape ne touche aucun écran.
- La requête de la q. 8 sur le serveur, que le chef lance s'il le veut (voir les commandes).

## Écarts avec le plan

Chacun est réversible, à l'intérieur du module.

1. **Deux fichiers de plus que le § 5** : `sourcesReferentiel.js` et `assemblageJeu.js`. Sans eux, `sourcesJeu.js` faisait 315 lignes, au-dessus de 300. **Visé par le coordinateur** à 22 h 47.
2. **Côté tests** :
   - une aide commune, `helpers/semaineAssistant.js` ;
   - un fichier à part pour les deux écoles, sur le modèle du test du studio ;
   - le test « envoi inchangé » est dans `tour.test.js`, en unitaire. L'assistant reste ainsi éteint et aucune clé n'est posée dans un test d'intégration.
3. **Compteur** : il a un champ de plus, `lignesSansVersion`. Les sources sans horodatage y sont comptées à part (q. 4), ce qui permet d'écrire « zéro ligne lue » pour un usage sans modification.
4. **Mesure « jeu de la démonstration »** : remplacée par la semaine fictive grossie. `seed.js` ne crée aucune séance, et il lance ses propres migrations, avec un `process.exit` en cas d'échec.
5. **Une salle modifiée fait relire aussi `occupations`** : c'est voulu, ce sont les réservations et les examens, qui dépendent des salles.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 6 | borne de mémoire | chef, 22 h 39 : 12 entrées par école | réglée |
| 12 | isolation | chef, 21 h 29 : visée ; équipe 6 : « prête pour l'isolation », sur 37141e54 puis confirmé sur 88157580 (test gelé et salles réduites relus) | réglée |
| 8 | `updatedAt` des neuf tables sur le serveur | au chef, s'il veut lancer la requête en lecture seule (commandes ci-dessous) | facultative |
| — | écart 4 (mesure sans le jeu de la démonstration) | au chef, pour information ; une mesure sur une vraie école viendra avec l'essai de l'étape 4 s'il la demande (q. 10) | à lire |

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) :
  - IAG-02 étape 3 : **code fini** sur `feat/iag-02-i3-cache`, trois commits plus la fiche, **pas poussé** ;
  - le plan est #668, avec `12c8fd2a` à pousser.
- Chantier IAG : suit l'étape 4 (report et panneau minimal), d'après le plan parent.

## Reste à faire, dans l'ordre

1. Le coordinateur relit la branche (`relecture-branche`), puis le chef pousse :
   - `feat/iag-02-i3-cache` et sa PR ;
   - `etude/iag-02-etape-3-cache`, pour `12c8fd2a`.
2. Fusionner #668 (le plan), puis la PR du code, CI verte.
3. Facultatif : la requête de la q. 8 sur le serveur, par le chef.
4. Ménage, après la fusion :
   - supprimer `sauvegarde-avant-rebase-iag02` ;
   - retirer les dossiers `iag-02-i2-propositions-lot` et `iag-02-etape-3-cache` (jonctions de `node_modules` vérifiées d'abord : celle d'`iag-02-i3-cache` pointe vers `mob-presentation`).
5. L'étape 4 d'IAG-02 : un avenant à écrire et à faire viser avant tout code.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-i3-cache" push -u origin feat/iag-02-i3-cache
gh pr create --base main --head feat/iag-02-i3-cache --title "IAG-02 étape 3 : cache du jeu de données de l'assistant (client simulé)" --fill
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-etape-3-cache" push origin etude/iag-02-etape-3-cache
```

Question 8, facultative : une requête en lecture seule, à lancer par le chef dans la base de l'école, avec son accès habituel au serveur.

```sql
SELECT TABLE_NAME, DATA_TYPE, DATETIME_PRECISION FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'updatedAt'
  AND TABLE_NAME IN ('Affectations','Disponibilites','Salles','Groupes','Evenements','Enseignants','Creneaux','Cours','Filiere');
```

Résultat attendu : neuf lignes, en `datetime` à précision 0.

## Prompt de reprise

```text
Tu reprends IAG-02 étape 3 (le cache du jeu de données de l'assistant de planification) du chantier IAG,
sur la branche feat/iag-02-i3-cache, dans le dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-i3-cache.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan parent
docs/conception/ia/iag-02-assistant-planification.md, l'avenant docs/conception/ia/iag-02-etape-3-cache.md
(sur etude/iag-02-etape-3-cache, PR #668 ; visé par le chef le 24 déc. 21 h 29, q. 12 comprise ;
q. 6 = 12 entrées par école, 22 h 39, commit 12c8fd2a pas encore poussé) et cette fiche
(docs/sessions/2026-12-24-feat-iag-02-i3-cache.md).
Fait : (a) 5bdb2d7a sources et cohérence, (b) 37141e54 cache, (c) 88157580 branchement dans tour.js,
scénarios d'intégration, documents. 1 830 tests unitaires et 26 d'intégration verts (DB_PORT=3313).
Équipe 6 : isolation « prête », confirmée sur 88157580. Écart de structure (deux fichiers de plus) visé par le coordinateur.
Reste : relecture du coordinateur, push par le chef, PR, fusion de #668 puis de la PR du code ;
q. 8 facultative (requête dans la fiche) ; ménage des dossiers après la fusion ; puis l'avenant de l'étape 4.
Règles : pas de code hors du plan validé ; client simulé seulement, ASSISTANT_PLANIFICATION_ACTIF=non partout,
aucune clé sur le poste ; aucun fichier du studio modifié ; tests lourds sous travaux-planner\verrou-tests.txt,
DB_PORT=3313, une suite à la fois ; pas de npm install ni de conteneur ; questions avant toute supposition ;
git add fichier par fichier, aucun co-auteur ; suivi.md non modifié ; jamais de git push.
```
