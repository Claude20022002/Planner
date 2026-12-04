# MOT-14 · Intégration du noyau au produit — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · programme MOT-14 · taille **L** |
| Branche | `etude/mot-14-integration-noyau` (ce plan seul), depuis `origin/main` `25a3794a` |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 2026-12-04, à la demande du chef (« Oui, écris le plan ») |
| **Validé** | par Claude20022002 le 2026-12-04, avec les six propositions du § 3 (« 1 oui ») |

Chemins : `bench/` et `docs/` du banc = branche `etude/mot-14-banc-solveur` (`1b2d2d5e`) ; `backend/`, `solver/` = `main`.

## 1. Objet et critère de « terminé »

Le chef a décidé (3 déc.) que la version notée est le **noyau intégré au produit**, Timefold en comparaison. Ce plan dit comment, sans changer le service de place ni l'API.

**Terminé quand** : une école lance une génération, le noyau la calcule derrière l'API actuelle du service `solver/` ; le moteur se choisit par un réglage d'installation ; tout planning rendu est recontrôlé par un code qui n'est pas celui de la recherche ;
une génération que Timefold rend aujourd'hui n'est jamais rendue **vide** par le noyau ; le retour à Timefold est un réglage, sans nouvelle image ; la CI et les parcours sont verts.

## 2. Ce qui existe

| Élément | Où | Constat |
|---|---|---|
| Service | `solver/` (Spring Boot, Timefold 1.x, Java 21) : `EmploiDuTempsController.java` | `POST /timetables`, `GET` et `DELETE /timetables/{id}` ; 2 calculs au plus, 5 à 600 s, arrêt sans progrès après 5 à 20 s ; 2 processeurs, 1 Go, système de fichiers en lecture seule (`docker-compose.yml:116`) |
| Client | `solveurClient.js`, `generation.js` | 30 à 240 s selon la taille ; lit `statut`, `score`, `dur`, `moyen`, `lecons`, `violations`, `leconsEnConflit` |
| Déploiement | `deploiement.js` | une leçon sans créneau est listée (`lecons_non_placees`) ; les autres repassent par les règles, date par date : **un calcul imparfait donne quand même un planning** |
| Noyau | `bench/kernel/java/` : 33 fichiers, 3 332 lignes, **aucune dépendance**, Java 17 | lit un fichier texte N1 écrit par `export.py` ; imprime son résultat ; un fil |
| Preuves du noyau | `REFERENCE_SOLVERS_STUDY.md` § 1 ter | `confirm` : 33 instances sur 33, Timefold seul 10 ; **développement**, instances simulées, profil **`core`** (changement de salle à 0), 60 s |
| Timefold | décision Q-05 | ligne 1.x corrigée pendant 2026 seulement : sujet de MOT-04, pas de ce plan |

### 2 bis. Ce qui empêche de brancher le noyau tel quel

| N° | Écart | Preuve |
|---|---|---|
| **B1** | **Une seule séance épinglée fautive, et le noyau ne place rien pour toute l'école.** `Construction.java:46-50` rend la main si une épinglée n'a pas de domaine ou si les épinglées violent une règle dure | essayé le 4 déc. sur `S1-easy` : aucune épinglée, 28 / 28 ; une épinglée saine, 28 / 28 ; **deux épinglées sur le même créneau et la même salle, 0 / 28 ; une sur une indisponibilité, 0 / 28 ; une dans une salle hors liste, 0 / 28** |
| | Le produit envoie ces cas : `probleme.js:163-200` épingle **un motif par combinaison** vue au moins deux dates. Deux cours en semaines alternées sur le même créneau donnent deux épinglées en conflit ; une salle devenue indisponible n'est plus dans la liste (`disponible: true`) | lecture ; fréquence réelle **non mesurée** |
| **B2** | Construction incomplète : **rien n'est rendu** (meilleur partiel perdu, Q25), là où Timefold rend un planning à trous que le déploiement sait traiter | `Construction.java:231-234`, `bench/kernel/__init__.py:73-77` |
| **B3** | Le contrat du banc refuse ce que le produit envoie : `type: "occupation"`, champs absents sur les épinglées (`typeSalleRequis`, `equipementsRequis`) | `bench/verifier/inputs.py`, `validate_lesson` |
| B4 | Ni arrêt sur demande, ni arrêt sans progrès, ni meilleure solution lisible en cours de calcul | `Execution.java`, `Noyau.java` |
| B5 | Toutes les mesures de choix sont au profil `core` ; le produit est au profil **complet** (`full`). Aucune instance mesurée n'a d'épinglée (le générateur écrit `epinglee=False`) | `bench/generator/*.py` |
| B6 | Trajets « fermés » non garantis (Q24) : sans effet sur un planning complet, gênant pour un partiel | R10b § 4 |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Timefold reste-t-il dans l'image ? | **oui, et reste le moteur par défaut** jusqu'à la note ; le noyau s'active par installation (`SOLVER_MOTEUR=noyau`). Retirer Timefold : décision à part (MOT-04) | **oui** (4 déc.) | E4 |
| 2 | Le noyau ne rend rien ou refuse le problème : Timefold prend-il le relais tout seul ? | **non** pour la note (elle doit juger un seul moteur) ; **oui** dans le produit, une fois, et le rapport le dit | **oui** (4 déc.) | E4 |
| 3 | Planning incomplet, tant que le seuil (D3 et D4, décision Q21) n'a pas de valeur : que fait le produit ? | **comme aujourd'hui** : déployé en brouillon, séances non placées listées, rien de publié sans un geste de l'administration. Le blocage sous le seuil a son propre plan | **oui** (4 déc.) | E5 |
| 4 | Épinglées fautives (B1) : que fait le calcul ? | elles **restent où elles sont**, leurs fautes entre elles sont comptées à part et **affichées** (EP-4) ; le noyau place tout le reste sans aucune faute nouvelle. Le statut « valide » porte sur les séances que le calcul place | **oui** (4 déc.) | E1 |
| 5 | Source du noyau : une ou deux copies ? | **une**, dans `solver/…/noyau/` ; le banc la compile de là. Deux copies divergeraient | **oui** (4 déc.) | E2 |
| 6 | Passage en production | aucun avec ce plan : activation sur une installation d'essai, puis la note, puis votre décision | **oui** (4 déc.) | — |

Le coordinateur tranche seul, par délégation (réversible, interne au module) : noms, découpage, durée et règle d'arrêt gardées à celles d'aujourd'hui, un fil par calcul.

## 4. Solution

```mermaid
flowchart LR
  N["backend (Node)<br/>inchangé ou presque"] -->|POST /timetables| A["API du service<br/>inchangée"]
  A --> V["ProblemeRecu : bornes"]
  V --> M{"SOLVER_MOTEUR"}
  M -->|timefold| T["SolverManager"]
  M -->|noyau| R["Traduction<br/>EmploiDuTemps vers Donnees"]
  R --> K["noyau/ : construction, recuit, marge"]
  K --> C["contrôle indépendant :<br/>score Timefold de la réponse"]
  T --> S["état, leçons, violations"]
  C --> S
```

- **Même processus, même API.** Le noyau entre comme un paquet Java sans dépendance dans le service existant : ni conteneur, ni port, ni secret, ni exécution externe de plus. Une interface `Moteur` (lancer, état, arrêter) a deux réalisations.
- **Traduction** en mémoire (pas de fichier N1 : système en lecture seule). L'équivalent Java de `export.py` (environ 200 lignes), contrôlé champ par champ contre lui.
- **Contrôle indépendant.** Avant de répondre, le service rejoue la solution du noyau dans les contraintes Timefold (`SolutionManager`), déjà concordantes avec le banc. Un désaccord sur le niveau dur est un **échec journalisé**, jamais un planning annoncé. Les `violations` et `leconsEnConflit` viennent de là, avec leurs noms d'aujourd'hui.
- **Fautes héritées (B1).** Décomposer les décomptes : fautes entre épinglées (constantes, hors de la recherche) et fautes qui touchent au moins une séance à placer (nulles exigées). Une épinglée hors liste occupe ses enseignants et ses groupes, sans salle.
- **Meilleur partiel (B2).** La construction garde son meilleur état (dur nul) et le rend, avec `n_unplaced` (Q12) ; **jamais** annoncé valide. `EN_MEME_TEMPS` dur : le paquet entier, ou pas du tout (R10b § 4).
- **Arrêt.** Drapeau lu dans `continuer()` ; arrêt sans progrès à la règle actuelle ; meilleure solution publiée à chaque amélioration.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `bench/kernel/java/*`, `bench/verifier/`, contrat (v1.4) | modifiés (E1) | épinglées fautives, meilleur partiel, arrêt | par fichier ≤ 250 lignes |
| `solver/src/main/java/ma/hestim/solver/noyau/*` | déplacés (E2) | sources du noyau, sans les outils d'essai (`EssaiFenetre`, `TemoinFenetre`, `--audit`), qui restent au banc | inchangée |
| `solver/…/moteur/Moteur.java`, `MoteurTimefold.java`, `MoteurNoyau.java` | créés (E4) | une interface, deux moteurs | 60, 90, 120 |
| `solver/…/moteur/Traduction.java` (et une classe par section si besoin) | créé (E3) | `EmploiDuTemps` vers `Donnees` | 200 |
| `EmploiDuTempsController.java`, `application.properties`, `docker-compose.yml` | modifiés (E4) | choix du moteur, défaut `timefold` | + 20 |
| `generation.js`, `rapport.js` | modifiés (E5) | moteur réellement utilisé dans la session et le rapport ; libellé sans « Timefold » en dur | + 30 |
| `bench/adapters/` | créé (E6) | adaptateur du **service** (API), pour noter ce qui est livré | 150 |

## 6. Données et migration

Aucune table, aucune migration. `GenerationSession.config.moteur` (JSON existant) porte le moteur utilisé. Marge (0100) et calendrier (0099) : le noyau les lit déjà au banc, la transmission suit leurs plans ; ce plan n'en dépend pas et ne les bloque pas.

## 7. Sécurité, isolation et exigences produit

Service toujours interne, même jeton, mêmes bornes (`ProblemeRecu`), une limite de 2 calculs. Aucune donnée écrite sur disque ; aucune dépendance ajoutée. Mémoire du noyau à 5 000 leçons : **non mesurée**, point d'arrêt de E4 (1 Go, deux calculs). EP-4 : fautes héritées et séances non placées nommées. Aucun pays supposé.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M1, M18 | étude 14 | appliquées | calculer l'emploi du temps du supérieur ; le noyau résout plus de cas simulés (§ 2), preuve à faire sur le complet |
| Priorité 1 du § « reprendre » | étude 14, ligne 93 | appliquée | expliquer chaque refus : fautes héritées et non placées listées |
| Q-05 | décisions | notée | ce plan donne une sortie possible de Timefold, il ne la décide pas |

Public : le supérieur d'abord ; rien n'est propre à un pays ou à un type d'école.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Sans appareil | sans objet : calcul lancé par l'administration | — |
| B. Connexion lente | écran inchangé, calcul sur le serveur | aucun poids ajouté |
| C. Salle équipée ou non | sans objet | — |

## 8. Tests

- **E1** : les cinq cas de B1 (zéro faute nouvelle, tout le reste placé) ; partiel rendu sur une instance infaisable par construction, épinglées toujours placées ; mutants du coordinateur ; empreintes inchangées sur les instances sans épinglée fautive.
- **E2** : 63 empreintes sans calendrier et 42 fenêtres datées identiques avant et après le déplacement ; suite du banc (670 tests).
- **E3** : `Traduction` contre `export.py`, mêmes tableaux sur toutes les familles du générateur et sur des **problèmes produits par `probleme.js`** (base de test), avec épinglées, distanciel, deux régimes et contraintes déclarées.
- **E4** : contrat de l'API identique pour les deux moteurs (mêmes tests paramétrés) ; arrêt en cours ; deux calculs et un troisième refusé (429) ; score Timefold de la réponse égal au score du noyau ; mémoire à la taille maximale.
- **E5** : `generation.test.js` et `generationContraintes.test.js` avec chaque moteur ; parcours de génération. Une école sans réglage se comporte comme aujourd'hui.
- Graines 301 à 303 et ITC-2007 paires : **scellées**, jamais lues ici.

## 9. Étapes de livraison

Chaque étape a sa PR, sa recette par le coordinateur et son point d'arrêt.

| Étape | Contenu | Branche | Point d'arrêt |
|---|---|---|---|
| E1 | B1, B2, B4 dans le noyau du banc ; contrat v1.4 (`occupation`, champs facultatifs, `n_unplaced`) | banc | un cas de B1 encore vide ; perte de débit > 5 % (médiane, sans épinglée) |
| E2 | déplacement des sources, une seule copie | produit, puis banc | une empreinte différente |
| E3 | traduction et concordance | produit | un champ différent |
| E4 | interface `Moteur`, réglage, contrôle indépendant | produit | désaccord dur avec Timefold ; mémoire > 1 Go |
| E5 | Node, rapport, parcours | produit | parcours rouge |
| E6 | mesure avant et après sur le serveur, au profil **complet** et avec épinglées, critères écrits **avant** ; puis formule de l'adaptation et gel par le chef | banc | une exécution invalide |

E1 peut commencer sans attendre la marge (autres fichiers). E2 à E5 après la fusion de la marge, étape 3, pour ne pas écrire à deux dans `generation/timefold/`.

## 10. Risques et retour arrière

- **Le profil complet n'est pas mesuré (B5)** : le classement du § 2 peut changer. E6 le dira avant toute activation.
- Déterminisme : `SplittableRandom` et une horloge ; une graine fixe ne suffit pas à reproduire un calcul borné en secondes. Le rapport garde graine et nombre de coups.
- Deux moteurs à entretenir le temps de la note : les tests de l'API sont partagés.
- Retour : `SOLVER_MOTEUR=timefold`, sans nouvelle image ni donnée à défaire.

## 11. Hors périmètre

Seuil et publication d'un planning partiel (R10b) ; LNS E4 et suite ; apprentissage (R11) ; six systèmes (R8) ; glisser-déposer ; plusieurs fils ; retrait de Timefold ; mise en production.
