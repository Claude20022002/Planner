# EP-18 · Sondage papier (dépouillement) — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · exception hors chantier (parcours sans appareil) |
| Branche | `feat/ep18-sondage-papier` |
| Rédigé par | agent de Cursor, le 2026-11-29 |
| **Validé** | par Claude20022002 le 2026-11-29 (outil de questions), toutes les propositions ; condition Q2 : l'affichage additionne ligne et papier par choix, aucune voix en ligne à part sous le seuil d'anonymat |

Code après ce visa (migration 0091).

## 1. Objet et critère de « terminé »

Après un vote à main levée ou sur papier, l'enseignant saisit un **nombre de voix par choix**. Aucun nom d'élève. Le total affiché = voix en ligne + papier.

C'est fini quand :

1. l'enseignant qui gère la classe pose les nombres `papier` ;
2. chaque enregistrement **remplace** le précédent papier (ne s'additionne pas à lui-même) ;
3. le total ne dépasse pas l'effectif (refus serveur) ;
4. un étudiant ne peut pas écrire `papier` ;
5. aucune `SondageParticipation` n'est créée pour le papier ;
6. les tests du § 8 passent, dont un qui mord.

## 2. Ce qui existe

| | |
|---|---|
| Modèle | `SondageChoix` (`backend/models/SondageChoix.js`) : `reponses` entier, défaut 0. Table `SondagesChoix`. Pas de colonne `papier`. |
| Totaux | `vueEnseignant` (`sondages.js` l. 68-78) : `total = somme(reponses)` ; anonymat S-7 si total &lt; seuil. |
| Réponse élève | `repondre` (l. 138-157) : rôle étudiant seulement ; `SondageParticipation` + `increment("reponses")`. |
| Droits | `classeAutorisee` / `sondageAutorise` avec `gerer: true` pour créer, clore, supprimer. |

Lectures qui traitent `reponses` comme le seul compteur (à étendre) : `vueEnseignant`, tests d'intégration `sondages.test.js` (schéma de table l. 171), éventuel export ou graphique côté front.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Remplacement ou ajout à chaque enregistrement ? | Remplacement : le corps envoie le tableau complet `{ id_choix, papier }[]` ; chaque `papier` écrase la valeur précédente. | selon la proposition | oui |
| 2 | Le seuil d'anonymat S-7 compte-t-il le papier ? | Oui : `total = somme(reponses + papier)` pour la visibilité des compteurs. | **seuil sur les voix en ligne** (décision du chef du 29 nov.) : `papier` toujours affiché ; `reponses` et `total` par choix nuls sous `SEUIL_ANONYMAT` réponses en ligne | oui |
| 3 | Peut-on saisir le papier sur un sondage encore ouvert ? | Oui, tant que l'enseignant gère la classe ; utile si une partie a répondu en ligne et le reste à main levée. | selon la proposition | non |
| 4 | Effectif : inscrits du groupe ou présents du jour ? | Effectif du groupe (`etudiantsDeLaClasse`), comme aujourd'hui pour `effectif` dans la vue. | selon la proposition | non |

## 4. Solution

Bouton « Dépouiller le papier » sur le sondage (enseignant). Formulaire : un entier ≥ 0 par choix. Serveur : vérifie `somme(reponses_i + papier_i) ≤ effectif`, puis met à jour les colonnes `papier`.

```mermaid
sequenceDiagram
    participant E as Enseignant
    participant S as Planner
    participant C as SondagesChoix
    E->>S: POST papier (nombres par choix)
    S->>S: total ligne+papier ≤ effectif ?
    alt trop de voix
        S-->>E: 409
    else ok
        S->>C: UPDATE papier (remplacement)
        S-->>E: vue avec totaux
    end
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0091-sondage-papier.js` | créé | colonne `papier` | court |
| `backend/models/SondageChoix.js` | modifié | champ `papier` | +1 ligne |
| `backend/services/cours/sondages.js` | modifié | `depouillerPapier`, totaux | sous 250 |
| `backend/routes/` (sondages) | modifié | route enseignant | +quelques lignes |
| Front espace de cours (composant sondage) | modifié | formulaire nombres | sous 150 ajout |
| i18n FR/EN | modifié | libellés | quelques clés |
| tests unitaires + intégration | modifié | § 8 | — |
| `docs/sessions/` | créé | fiche | — |

## 6. Données et migration

- **0091** : `ADD papier INT NOT NULL DEFAULT 0` sur `SondagesChoix`.
- Étendre : sondages existants à `papier = 0`.
- Contracter : `vueEnseignant` et tout total utilisent `reponses + papier` ; la réponse en ligne ne touche que `reponses`.
- Base neuve / remplie : défaut 0, aucune participation inventée.
- Descente : retire `papier`.

## 7. Sécurité, isolation et exigences produit

- Seul qui gère la classe écrit `papier`.
- Aucun nom (S-6) : pas de `SondageParticipation` pour le papier.
- EP-18 A/C2. EP-19 : pas de média nouveau.
- Aucun pays en dur.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| M-16 | EP-18 | écartée pour le seul dépouillement | visa question 3 du plan d'ensemble |
| S-6, S-7 | conception sondages | appliquées | anonymat ; **seuil sur les voix en ligne** (décision du chef du 29 nov.), papier toujours visible |
| Parcours bloquants | parcours-par-role | appliquée | sondage sans appareil |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| **A** | Vote papier / main levée, saisie des nombres | test dépouillement |
| **B** | Saisie quand le réseau est là | hors ligne non promis |
| **C1 / C2** | C2 : dépouillement après la séance | parcours enseignant |

## 8. Tests

- Unité : total = ligne + papier ; remplacement (poser 3 puis 1 → 1, pas 4).
- Intégration qui mord : enseignant pose 3 et 1 → total +4 ; étudiant sur la route papier → 403 ; total &gt; effectif → 409 ; aucune ligne `SondageParticipation` ajoutée.
- Schéma : `describeTable` contient `papier`.
- Régression : `repondre` n'incrémente que `reponses`.

## 9. Étapes de livraison

1. Plan visé par le chef.
2. Migration 0091 + modèle + service + route + tests.
3. Écran de dépouillement.
4. Fiche ; PR.

## 10. Risques et retour arrière

Colonne retirable. Les nombres papier déjà saisis restent jusqu'à effacement manuel (réécriture à 0).

## 11. Hors périmètre

Copie saisie. Jeux. Vote nominal. Modification du seuil d'anonymat lui-même.
