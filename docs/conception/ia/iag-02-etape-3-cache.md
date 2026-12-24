# IAG-02 · Étape 3 (avenant) : le cache du jeu de données de l'assistant — conception

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · bloc C (la planification et son studio) |
| Plan parent | [IAG-02](iag-02-assistant-planification.md), visé par le chef le 21 déc. 2026 ; étape 3 de son § 9 (renuméroté par l'[avenant de l'étape 2](iag-02-etape-2-propositions-lot.md), visé le 24 déc.) |
| Branche | `etude/iag-02-etape-3-cache` (plan) ; code sur `feat/iag-02-i3-cache` après le visa **et** après la fusion de #666 (étape 2), dont il modifie `tour.js` |
| Rédigé par | Claude Code, équipe « études et IA » de VS Code, le 2026-12-24 vers 18 h 45 |
| Taille | M (serveur seul, aucune migration) |
| **Validé** | **Visé par le chef le 24 déc. vers 21 h 29, question 12 comprise** (le plan entier). **Questions 1, 2, 4 et 8 tranchées par le chef le 24 déc. vers 18 h 47** (outil de questions), comme proposé. **Questions 3, 5, 7, 9, 10 et 11 visées par le coordinateur le 24 déc. vers 18 h 58**, comme proposé ; **q. 12** : avis favorable du coordinateur, avec une remarque intégrée (accesseur sans repli), et elle part au chef avec le visa du plan entier, puisqu'elle touche l'isolation entre écoles (EP-12) ; l'équipe 6 relira l'isolation, sur la branche du code. **Q. 6 (borne) tranchée par le chef le 24 déc. vers 22 h 39 : 12 entrées par école**, après la mesure de (a) |

## 1. Objet et critère de « terminé »

**Objet.** L'assistant lit aujourd'hui le jeu complet de chaque semaine touchée **en entier, à chaque message** (`tour.js`, `lecteurDeJeux` → `jeuCompletDeLaSemaine`). Cette étape met ce jeu dans un **cache en mémoire du serveur**, **ne relit que ce qui a changé**, et le prouve par un compteur de lignes lues. Le jeu servi par le cache est **le même, champ pour champ**, que celui que `jeuCompletDeLaSemaine` lirait au même instant. Le client d'IA reste simulé. Rien ne part en plus chez le fournisseur : le cache ne sert qu'au calcul sur le serveur.

Ce que cette étape **ne fait pas** :
- elle ne lit pas plusieurs filières « en un tour » (`perimetre.js`, q. 9) ;
- elle n'ajoute ni le report ni le panneau ;
- elle ne change rien au studio : ses écrans et sa route du lot lisent toujours la base directement (q. 11) ;
- elle n'ajoute ni table ni migration.

**Terminé quand** (chaque point a son test, § 8) :

1. une deuxième lecture de la même semaine, sans modification entre les deux, ne lit **aucune ligne** du jeu (le compteur l'affiche ; seules les requêtes de version tournent) ;
2. une séance modifiée fait relire **cette seule séance** ;
3. une séance qui sort du jeu disparaît de l'entrée : supprimée, passée à un statut non actif, ou déplacée hors de la semaine. Cela vaut aussi quand une autre séance est créée entre-temps (le nombre reste le même) ;
4. une disponibilité supprimée, une salle modifiée, un effectif changé ou un événement ajouté font relire **la source touchée seulement** ;
5. une source sans `updatedAt` est relue à chaque usage (q. 4), et un test vérifie que chaque source suit l'une des deux règles ;
6. une ligne écrite deux fois dans la même seconde n'est jamais servie périmée (q. 5) ;
7. après chaque scénario des points 1 à 6, **le jeu du cache est égal** à `jeuCompletDeLaSemaine(lundi)` (test de cohérence, q. 3) ;
8. deux écoles servies par le même processus ne voient jamais l'entrée l'une de l'autre ;
9. deux demandes simultanées sur la même semaine ne font **qu'une** lecture ;
10. une entrée inutilisée pendant la durée réglée sort ; au-delà de la borne, la moins récemment utilisée sort ;
11. une entrée ne contient ni nom, ni coordonnée, ni texte libre : elle est faite des mêmes champs que le jeu du studio, plus `updatedAt` ;
12. le cache ne passe dans **aucun envoi** au fournisseur (client simulé) ;
13. la **mesure** du poids d'une entrée et de la durée d'une lecture, avec et sans cache, est écrite dans la PR.

## 2. Ce qui existe

Lu sur `origin/main` (`660bb6a5`) et sur `feat/iag-02-i2-propositions-lot` (`2babda09`, #666) le 24 déc.

| Fait | Preuve |
|---|---|
| Le jeu complet couvre **une semaine de toute l'école**, toutes filières confondues. Il n'existe pas de jeu « par filière » | `backend/services/planning/studio/semaine.js:118`, `jeuComplet.js:52` |
| Il assemble une vingtaine de lectures : séances actives de la semaine (avec `updatedAt`), créneaux, groupes, horaires (Ramadan), réservations et examens (deux lectures par jour), périodes, enseignements et co-enseignants, effectifs, composantes, cours, salles, trajets, paramètres d'heures, événements bloquants, contraintes déclarées, marges de capacité par date, enseignants, disponibilités et vœux | `semaine.js:118-160`, `jeuComplet.js:52-80`, `semaineRegles.js:31`, `semainePersonnes.js:15` |
| L'assemblage est fait par **deux fonctions pures exportées** : `construireJeu` et `completerJeu` | `semaine.js:51`, `jeuComplet.js:21` |
| Le jeu contient `aujourdhui` (date du jour à l'école), qui change à minuit sans écriture | `semaineRegles.js:63` |
| L'assistant lit le jeu une fois par semaine **pour une requête**, après l'appel au fournisseur, puis l'oublie | `tour.js:63-71` (#666) |
| `updatedAt` existe sur `Affectations`, `Disponibilites`, `Salles`, `Groupes`, `Evenements`, `Enseignants`, `Creneaux`, `Cours` et `Filiere` dans le schéma de base. C'est un `datetime` **précis à la seconde** | `backend/migrations/sql/0001-baseline.sql:17` et suivantes |
| **Sans horodatage, parmi les sources du jeu** : `ContrainteDeclaree` (plages déclarées) et `ValeurParametre` (paramètres d'heures et marges de capacité, lus avec `VersionParametres`). Les autres modèles lus sont horodatés : réservations et participants, sessions d'examen, leurs salles, leurs groupes et leurs surveillances, enseignements et leurs groupes, co-enseignants, composantes, trajets, périodes | `timestamps: false` dans `backend/models/ContrainteDeclaree.js` et `ValeurParametre.js` ; aucun dans les autres, lu le 24 déc. |
| Les services et contrôleurs n'écrivent aucun `UPDATE` brut sur les séances ni les disponibilités, et aucun `silent: true` ; `Model.update` de Sequelize met `updatedAt` à jour | recherche dans `backend/services` et `backend/controllers`, 24 déc. |
| Un processus peut servir **plusieurs écoles** : le contexte `{ nom, sequelize, modeles }` est choisi par le nom d'hôte et porté par `AsyncLocalStorage` | `backend/middleware/etablissementMiddleware.js:16-28`, `backend/contexte/etablissement.js:23` |
| Seul cache du serveur : la `Map` d'une passe de validation en série, qui ne vit pas au-delà | `backend/services/planning/seancesEnCache.js:14` |
| Test de l'étape 1, élargi à l'étape 2 : seuls `annuaire.js`, `contexteSeances.js` et `tour.js` lisent la base | `backend/tests/assistantPlanification/` (#666) |

**Ce qui gêne.**
- (1) Le plan parent prévoit une entrée par (école, filière, semaine) et cinq tables versionnées. Le jeu réel est **par semaine et pour toute l'école**, et il lit vingt sources (q. 1).
- (2) L'invalidation « à chaque écriture » demanderait de toucher `lots.js` (le studio), `enregistrerSeance` et les contrôleurs de disponibilités, de salles et de groupes (q. 2).
- (3) Deux sources n'ont pas de date de modification (q. 4).
- (4) Une date à la seconde laisse passer deux écritures faites dans la même seconde (q. 5).

## 3. Questions et réponses

Propositions de l'auteur. Les questions 1, 2, 4, 6 et 8 changent le plan visé ou demandent un chiffre ou un accès au serveur : elles vont **au chef**. Les autres sont de structure et vont au coordinateur.

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | **Clé d'une entrée** : (école, filière, semaine), comme le dit le plan parent ? | **(école, semaine)**, avec le jeu complet de l'école. Les ressources partagées (enseignants, salles hors filière) y sont déjà, et le verdict en a besoin : couper par filière ferait relire ces ressources pour chaque filière. La filière reste un filtre de la demande, appliqué après le cache | chef, 24 déc. vers 18 h 47 : comme proposé | (b) |
| 2 | **Invalidation à chaque écriture** (plan parent, « Invalidation immédiate ») ? | **non : la version vérifiée à chaque usage suffit.** Une écriture change un `updatedAt` ou la liste des identifiants, et l'usage suivant relit ce qui a bougé. On ne touche ni au lot du studio, ni à `enregistrerSeance`, ni aux contrôleurs. Le redémarrage vide toujours le cache. Une invalidation explicite pourra s'ajouter si la mesure montre des requêtes de version trop lourdes | chef, 24 déc. vers 18 h 47 : comme proposé | (b) |
| 3 | **Comment lire sans toucher au studio** ? | le cache refait les **mêmes requêtes** que `jeuDeLaSemaine`, `lireReglesDeLaSemaine` et `lirePersonnesDeLaSemaine`, source par source (`sourcesJeu.js`), puis assemble par `construireJeu` et `completerJeu`, réutilisés tels quels. Un **test de cohérence** compare, après chaque scénario, le jeu du cache à `jeuCompletDeLaSemaine` : si le studio change une lecture, ce test échoue | coordinateur, 24 déc. vers 18 h 58 : comme proposé | (a) |
| 4 | **Sources sans `updatedAt`** (contraintes déclarées ; paramètres d'heures et marges de capacité, qui viennent de `ValeurParametre`) : colonne de plus ? | **non, aucune migration** : ces sources sont **relues à chaque usage** et comptées à part. Elles sont petites (la mesure le dira). Chaque source déclare sa règle (`version` ou `relireToujours`) ; un test lit les modèles et refuse une source à `version` dont le modèle n'a pas d'horodatage | chef, 24 déc. vers 18 h 47 : comme proposé | (a) |
| 5 | **Deux écritures dans la même seconde** | une ligne dont `updatedAt` tombe dans les **2 secondes** avant la lecture est marquée « à revoir » et relue à l'usage suivant. Coût : quelques lignes relues en plus juste après une écriture. Le test écrit deux fois dans la même seconde | coordinateur, 24 déc. vers 18 h 58 : comme proposé | (b) |
| 6 | **Borne de mémoire** : quel chiffre ? | un **nombre d'entrées**, réglable (`IA_ASSISTANT_CACHE_ENTREES`). Aucun chiffre n'est supposé : la sous-étape (a) **mesure** le poids d'une entrée sur le jeu fictif, et le chiffre proposé est **remis au chef avant (b)**. Mesure de (a), écoles fictives du banc (`bench/studio/jeu-fictif.mjs`, référentiel ajouté) : une entrée pèse environ 55 Kio (480 étudiants), 100 Kio (960), 420 Kio (4 800), 1,1 Mio (12 000) ; sur la base de test, l'entrée réelle pèse en JSON autant que le jeu | chef, 24 déc. vers 22 h 39 (outil de questions) : **12 entrées par école**, réglable | (b) |
| 7 | **Durée sans usage** | **10 minutes**, comme le plan parent, réglable (`IA_ASSISTANT_CACHE_MINUTES`). La durée ne sert qu'à libérer la mémoire, l'exactitude vient de la version | coordinateur, 24 déc. vers 18 h 58 : comme proposé | (b) |
| 8 | **« `updatedAt` confirmé sur une base réelle »** (plan parent, étape 3) | confirmé **dans le dépôt** (schéma de base, migrations, modèles) et sur la base de test (`DB_PORT=3313`, montée par les migrations). **Sur le serveur**, une seule requête en lecture sur `information_schema` (colonnes `updatedAt` des neuf tables), **lancée par le chef** s'il le veut : la commande est donnée dans la PR, et rien ne se lance sans lui | chef, 24 déc. vers 18 h 47 : comme proposé | (c) |
| 9 | **`perimetre.js`** (plan parent, étape 3) | **reporté** à l'étape qui traite plusieurs filières dans une seule demande : le jeu est déjà celui de toute l'école, et l'étape 2 borne la demande par la portée du compte (`contexteSeances.js`) | coordinateur, 24 déc. vers 18 h 58 : comme proposé | — |
| 10 | **Où mesurer** | sur le poste, avec le jeu fictif des tests et la base de test ; **aucune donnée réelle**. Une mesure sur une vraie école viendra avec l'essai de l'étape 4, si le chef le demande | coordinateur, 24 déc. vers 18 h 58 : comme proposé | (a) |
| 11 | **Le studio utilise-t-il ce cache ?** | **non** dans cette étape. Le cache sert l'assistant seul ; le studio pourra s'en servir plus tard, par un plan court de son propriétaire | coordinateur, 24 déc. vers 18 h 58 : comme proposé | — |
| 12 | **Isolation entre écoles** | une `WeakMap` dont la clé est **l'objet contexte de l'école** (celui d'`AsyncLocalStorage`), puis la semaine. Une école n'a aucun moyen de nommer l'entrée d'une autre. L'objet contexte est stable par école : il est enregistré une fois par hôte (`etablissementMiddleware.js:9`, `:11`), et les entrées se retrouvent donc d'une requête à l'autre. **Hors contexte, rien n'est mis en cache** : le cache lit le contexte par un **accesseur sans repli** (`stockage.getStore()`, exporté par `contexte/etablissement.js`), jamais par `contexteCourant()`, qui retombe sur l'école par défaut quand le mode strict est éteint (remarque du coordinateur, 24 déc.). Hors contexte, le jeu est lu directement, sans entrée | coordinateur, 24 déc. vers 18 h 58 : avis favorable, remarque intégrée (accesseur sans repli) ; **chef, 24 déc. vers 21 h 29 : visée avec le plan** ; relecture de l'isolation par l'équipe 6, sur la branche du code | (b) |

## 4. Solution

**Principe.** Une entrée garde, pour une semaine d'une école, **les lignes brutes de chaque source** du jeu (pas le jeu assemblé), avec la version de chaque source. À chaque usage, on vérifie les versions, on ne relit que ce qui a changé, puis on assemble le jeu par les fonctions pures du studio. L'assemblage ne lit rien : il est refait à chaque usage, ce qui recalcule aussi `aujourdhui`.

**Ce que fait un usage**, pour la semaine d'une date :

1. **Entrée absente ou expirée** : lecture complète de toutes les sources, comptée.
2. **Séances** (la source qui bouge le plus), ligne par ligne :
   - une requête légère donne `id_affectation` et `updatedAt` des séances actives de la semaine ;
   - un identifiant disparu sort de l'entrée ; un identifiant nouveau, une date plus récente ou une ligne « à revoir » (q. 5) est relu, **ligne par ligne** ;
   - le reste est servi tel quel.
3. **Sources à version** (disponibilités, salles, trajets, groupes et effectifs, événements, enseignants, créneaux, périodes, cours et composantes, filières, enseignements, leurs groupes et co-enseignants, réservations et examens) :
   - une requête légère donne la liste `(identifiant, updatedAt)` avec le même filtre que la lecture (pour une table de liaison, la clé composée tient lieu d'identifiant) ;
   - la version est l'**empreinte** de cette liste : un nombre ou une date maximale ne suffit pas (une suppression compensée par une création, plan parent, § 4) ;
   - si la version a changé, **la source entière est relue**. Elles sont petites, et la mesure dira s'il faut les relire ligne par ligne.
4. **Sources sans horodatage** (q. 4) : relues à chaque usage.
5. **Sources dérivées des séances** (enseignements des séances, cours) : relues quand l'ensemble des identifiants qu'elles couvrent change.
6. **Assemblage** : `construireJeu` puis `completerJeu`, sur les lignes de l'entrée.

**Le compteur.** Chaque usage rend `{ lignesLues, lignesDeVersion, sourcesRelues }`. Les tests le lisent, et rien ne l'expose sur une route. « Zéro ligne lue » veut dire : aucune ligne du jeu. Les requêtes de version tournent toujours, et la mesure dit leur coût.

**Concurrence.** Une lecture en cours est **une promesse partagée** : une deuxième demande sur la même clé attend la même promesse. Une lecture qui échoue ne reste pas dans le cache.

**Mémoire.** Une `Map` par école, dans l'ordre d'usage. Au-delà de la borne, la plus ancienne sort ; une entrée inutilisée pendant la durée réglée sort à l'usage suivant ou au premier passage du balayeur. Le balayeur est un `setInterval` en `unref()`, arrêté dans les tests.

**Hors transaction.** Le cache lit **après** l'appel au fournisseur, comme à l'étape 2, et sans transaction. `appliquerLot` ne l'utilise pas : la route du lot relit sous verrou.

```mermaid
flowchart LR
    T[tour.js<br/>après la réponse du fournisseur] --> C[cache.js<br/>école → semaine → entrée]
    C -->|versions| S[sourcesJeu.js<br/>requêtes légères, lectures par source]
    S --> B[(base de l'école)]
    C -->|lignes de l'entrée| A[construireJeu + completerJeu<br/>fonctions pures du studio]
    A --> P[propositions.js<br/>verdict en mémoire]
```

### Composants

| Fichier | Rôle |
|---|---|
| `sourcesJeu.js` | la liste des sources du jeu : pour chacune, sa règle (`version` ou `relireToujours`), sa requête légère et sa lecture, avec les filtres et les attributs exacts du studio |
| `cache.js` | entrées par école et par semaine, versions, relecture partielle, « à revoir », promesse partagée, borne, durée, balayeur, compteur ; `viderCache()` pour les tests |
| `tour.js` | `lecteurDeJeux` lit par le cache au lieu de `jeuCompletDeLaSemaine` |

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/assistantPlanification/sourcesJeu.js` | créé | sources du jeu, requêtes légères et lectures | ≤ 250 |
| `backend/services/assistantPlanification/cache.js` | créé | le cache (§ 4) | ≤ 200 |
| `backend/services/assistantPlanification/tour.js` | modifié | lecture par le cache | ± 10 |
| `backend/contexte/etablissement.js` | modifié | accesseur sans repli du contexte courant (`contexteDeLaRequete()`, `stockage.getStore()` seul), pour la q. 12 ; rien d'autre ne change dans ce fichier partagé | + 4 |
| `backend/tests/assistantPlanification/cache.test.js` | créé | cache sur des sources simulées : versions, « à revoir », borne, durée, promesse partagée, deux écoles | — |
| `backend/tests/assistantPlanification/sourcesJeu.test.js` | créé | règle de chaque source contre les modèles (q. 4) | — |
| `backend/tests/integration/assistantPlanificationCache.test.js` | créé | base de test : scénarios 1 à 10 du § 1 et cohérence avec `jeuCompletDeLaSemaine` | — |
| test de l'étape 1 sur les lectures de la base | modifié | `sourcesJeu.js` rejoint la liste des fichiers qui lisent la base | + 1 |
| `backend/.env.example` | modifié | `IA_ASSISTANT_CACHE_MINUTES=10`, `IA_ASSISTANT_CACHE_ENTREES=12` (q. 6) | + 4 |
| `docs/envois-sortants.md` | modifié | une phrase : le cache reste sur le serveur, rien n'en part | + 2 |
| `docs/plan/modules/IAG-ia.md` | modifié | ligne IAG-02 | — |

**Aucun fichier du studio** (`services/planning/studio/*`, `lots.js`, les écrans) n'est modifié. Le seul fichier partagé hors du module est `contexte/etablissement.js`, avec un accesseur ajouté.

## 6. Données et migration

**Aucune migration, aucune table.** Le cache vit dans la mémoire du processus et le redémarrage le vide. Une base qui a des données n'est pas touchée. Si une source devait un jour être lue ligne par ligne sans `updatedAt`, ce serait une colonne de plus, donc une migration : numéro à demander au coordinateur.

## 7. Sécurité, isolation et exigences produit

- **Isolation (EP-12)** : la clé est l'objet contexte de l'école (q. 12). Tests : deux écoles dans le même processus, chacune avec sa semaine, sans aucune lecture croisée ; hors contexte, **mode strict éteint**, aucune entrée n'est créée, pas même sous l'école par défaut. Relecture de l'isolation par l'équipe 6.
- **Contenu** : les attributs du studio, plus `updatedAt`. Ni nom, ni courriel, ni téléphone, ni titre d'événement, ni motif d'indisponibilité, ni phrase de plage. Un test parcourt une entrée.
- **Fournisseur** : le cache n'est jamais passé à `preparerEnvoi`. Test : l'envoi enregistré par le client simulé est identique avec et sans cache.
- **Exactitude** : la version est vérifiée à chaque usage, et une donnée périmée ne sert jamais à une écriture, puisque « Appliquer » relit sous verrou. Le pire cas d'un défaut du cache est une **proposition fausse**, que la route du lot refuse (409 `version_changee` ou 422).
- **Allumage** : rien ne change, `ASSISTANT_PLANIFICATION_ACTIF=non` partout ; le cache ne sert que si l'assistant est allumé.

## 8. Tests

**Unitaires** (`cache.test.js`, sources simulées qui comptent leurs lectures) :
- même version : zéro ligne lue ;
- une ligne modifiée : une ligne relue ;
- une ligne supprimée et une autre créée : la supprimée sort, la nouvelle est lue ;
- une ligne écrite dans les 2 secondes avant la lecture : relue à l'usage suivant ;
- deux demandes simultanées : une seule lecture ;
- une lecture qui échoue : la promesse ne reste pas dans le cache ;
- borne atteinte : la moins récemment utilisée sort ;
- durée dépassée (horloge simulée) : l'entrée sort ;
- deux contextes d'école : aucune entrée partagée ;
- hors contexte, mode strict éteint (`CONTEXTE_STRICT` absent) : aucune entrée créée, et le jeu est lu directement.

**Règles des sources** (`sourcesJeu.test.js`) : chaque source à `version` a un modèle horodaté ; chaque source sans horodatage est en `relireToujours`.

**Intégration** (`DB_PORT=3313`, sous le verrou des tests, une suite à la fois) :
- les scénarios 1 à 6 du § 1, en écrivant par les modèles comme le font les services :
  - séance modifiée, supprimée, annulée, déplacée hors de la semaine ;
  - séance supprimée et autre créée ;
  - disponibilité supprimée, salle et effectif modifiés, événement ajouté ;
  - contrainte déclarée modifiée (source relue à chaque usage) ;
- après **chaque** scénario, le jeu du cache est égal à `jeuCompletDeLaSemaine(lundi)` ;
- deux écoles ;
- l'envoi au fournisseur est inchangé ;
- une entrée ne contient aucun champ interdit.

**Les tests mordent** : chaque mutation doit faire échouer au moins un test, puis le fichier est restauré.
- sans la comparaison des identifiants ;
- sans la marque « à revoir » ;
- avec une source sans horodatage passée en `version` ;
- avec une clé sans l'école ;
- avec `contexteCourant()` à la place de l'accesseur sans repli ;
- sans la promesse partagée.

**Mesure** (écrite dans la PR) : sur le jeu fictif et sur le jeu de la démonstration, le poids d'une entrée (JSON et estimation en mémoire), la durée d'une lecture complète, d'un usage sans modification et d'un usage après une modification, et le nombre de lignes de version.

## 9. Étapes de livraison

Une PR, trois commits :

- **(a) Sources et cohérence** :
  - `sourcesJeu.js` et son test des règles ;
  - le test de cohérence d'une lecture complète contre `jeuCompletDeLaSemaine` ;
  - la **mesure** du poids d'une entrée, puis le **chiffre de la borne remis au chef** (q. 6).
- **(b) Le cache** : `cache.js` et ses tests unitaires, avec la borne retenue.
- **(c) Branchement et preuves** :
  - `tour.js` lit par le cache ;
  - les tests d'intégration ;
  - la mesure complète ;
  - `.env.example`, `envois-sortants.md` et `IAG-ia.md` ;
  - la commande de la q. 8 pour le chef.

L'étape 4 (report et panneau minimal) suit, d'après le plan parent.

## 10. Risques et retour arrière

- **Le studio change une lecture et le cache ne suit pas** : le test de cohérence échoue dans la CI. Le cache ne s'écarte jamais en silence du jeu du studio.
- **Une écriture qui ne touche pas `updatedAt`** (requête brute, script, migration de données) : la ligne serait servie périmée jusqu'à l'expiration. Aucune écriture de ce genre n'existe dans les services. Une migration de données vide de toute façon le cache par le redémarrage du déploiement. Au pire, une proposition fausse, refusée par « Appliquer ».
- **Requêtes de version trop lourdes** sur une grande école : la mesure le dit. Le repli est l'invalidation explicite (q. 2), par un plan court.
- **Mémoire** : borne et durée ; la mesure fixe le chiffre avant le code de (b).
- **Retour arrière** : `tour.js` revient à `jeuCompletDeLaSemaine` (une ligne) ; le cache est un module à part, sans données à défaire.

## 11. Hors périmètre

- La lecture de plusieurs filières en une demande (`perimetre.js`).
- L'usage du cache par le studio.
- L'invalidation explicite.
- Un cache partagé entre processus.
- Tout cache chez le fournisseur : refusé (réponse du chef du 12 déc.).
