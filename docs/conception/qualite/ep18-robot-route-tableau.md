# EP-18 · Robot Route au tableau (résultat de classe) — conception

| | |
|---|---|
| Module | [JEU](../../plan/modules/JEU-jeux-pedagogiques.md) · exception hors chantier (parcours sans appareil) |
| Branche | `feat/ep18-robot-route-tableau` |
| Rédigé par | agent de Cursor, le 2026-11-29 |
| **Validé** | par Claude20022002 le 2026-11-29 (outil de questions), toutes les propositions ; sans migration (0092 pris par BIB-06 ; 0093 si champ dédié plus tard) |

Code après ce visa (sans migration).

## 1. Objet et critère de « terminé »

En salle avec projecteur (C1), la classe joue **Robot Route** au tableau. L'enseignant saisit le programme que la classe propose. Le résultat est celui de la **classe** : aucune `JeuProgression` individuelle.

C'est fini quand :

1. `robot-route` déclare le mode `collectif` (en plus d'`individuel`) ;
2. l'enseignant lance une session collective Robot Route, projette un défi, saisit un programme ;
3. `reussi` sur la session reflète `evaluerSimulation` ; aucun élève n'est marqué « défi réussi » pour autant ;
4. les neuf autres simulations restent hors `collectif` ;
5. les tests du § 8 passent, dont un qui mord.

## 2. Ce qui existe

| | |
|---|---|
| Terminal collectif | `modes: ['individuel','collectif']` ; `jouerCommande` (`sessions.js` l. 187-206) tape une commande texte ; `SessionJeu.commandes` + `reussi` ; `TableauCollectif.jsx`. |
| Simulations | `modesDuJeu` défaut `['individuel']` (`catalogue.js` l. 33). `robot-route.js` sans `modes`. |
| Essai individuel | `essayerSimulation` (`simulations.js`) → `sauvegarderReussite` (progression par élève). |
| Réponse Robot | moteur `robot` : `{ programme: string }` (`shared/simulations/moteurs/robot.js`). |

Le chemin terminal ne convient pas tel quel : Robot Route n'est pas une suite de commandes shell, c'est un programme `NESW`.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Faut-il une migration ? | **Non** : réutiliser `SessionJeu.commandes` pour stocker le programme courant (une entrée string = le programme), et `reussi` pour le succès de classe. Si le chef préfère un champ `reponse` JSON dédié, demander **0092** au coordinateur (rien réservé ici). | selon la proposition (sans migration ; 0093 si besoin plus tard) | oui |
| 2 | Les élèves connectés peuvent-ils proposer un programme (comme les propositions du terminal) ? | Non dans cette première version : seul l'enseignant tape au tableau. Les `PropositionJeu` du terminal restent pour le terminal. | selon la proposition | non |
| 3 | Un succès de classe compte-t-il dans l'historique enseignant ? | Oui, via l'état de la session (`reussi`) ; pas dans `JeuProgression` des élèves. | selon la proposition | non |

## 4. Solution

1. Ajouter `modes: ['individuel', 'collectif']` sur `robot-route`.
2. Étendre le lancement de session : si le jeu est une simulation en collectif, initialiser `commandes: []`, `id_defi` = premier défi (comme le terminal).
3. Nouvelle opération `jouerProgrammeClasse` (ou généralisation claire à côté de `jouerCommande`) : valide via `evaluerSimulation`, met à jour `commandes` / `reussi`, **n'appelle pas** `sauvegarderReussite`.
4. UI : réutiliser la coquille de session collective ; à la place du terminal, le panneau Robot Route (grille + saisie programme), branché sur la nouvelle API.

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant C as Classe (orale)
    participant S as Planner
    E->>C: Propose le défi au tableau
    C-->>E: Programme (N,E,S,W…)
    E->>S: jouerProgrammeClasse(programme)
    S->>S: evaluerSimulation (sans JeuProgression)
    S-->>E: session.reussi vrai ou faux
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/simulations/catalogue/robot-route.js` | modifié | `modes` collectif | +1 ligne |
| `backend/services/jeux/sessions.js` | modifié | jouer programme de classe | sous 300 |
| `backend/routes` jeux | modifié | route collective simulation | +quelques lignes |
| `frontend/.../TableauCollectif` ou voisin | modifié / créé | UI Robot au tableau | sous 200 |
| i18n sessionsJeu | modifié | libellés | quelques clés |
| tests serveur + front unitaires | créé / modifié | § 8 | — |
| `docs/sessions/` | créé | fiche | — |

## 6. Données et migration

**Proposition : aucune migration.** `commandes` (JSON) et `reussi` existent déjà sur `SessionJeu`.

Alternative (si le chef refuse de surcharger `commandes`) : colonne `reponse` JSON nullable — **demander 0092 au coordinateur**, ne rien réserver dans ce plan.

Base neuve / remplie : inchangée si pas de migration. Les sessions terminal collectives restent valides.

## 7. Sécurité, isolation et exigences produit

- Seul l'enseignant auteur de la session joue au tableau.
- Pas de réussite individuelle furtive (point critique du visa question 4).
- EP-18 A (élève sans appareil) et C1 (projecteur). C2 : sans projecteur, ce chemin n'est pas le bon (papier / autre jeu plus tard).
- EP-19 : pas de media nouveau.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| Q4 plan d'ensemble | EP-18 sans appareil | appliquée | résultat de classe ; Robot Route d'abord |
| QJE-18 q.9 | conception jeux | appliquée | rejeu simulation = fonction nouvelle, bornée à un jeu |
| M-14 | EP-18 | appliquée en partie | terminal déjà là ; simulation ici |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| **A** | L'élève sans appareil participe oralement ; l'enseignant saisit | test sans `JeuProgression` |
| **B** | Besoin du réseau pour enregistrer ; pas de mode hors ligne | hors sujet |
| **C1** | Projecteur + session collective | parcours enseignant |
| **C2** | Sans projecteur : hors périmètre de cette fonction | — |

## 8. Tests

- Unité : `modesDuJeu(robot-route)` contient `collectif` ; les autres simulations non.
- Intégration qui mord : succès de classe → `session.reussi === true` et `JeuProgression.count` pour les élèves de la session **inchangé** ; programme invalide → 400 ; jeu sans mode collectif → 400.
- Régression : terminal `jouerCommande` inchangé ; essai individuel Robot Route crée toujours une progression.

## 9. Étapes de livraison

1. Plan visé (dont la question migration).
2. Catalogue `modes` + API collective + tests serveur.
3. UI tableau Robot Route.
4. Fiche ; PR.

## 10. Risques et retour arrière

Retirer `collectif` du catalogue annule le lancement. Sessions déjà ouvertes restent lisibles. Ne pas généraliser aux neuf autres jeux dans cette branche.

## 11. Hors périmètre

Les neuf autres simulations. Propositions d'élèves connectés. Progression individuelle. Modification du moteur robot.
