# Correctif · import des enseignants : champs obligatoires vérifiés avant toute écriture — plan court

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · chantier ouvert le 2026-11-21 (correctif d'un écran de mise en place de l'école) |
| Branche | `fix/adm-import-enseignants` |
| Rédigé par | Claude Code (Opus 5.5), coordinateur de nuit, le 2026-12-05, d'après la recette QUA-13 lot a |
| **Validé** | par le coordinateur le 2026-12-05 (correctif S, sans migration, sans choix de produit ; délégation du chef, `AGENTS.md`) ; la question 2 ci-dessous reste au chef et n'est pas traitée ici |

## 1. Objet et critère de « terminé »

La recette QUA-13 (lot a) importe un enseignant sans `departement` : l'écran affiche l'erreur brute de Sequelize (« notNull Violation ») et, plus grave, le compte `Users` est déjà créé (et l'invitation envoyée) quand `Enseignant.create` échoue. Il reste un compte enseignant sans fiche.

Terminé quand :
- une ligne sans `specialite` ou sans `departement` est refusée **avant toute écriture**, avec un message en français qui nomme le champ manquant ; aucun compte n'est créé, aucune invitation n'est envoyée ;
- si la création de la fiche échoue pour une autre raison, le compte créé pour cette ligne est annulé (transaction par ligne) et l'invitation n'est pas envoyée ;
- les autres lignes du même fichier sont importées comme avant (pas de « tout ou rien » : c'est ADM-03) ;
- un test d'intégration de régression le prouve ; le reste de `enseignants.test.js` reste vert.

## 2. Ce qui existe

- `backend/models/Enseignant.js:13-20` : `specialite` et `departement` sont `allowNull: false`.
- `backend/controllers/enseignantController.js` (360 lignes, au-dessus des 200 d'un contrôleur) :
  - `importEnseignants` (l. 238 et suivantes) ne vérifie que `email`, `nom`, `prenom` (l. ~256) ;
  - il crée le compte (l. 296) et envoie l'invitation (l. 306), puis crée la fiche (l. 323) avec `specialite || null`, `departement || null` : l'échec arrive après le compte ;
  - `colonnesP3Import` (l. 227) valide déjà les colonnes facultatives « avant toute création (pas de compte orphelin) » : même principe, à étendre.
- Le site (`frontend/src/components/enseignants/useEnseignants.js:166`) affiche `e.error` ligne par ligne : un message clair du serveur suffit. Le formulaire unitaire marque déjà le département obligatoire (`FormulairesEnseignant.jsx:28`).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Le message | « Champs requis manquants : département » (ou « spécialité », ou les deux), dans le style de la vérification actuelle | coordinateur : oui | non |
| 2 | **Hors de ce correctif, pour le chef** : une ligne dont l'adresse appartient déjà à un compte d'un autre rôle (étudiant, administrateur) fait passer ce compte au rôle `enseignant` (l. 309), même si la suite échoue | refuser la ligne (« cette adresse appartient à un compte qui n'est pas enseignant ») ; question de sécurité et de produit, **au chef** | — | non (pas traité ici) |

## 4. Solution

1. Avant toute requête en base, pour chaque ligne : `specialite` et `departement` non vides après `trim`, sinon erreur de ligne et `continue`.
2. La création du compte, la mise à jour de rôle existante (inchangée, question 2) et la création de la fiche passent dans **une transaction par ligne** ; l'invitation part **après** la validation de la transaction.
3. Pour ne pas grossir le contrôleur, la validation d'une ligne (`colonnesP3Import`, `nombreOuNull` et la nouvelle vérification) sort dans `backend/services/enseignants/ligneImport.js`.

```mermaid
sequenceDiagram
    participant C as importEnseignants
    participant V as ligneImport
    participant B as Base (transaction par ligne)
    participant M as Invitation
    C->>V: verifierLigne(ligne)
    V-->>C: erreur (champ manquant) → ligne refusée, rien n'est écrit
    C->>B: Users.create, Enseignant.create (même transaction)
    B-->>C: échec → annulation, aucune invitation
    C->>M: envoyerInvitation, après la validation
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `backend/services/enseignants/ligneImport.js` | créé | validation d'une ligne d'import (champs requis, colonnes facultatives) |
| `backend/controllers/enseignantController.js` | modifié | appel de la validation, transaction par ligne, invitation après validation ; taille en baisse |
| `backend/tests/integration/enseignants.test.js` | modifié | tests de régression |
| `docs/plan/modules/ADM-administration.md` | modifié | une ligne sur le correctif |
| fiche de session | créée | — |

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

Route inchangée (`requireAdmin`). Moins de comptes créés par erreur, et aucune invitation envoyée pour une ligne refusée. La question 2 (changement de rôle d'un compte existant) relève de la sécurité : elle est posée au chef, pas traitée ici.

## 8. Tests

1. Une ligne sans `departement` : `errorCount` 1, message qui contient « département », **aucun** `Users` avec cette adresse, aucune invitation.
2. Une ligne sans `specialite` : idem avec « spécialité ».
3. Un fichier de deux lignes, l'une valide, l'autre sans département : la première est créée, la seconde refusée.
4. Régression rouge : le test 1 échoue sur `main` (le compte existe), vert avec le correctif.
