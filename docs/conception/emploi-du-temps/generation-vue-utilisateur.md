# EDT-GEN · La génération vue de l'utilisateur — conception

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · conception seule, hors chantier (mission de RLufwa, 7 déc. 2026) |
| Identifiant | **numéro à demander au coordinateur** (EDT-GEN est un nom de travail) |
| Branche | `etude/edt-09-studio-planification` (même branche que la vision et EDT-09, PR #381) |
| Rédigé par | la session Claude Code de RLufwa, le 2026-12-07, après le visa de la [vision](studio-planification.md) (§ 3.10) |
| Taille | M (trois étapes, aucune au-dessus de M) |
| **Validé** | en attente : **à valider par le chef**. Le plan applique les réponses du chef du 7 déc. (vision, questions 1 à 23) |
| Corrigé | **9 déc.**, d'après la relecture du coordinateur : **G3 précisée** (appariement des anciennes et des nouvelles séances, période qui mêle mois publiés et jamais publiés, résultat non appliqué, `deploiement.js` ajouté aux fichiers modifiés) ; questions G6 à G8 ; dépendance d'EDT-09 E9 |

Ce plan ne change **ni le solveur, ni le noyau, ni le rapport** : il rend visibles, avant et après le calcul, des contrôles et des résultats qui existent côté serveur. Il s'appuie sur [EDT-09](edt-09-studio-planification.md) (lot, « À placer », verrou) et sur **EDT-03** (`docs/conception/emploi-du-temps/edt-03-explication-conflits.md`, **sur la branche `feat/edt-03-explication-conflits`, pas sur `main`** : sa fusion précède le code d'ici).

## 1. Objet et critère de « terminé »

**Demande** (vision, § 3.10) : voir ce qui empêche de générer **avant** de lancer ; lancer sans réglage inutile ; suivre ; lire le résultat avec ses raisons et son écart au publié ; l'ouvrir dans le studio.

**Terminé quand** (chaque point a son test, § 8) :

1. une liste **« Prêt à générer ? »** s'affiche avant le lancement : réglages cohérents, plages qui laissent assez de place, surcharges par enseignant, groupe et salle ; chaque ligne a son **lien de correction** ;
2. le lancement garde ses deux choix de premier niveau, **période et filières**, plus « garder les séances verrouillées » (coché) ; la durée est proposée selon la taille ;
3. le **résultat** montre : séances placées, **non placées avec leur raison** (catalogue d'EDT-03), écart au meilleur possible, **écart au publié**, bilan par contrainte ;
4. **sur un mois jamais publié**, le résultat écrit l'emploi du temps de travail comme aujourd'hui, avec son snapshot, **sans notification** ; **dès qu'un (filière, mois) de la période est publié**, tout le résultat arrive sous forme de **lot** (même format que le studio), appliqué ou refusé en bloc, **sans publier ni notifier**, et **il ne se perd pas si la page se ferme** (G8) ;
5. « Ouvrir dans le studio » charge le résultat comme lot et remplit « À placer » ;
6. un avertissement clair apparaît si la génération **touche un mois publié** : « 38 séances changeraient pour les enseignants et les étudiants à la publication ».

## 2. Ce qui existe

| Fait | Source |
|---|---|
| Les contrôles de valeurs et de place existent côté serveur et refusent le lancement (`refus_valeurs`, `refus_place`, comptages) ; **aucun écran ne les montre avant** | [F] `backend/services/generation/timefold/generation.js:113` |
| Un seul calcul à la fois par processus (409 sinon) | [F] `generation.js:124` |
| Le lancement n'a que période et filières ; l'attente montre la progression et « Arrêter » | [F] `frontend/src/components/generation/LancementGeneration.jsx`, `AttenteGeneration.jsx` ; page `frontend/src/pages/gestion/GenerationAutomatique.jsx` |
| Un snapshot précède chaque génération | [F] `backend/services/generation/SnapshotService.js` |
| Le rapport compte des enseignements incomplets (heures restantes), pas des séances non placées | [F] `backend/services/generation/timefold/rapport.js` |
| Le déploiement écrit les séances de travail sans notifier. **Il annule** les séances déjà générées de ces enseignements (`is_generated`, actives, à partir de la date de début effective, `deploiement.js:51-55`) **puis en crée de nouvelles** (`bulkCreate`, `:165-167`) : **aucune séance n'est reconduite, toutes changent d'identifiant** | [F] `backend/services/generation/timefold/deploiement.js` |
| Le rapport de la session est gardé dans `GenerationSessions.config` (JSON) ; **les placements du solveur n'y sont pas** | [F] `backend/services/generation/timefold/generation.js:99-110` ; `backend/models/GenerationSession.js` |
| Le catalogue des raisons (38 codes) et leur ordre | **EDT-03, sur sa branche** |
| Lot, « À placer », verrou | **EDT-09 (E3, E5)**, pas encore écrits |

## 3. Questions et réponses

Les questions de la vision (3 : résultat en lot sur un emploi du temps publié ; 20 : séances non placées déduites) sont **acceptées le 7 déc.** et s'appliquent ici.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| G1 | **Que fait « Prêt à générer ? » d'un contrôle en échec : bloquer ou avertir ?** | **bloquer** pour un refus que le serveur refuserait de toute façon (`refus_valeurs`, `refus_place`) ; **avertir** pour le reste (surcharge possible) ; le lancement est toujours possible en dernier recours seulement si le serveur l'accepte | | G1 |
| G2 | **Où est déduit « non placé »** ? | une fonction de lecture sur le **volume de chaque enseignement** moins ses séances existantes, la **même** que celle de « À placer » (EDT-09, E5) ; le rapport ne change pas | | G2 |
| G3 | **Générer sur un mois publié : tout ou une partie ?** | la période choisie ; les séances **verrouillées** restent en place ; le résultat est **un lot**, sans écriture avant « Appliquer » | | G3 |
| G4 | **Droit** | `planning.generer`, rôle 9, portée école (vision, question 8 : une seule réponse) ; lire le résultat : `planning.lire` | | G1 |
| G5 | **Le résultat d'un mois jamais publié, ouvert dans le studio, est-il aussi un lot ?** | **non** : il est déjà écrit dans le travail ; le studio l'ouvre en lecture avec « À placer » rempli | | G3 |
| G6 | **Comment apparier les séances générées avant et après ?** (`deploiement.js` annule les anciennes et crée de nouvelles : comparées par identifiant, toutes seraient « annulées » puis « ajoutées », même inchangées, et la notification les listerait toutes) | **apparier par le contenu, dans `enLot.js`, avant de fabriquer les cartes** ; la séance **garde son identifiant** (ses quiz, appels et historique la suivent). Trois passes, par enseignement, dans l'ordre chronologique : **(1)** même groupe, même date, même créneau → **la même séance** ; salle et enseignant identiques : **aucune carte** ; sinon `changer_salle` ou `changer_enseignant` ; **(2)** les restes du même groupe **dans la même semaine** : le k-ième ancien avec le k-ième nouveau → `deplacer` ; **(3)** ce qui reste : ancienne sans partenaire → `annuler`, nouvelle sans partenaire → `placer`. Seules les séances que le déploiement annule aujourd'hui entrent dans l'appariement (générées, actives, à partir de la date de début effective, **non verrouillées**) ; les séances saisies à la main et les verrouillées restent en place et comptent comme occupations | | G3 |
| G7 | **Une période qui mêle mois publiés et mois jamais publiés** | **un seul rythme** : dès qu'**un** (filière, mois) du périmètre est publié, **tout** le résultat est un lot ; sinon, comportement d'aujourd'hui. Écartée : écrire tout de suite la partie jamais publiée et mettre le reste en lot (deux rythmes, un résultat à moitié écrit, un lot qui dépend de séances écrites entre-temps). L'avertissement du critère 6 compte les séances par mois publié. Les séances d'un mois jamais publié s'appliquent avec le lot sans rien notifier ni publier, comme aujourd'hui | | G3 |
| G8 | **Que devient le résultat si la page se ferme avant « Appliquer » ?** | **il est gardé sur la session de génération** (`GenerationSessions.config`, JSON, **sans migration**) sous forme de cartes ; la liste des générations rend « résultat à appliquer » avec « Ouvrir dans le studio » et « Refuser ». Rien n'est écrit ni notifié tant qu'on n'a pas appliqué. Une génération plus récente sur le même périmètre rend l'ancien lot **périmé** ; une carte dont la séance a changé depuis (`updatedAt`) est **refusée en bloc** à « Appliquer » (409, le serveur revalide), et le studio propose de **relancer**. **Durée de garde d'un lot non appliqué : à fixer par le chef.** Si la mesure de G3 montre que les cartes pèsent trop dans une colonne JSON (milliers de séances), on garde à la place la **semaine type calculée** (les placements, compacts) et on refabrique les cartes à chaque ouverture | | G3 |

## 4. Solution

**Principe.** Trois ajouts d'interface et de lecture, sans toucher au solveur : (a) un **contrôle avant calcul** qui réutilise les refus existants ; (b) un **résultat lisible** construit sur le rapport et les raisons d'EDT-03 ; (c) le **résultat en lot** quand il y a déjà un mois publié, avec le format de carte d'EDT-09 (`objet = seance`).

### Préparer : « Prêt à générer ? » (G1)

Une route de lecture `GET /api/generation/controle?periode=&filieres=` appelle **les mêmes fonctions** que le lancement (valeurs, place, comptages) et rend une liste de lignes : `statut` (`ok`, `avertissement`, `bloquant`), `texte` (catalogue d'EDT-03), `ressource` et `lien` vers l'écran de correction. Aucune écriture, aucun calcul du solveur.

### Lancer et suivre

Premier niveau : période, filières, « garder les séances verrouillées ». La durée proposée se déduit de la taille (nombre de séances). Le suivi existant est gardé tel quel (RI-35).

### Lire (G2, G3)

- **Placées / non placées** : les non placées se **déduisent** du volume (G2), chacune avec sa raison (EDT-03) ; elles remplissent « À placer ».
- **Écart au meilleur possible** : celui du noyau (marge de MOT-14), affiché tel quel, sans recalcul.
- **Écart au publié** : séances changées par rapport à la dernière publication, par (filière, mois) ; **avertissement** si un mois publié est touché.
- **Bilan par contrainte** : celui de MOT-13c (`bilanDesContraintes`).
- **Dès qu'un (filière, mois) du périmètre est publié** (G7) : le déploiement tourne **à blanc** (option `aBlanc` de `deployerSemaineType`) : **même transaction, mêmes verrous, mêmes validations** (`validerAffectation` avec `cache`), y compris l'annulation des anciennes séances **dans la transaction**, pour que la validation ne voie pas l'ancienne séance qu'une nouvelle remplace ; il **ne crée ni séance ni snapshot** et la transaction est **annulée** à la fin (aucune écriture ne subsiste). Il rend `{ anciennes, nouvelles, rapport }`. `enLot.js` **apparie** (G6) puis fabrique les cartes (`origine = generation`), qu'il garde sur la session (G8). Rien n'est écrit avant « Appliquer » ; à « Appliquer », `lots.js` écrit les cartes (séances créées `is_generated`, rattachées à la session) **et crée alors le snapshot** de la génération ; appliquer **ne publie ni ne notifie** (EDT-09, § 4). Les enseignants et les étudiants voient le résultat à la **publication**, pas avant (règle du chef, 7 déc.) ; **EDT-09 E9 est donc livrée avant** (lectures de l'enseignant sur le publié).
- **Mois jamais publié** : comportement actuel, snapshot compris.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/generation/controle.js` | créé | contrôles avant calcul, mêmes fonctions que le lancement | ≤ 200 |
| `backend/services/generation/resultat.js` | créé | placées, non placées (déduites), écarts, bilan | ≤ 250 |
| `backend/services/generation/enLot.js` | créé | résultat à blanc → **appariement des anciennes et des nouvelles séances** (G6) → cartes du lot, gardées sur la session (G8) | ≤ 250 |
| `backend/services/generation/timefold/deploiement.js` | **modifié** | option `aBlanc` : mêmes validations, annulation des anciennes dans la transaction, **rien d'écrit**, transaction annulée, rend `{ anciennes, nouvelles, rapport }` ; **exclut les séances verrouillées** de l'annulation (étape EDT-09 E5) ; le chemin sans `aBlanc` est inchangé | +40 |
| `backend/services/generation/timefold/generation.js` | modifié | choisit le rythme (G7 : un (filière, mois) publié dans le périmètre → à blanc puis lot), garde le lot sur la session | +30 |
| `backend/controllers/generationController.js`, routes | modifiés | route de contrôle, route de résultat | +60 |
| `frontend/src/components/generation/PretAGenerer.jsx`, `ResultatGeneration.jsx` | créés | liste, résultat | ≤ 200 chacun |
| `frontend/src/components/generation/LancementGeneration.jsx` | modifié | « garder les verrouillées », durée proposée, lien « Ouvrir dans le studio » | +40 |
| `frontend/src/i18n/generation.{fr,en,ar}.js` | créés | textes en trois langues (RI-28) | — |
| `backend/tests/generation/*.test.js`, `frontend/tests/parcours/generation.spec.cjs` | créés | § 8 | — |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ligne de la fonction | — |

## 6. Données et migration

**Aucune migration.** Le contrôle et le résultat sont calculés à chaque lecture ; **le lot d'une génération non appliquée est gardé dans `GenerationSessions.config` (colonne JSON existante, G8)** ; les séances non placées se déduisent du volume (vision, question 20, acceptée) ; le lot vit dans le navigateur ; le snapshot existant est inchangé. Le **verrou** (une migration, EDT-09, E5) est une dépendance : sans lui, « garder les séances verrouillées » retombe sur l'épinglage recalculé de `probleme.js:174-186`.

## 7. Sécurité, isolation et exigences produit

- **Droits** : `planning.generer` (rôle 9, école) pour lancer ; `planning.lire` pour lire ; aucune route n'utilise `requireAdmin`. Hors portée : 404.
- **Aucune donnée de contact** dans le contrôle ni le résultat (noms d'enseignants, pas de coordonnées).
- **Le serveur garde le dernier mot** : le contrôle avant calcul est un conseil ; le lancement refuse toujours ce que le serveur refuse.
- **Isolation** : un seul calcul à la fois (409) ; le contrôle ne lance rien.
- **EP-18** : le résultat se lit en liste, à la maison comme en réunion ; il s'imprime ; sans réseau, il se lit tant que la page est chargée. Poids du résultat mesuré à l'étape 2 et écrit dans la PR (EP-19).

## 8. Tests

- **Contrôle** : un réglage incohérent, une plage trop étroite et une surcharge donnent chacun une ligne avec son statut, sa raison et son lien ; le contrôle ne lance aucun calcul.
- **Cohérence** : ce que le contrôle déclare bloquant, le lancement le refuse (même fonction).
- **Résultat** : placées + non placées = séances attendues ; chaque non placée a sa raison ; l'écart au publié est exact sur un jeu connu.
- **Mois jamais publié** : le résultat s'écrit dans le travail avec son snapshot, **sans notification**.
- **Mois publié** : rien n'est écrit tant qu'on n'a pas appliqué (comptage des lignes de `Affectations`, `PlanningSnapshots` et `Notifications` avant et après le calcul à blanc) ; le lot respecte les séances verrouillées ; appliquer ne publie ni ne notifie ; l'avertissement s'affiche.
- **Appariement (G6)** : une régénération **identique** donne **zéro carte** ; un enseignement dont le seul changement est une salle donne des cartes `changer_salle` qui **gardent l'identifiant** ; un changement de jour donne `deplacer` ; une séance en moins donne `annuler`, une en plus `placer` ; une séance saisie à la main ou verrouillée n'entre pas dans l'appariement ; **après publication, la notification d'un enseignant ne liste que ses séances réellement changées**.
- **Période mixte (G7)** : un mois publié et un mois jamais publié dans la période donnent **un lot unique** ; aucune séance n'est écrite avant « Appliquer ».
- **Page fermée (G8)** : le lot se retrouve sur la session après rechargement ; « Refuser » l'efface sans rien écrire ; une génération plus récente le périme ; une séance changée entre-temps refuse l'application en bloc (409) et le lot reste.
- **Droits** : hors rôle 9, 403 ; objet hors portée, 404.
- **Parcours** : lancer, suivre, arrêter, lire, ouvrir dans le studio ; arabe en `dir="rtl"` ; axe-core.

## 9. Étapes de livraison

Chaque étape est une PR de taille M au plus, avec sa fiche de session et la grille de relecture d'écran. **Aucun code avant : le visa du chef sur ce plan ; EDT-03 fusionnée ; EDT-09 E3 pour l'étape 3.**

1. **Contrôle avant calcul** (M) : `controle.js`, route, `PretAGenerer.jsx`, lien de correction ; test de cohérence avec le lancement.
2. **Résultat lisible** (M) : `resultat.js`, non placées déduites avec raisons, écarts, bilan, `ResultatGeneration.jsx`, mesure du poids.
3. **Résultat en lot sur un mois publié** (M) : option `aBlanc` de `deploiement.js`, `enLot.js` (appariement), garde sur la session, avertissement, « Ouvrir dans le studio » ; dépend d'EDT-09 **E9, E3 et E5** (dans cet ordre : lectures de l'enseignant sur le publié, puis lot, puis verrou et « À placer »).

## 10. Risques et retour arrière

- **EDT-03 pas sur `main`** : le plan attend sa fusion ; sans elle, les raisons retombent sur les textes bruts du rapport.
- **Le contrôle et le lancement divergent** : une seule fonction les sert ; test de cohérence.
- **L'appariement se trompe** (deux séances d'un même enseignement la même semaine, échangées) : la règle est déterministe (ordre chronologique) et testée ; au pire, une séance est vue comme déplacée au lieu d'inchangée, jamais perdue ; l'appariement ne touche ni aux séances saisies à la main ni aux verrouillées.
- **Le calcul à blanc garde des verrous trop longtemps** : mêmes verrous que le déploiement actuel (salles, enseignants, groupes) ; durée mesurée à l'étape 3 ; au-delà d'un seuil fixé après mesure, le calcul à blanc se fait **hors transaction** sur une copie en mémoire des occupations.
- **Un lot de génération très gros** : au plus un lot par période choisie ; poids mesuré à l'étape 3 ; au-delà, découpage par filière.
- **Retour arrière** : trois routes et des composants ; retirer l'écran suffit, le lancement existant n'est pas modifié.

## 11. Hors périmètre

- Le solveur, le noyau et le rapport (MOT-13b, MOT-14).
- Les contraintes de génération et leur écran (MOT-13c).
- L'assistant en langage naturel (IAG-02).
- Le studio lui-même (EDT-09) ; la validation par la direction (EDT-10).
