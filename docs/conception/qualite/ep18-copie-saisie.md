# EP-18 · Copie saisie par l'enseignant — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · exception hors chantier (parcours sans appareil, suite du plan d'ensemble) |
| Branche | `feat/ep18-copie-saisie` |
| Rédigé par | agent de Cursor, le 2026-11-29 |
| **Validé** | par Claude20022002 le 2026-11-29 (outil de questions), toutes les propositions |

Code après ce visa (migration 0090).

## 1. Objet et critère de « terminé »

L'enseignant crée et remplit la copie d'un élève qui n'a pas ouvert la passation (pas d'appareil). La copie est une tentative de l'élève, marquée `origine = enseignant`.

C'est fini quand :

1. l'enseignant choisit une passation et un élève de la classe, puis saisit les réponses (ou les notes à la main) ;
2. la tentative porte `origine = enseignant`, sans chronomètre ;
3. une deuxième copie du même élève sur la même passation est refusée s'il en a déjà une ;
4. les résultats affichent la marque « saisie par l'enseignant » ;
5. les tests du § 8 passent, dont un qui mord.

## 2. Ce qui existe

Lignes sur `origin/main` (`590fb724`).

| | |
|---|---|
| Impression (M-2a, #299) | `frontend/src/pages/studio/feuilleQuiz.js`, `shared/quiz/studio/feuille.js` : feuille sans bonnes réponses. |
| Création de copie | `commencer` dans `backend/services/studio/tentatives.js` (l. 79-108) : seule l'étudiant (ou l'essai enseignant) crée une `TentativeQuiz`. |
| Note à la main | `noterCopieAMain` (`sessions.js` l. 213) : exige une copie déjà là (`copieDe`). |
| Modèle | `TentativeQuiz` dans `backend/models/studio.js` (l. 106-128) : pas de colonne `origine`. Table `TentativesQuiz`. |
| Résultats | `Resultats.jsx` + `CopieDialog.jsx` : liste des copies, correction question par question. |

Lectures qui supposent aujourd'hui « toute copie vient de l'élève » (à étendre, puis contracter) :

- `commencer` / `verifierAcces` : rôle `etudiant` pour ouvrir ;
- `tentativeDe` : `id_user` = utilisateur connecté ;
- totaux et « meilleure copie » des résultats : aucune distinction d'origine ;
- éventuels écrans qui disent « l'élève a commencé » sans lire une origine.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Qui choisit l'élève ? | L'enseignant, parmi les étudiants du groupe de la passation (déjà connus de la session). | selon la proposition | oui |
| 2 | Saisie des réponses ou seulement notes à la main ? | Les deux : l'enseignant remplit `reponses` comme l'élève, puis peut noter à la main (`main: true`) ; chronomètre absent (`echeance` null). | selon la proposition | oui |
| 3 | Une copie élève déjà ouverte empêche-t-elle la saisie ? | Oui : s'il existe déjà une tentative de cet élève sur la passation, refus 409. Pas de fusion. | selon la proposition | non |
| 4 | L'étape 5 (test terminal collectif sans téléphone) entre-t-elle ici ? | Oui, **dernière étape de livraison de cette branche**, sans migration : un test d'intégration qui fige `jouerCommande` avec `texte` seul (aucun élève connecté). Robot Route reste à `feat/ep18-robot-route-tableau`. | selon la proposition | non |

## 4. Solution

L'enseignant, depuis les résultats d'une passation, ouvre « Saisir une copie », choisit l'élève, crée la tentative (`origine = enseignant`, `echeance = null`, `debut` = maintenant), remplit les réponses, rend la copie. `noterCopieAMain` continue de servir.

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant S as Planner
    participant B as TentativesQuiz
    E->>S: Saisir copie (id_session, id_user élève)
    S->>B: create origine=enseignant, sans échéance
    E->>S: Réponses / notes à la main
    S->>B: update reponses, corrections, statut rendue
    S-->>E: Résultats avec marque « saisie enseignant »
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0090-tentative-origine.js` | créé | colonne `origine` | court |
| `backend/models/studio.js` | modifié | champ `origine` sur `TentativeQuiz` | +quelques lignes |
| `backend/services/studio/sessions.js` | modifié | `creerCopieSaisie`, vue avec origine | sous 300 |
| `backend/routes/studioQuizRoutes.js` | modifié | `POST /sessions/:id/copies-saisies` | +quelques lignes |
| `frontend/src/components/studio/resultats/` | créé / modifié | dialogue de saisie | sous 200 |
| `frontend/src/i18n` (clés studio.resultats) | modifié | libellés FR/EN | quelques clés |
| `backend/tests/…` (unité + intégration) | créé / modifié | § 8 | — |
| `docs/conception/qualite/ep18-sans-appareil.md` | modifié | ligne Validé + réponses 1, 3, 4 | — |
| `docs/sessions/` | créé | fiche | — |

`suivi.md` : non touché (le coordinateur reporte 0090).

## 6. Données et migration

- **0090** (réservée par le coordinateur, 29 nov.) : `ALTER TABLE TentativesQuiz ADD origine VARCHAR(20) NOT NULL DEFAULT 'eleve'` (ou ENUM métier `eleve` \| `enseignant`).
- Étendre : défaut `eleve` pour toutes les lignes existantes.
- Contracter : lectures et écrans qui supposent une origine unique lisent `origine` ; affichage de la marque seulement si `enseignant`.
- Base neuve : colonne présente, défaut `eleve`.
- Base remplie : copies déjà là restent `eleve` ; aucune réécriture des scores.
- Descente : retire la colonne (après sauvegarde).

## 7. Sécurité, isolation et exigences produit

- Seul l'auteur de la passation (`session.id_user`) crée une copie saisie ; l'élève appartient au groupe de la session.
- Donnée d'élève nommée (comme une copie en ligne).
- EP-18 A et C2 : l'élève ne se connecte pas. EP-19 : pas de nouveau paquet ; écran résultats existant.
- Aucun pays, devise ni fuseau en dur.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| M-2, réponse 8 | EP-18 | appliquée | impression déjà livrée ; ici la copie |
| Parcours bloquants | parcours-par-role | appliquée | réponse individuelle sans appareil |
| QJE-11 | module QUI | écartée | pas de photo de QCM |
| N3 | 14-reprendre | sans objet | pas de téléchargement nouveau |
| M18 | 14-reprendre | appliquée | public supérieur d'abord |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| **A** | L'enseignant saisit la copie ; l'élève n'a pas d'appareil | test création `origine=enseignant` |
| **B** | La saisie attend le réseau (rien de hors ligne nouveau) | hors sujet ; MOB-08 pour l'appel |
| **C1 / C2** | C2 : impression avant (M-2a), saisie après ; C1 : même saisie en salle | parcours enseignant |

## 8. Tests

- Unité : défaut `origine = eleve` ; refus d'une deuxième copie ; `echeance` null pour une saisie.
- Intégration qui mord : sans droit sur la passation → 404/403 ; avec droit → copie `origine=enseignant` dans les résultats ; une copie élève déjà là → 409.
- Régression : `noterCopieAMain` sur une copie `eleve` inchangé.
- Étape 5 : session `collectif` terminal, `jouerCommande({ texte })` sans participation d'élève → défi réussi possible.

## 9. Étapes de livraison

1. Ce plan, visé par le chef.
2. Migration 0090 + modèle + service + route + tests serveur.
3. Écran de saisie dans les résultats + i18n.
4. Test terminal collectif (étape 5 du plan d'ensemble), sans migration.
5. Fiche de session ; PR après visa.

## 10. Risques et retour arrière

Colonne retirée plus tard si besoin ; copies saisies restent en base. Ne pas mélanger avec le mode `direct` du Studio.

## 11. Hors périmètre

Impression (faite). Sondage papier. Robot Route au tableau. QJE-11. Modification des moteurs de correction.
