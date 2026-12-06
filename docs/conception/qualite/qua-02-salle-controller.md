# QUA-02 · `salleController.js` — plan court

<!-- Plan court : découpage, aucun code. Premier fichier de la mission QUA-02. -->

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · mission [qua-02](../../plan/missions/qua-02.md) |
| Branche | `refactor/qua-02-salle-controller`, depuis `origin/main` (`0d06663a`) |
| Rédigé par | Alexis et son agent, le 2026-12-05 |
| **Validé** | par le coordinateur, le 2026-12-05 (commentaire sur la PR #369) |

## 1. Objet et critère de « terminé »

**Objet** : premier fichier de la mission QUA-02 (ordre n° 1, `docs/plan/missions/qua-02.md`), `backend/controllers/salleController.js`. Relevé le 2026-12-05 sur `origin/main` : **233 lignes brutes**, dont 179 hors lignes vides et commentaires, pour un plafond de 200 lignes par contrôleur. La moitié du fichier est l'import d'inventaire (`importSalles`, 88 lignes), qui porte des règles métier (bornes, doublons, campus, marge, transaction) là où le README (§ 5) les veut dans `services/`.

**Critère de « terminé »** :
- `npx eslint controllers/salleController.js` ne signale plus la longueur, ni en brut (≤ 200 lignes) ni hors lignes vides et commentaires (≤ 200) ;
- **aucun test modifié** et la suite backend passe entière ;
- les réponses des routes `/api/salles` sont identiques : mêmes codes, mêmes messages, mêmes corps ;
- le contrôleur ne lit plus la connexion (il sort de `CONNEXION_DEJA_IMPORTEE`, `backend/eslint.config.js`) ;
- `node scripts/verifier-neutre.mjs` reste vert.

## 2. Ce qui existe

Relevé du fichier le 2026-12-05 :

| Élément | Lignes | Nature | Où il devrait vivre |
|---|---|---|---|
| `salleIntrouvable(res, id)` | 3 | réponse 404 | contrôleur (reste) |
| `capaciteExamenParDefaut(capacite)` | 3 | lit le réglage `ratio_capacite_examen` | service (règle métier) |
| `preparerSalle(body, res)` | 8 | `preparerCorpsSalle` + réponse 400 | contrôleur (reste) |
| `nomDejaPris(nom, idSalleExclue)` | 4 | unicité du nom, `Salle.unscoped()` | service (règle métier) |
| `getAllSalles` | 28 | lecture, filtres, pagination | contrôleur (reste) |
| `getReferentielSalles` | 3 | listes fermées | contrôleur (reste) |
| `getSalleById` | 5 | lecture | contrôleur (reste) |
| `createSalle` | 20 | validation, unicité, campus, défaut examen | contrôleur, appuyé sur le service |
| `updateSalle` | 22 | idem, plus le rechargement | contrôleur, appuyé sur le service |
| `deleteSalle` | 7 | suppression | contrôleur (reste) |
| `getSallesDisponibles` | 13 | lecture, pagination | contrôleur (reste) |
| `importSalles` | 88 | 1000 lignes au plus, campus par code ou nom, contrôle ligne à ligne, doublons du fichier, marge, transaction tout ou rien | **service** |

Le fichier importe aujourd'hui `sequelize` de `../config/db.js` : c'est ce qui le fait figurer dans `CONNEXION_DEJA_IMPORTEE` (`backend/eslint.config.js`, ligne 27). Seul `importSalles` s'en sert.

Les tests qui couvrent déjà ces routes, sans avoir à les toucher :
- `backend/tests/integration/referentiel.test.js` : import refusé ligne à ligne, `salles: []`, type inconnu, filtre `?campus=`, création ;
- `backend/tests/integration/margeCapacite.test.js` : `marge_places` et `capacite_max` à la création, à la modification et à l'import ;
- `backend/tests/utils/capaciteSalle.test.js` : barèmes de capacité.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du coordinateur |
|---|---|---|---|
| 1 | Mesure de la longueur | viser les deux comptes : **≤ 200 lignes brutes** (233 aujourd'hui) et **≤ 200 hors vides et commentaires** (179 aujourd'hui) | **oui**, les deux comptes |
| 2 | Fichier d'accueil | `backend/services/planning/salles.js`, à côté de `capaciteSalle.js` et `controleChampsSalle.js` | **oui** |
| 3 | Ligne d'exemption ESLint | retirer `"controllers/salleController.js"` de `CONNEXION_DEJA_IMPORTEE` (une ligne) : la liste « ne fait que raccourcir », et le contrôleur n'importe plus la connexion | **oui** |
| 4 | Réponses de l'import | le service rend un résultat discriminé (`refus` / `erreurs` / `crees` + `misesAJour`), le contrôleur garde les messages **mot pour mot** | **oui** |
| 5 | Étendue du découpage | seuls `importSalles`, `capaciteExamenParDefaut` et `nomDejaPris` bougent ; le reste du CRUD ne change pas d'un caractère | **oui** |
| 6 | PR | plan commité seul, poussé, et **PR en brouillon** ouverte pour la relecture ; le code n'arrive qu'après l'accord | **oui** : le plan seul, puis le code sur la même PR |

Validation du 2026-12-05 : fonction S, sans migration ni enjeu de sécurité ; les six réponses sont « oui, ta proposition ». Vérifié de son côté sur `origin/main` : 233 lignes, `enTransaction` dans `models/acces.js` (l. 15), l'exemption dans `CONNEXION_DEJA_IMPORTEE`, et `capaciteSalle.js` et `controleChampsSalle.js` bien présents dans `services/planning/`.

Une demande s'ajoute à la livraison : **montrer que les tests d'import mordent après le déplacement** (§ 8).

## 4. Solution

Nouveau fichier `backend/services/planning/salles.js`, qui reprend mot pour mot la mécanique d'aujourd'hui :

- `importerSalles(lignes)` : les contrôles d'entrée (tableau non vide, 1000 lignes au plus) rendent `{ refus: "<message actuel>" }` ; les contrôles de lignes rendent `{ erreurs }` avec la même structure qu'aujourd'hui (`{ ligne, nom_salle, erreurs }`) ; sinon la transaction écrit et rend `{ crees, misesAJour }` ;
- la transaction passe par `enTransaction` de `models/acces.js` au lieu de `sequelize.transaction` : même comportement pour une école, et la règle R-2 est respectée (le service n'importe plus `config/db.js`) ;
- `capaciteExamenParDefaut(capacite)` et `nomDejaPris(nom, idSalleExclue = null)` y sont déplacés tels quels ;
- les campus, les listes fermées (`TYPES_SALLE`, `RESERVABLE_PAR`), `normaliserTypeSalle`, `normaliserEquipements`, `problemesMarge` et `lireParametre` sont importés dans le service ; le contrôleur n'en garde que ce qu'il utilise encore (`TYPES_SALLE` et `RESERVABLE_PAR` pour `getReferentielSalles`).

Le contrôleur devient fin :

```js
export const importSalles = asyncHandler(async (req, res) => {
    const resultat = await importerSalles(req.body?.salles);
    if (resultat.refus) {
        return res.status(400).json({ message: "Erreur de validation", error: resultat.refus });
    }
    if (resultat.erreurs) {
        return res.status(400).json({ message: "Import refusé : corrigez les lignes signalées", erreurs: resultat.erreurs });
    }
    res.json({ message: "Import terminé", crees: resultat.crees, mises_a_jour: resultat.misesAJour });
});
```

```mermaid
flowchart LR
    R[POST /api/salles/import] --> C[salleController.importSalles<br/>lit req.body.salles, répond]
    C --> S[services/planning/salles.js<br/>contrôles + transaction]
    S --> M[(Salle, Campus)]
    S --> P[lireParametre<br/>ratio_capacite_examen]
    S --> C2[refus / erreurs / crees + misesAJour]
    C2 --> C
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/qualite/qua-02-salle-controller.md` | créé | ce plan | ~130 lignes |
| `backend/services/planning/salles.js` | créé | import d'inventaire, unicité du nom, défaut d'examen | ~115 lignes |
| `backend/controllers/salleController.js` | modifié | CRUD mince, import délégué | ~135 lignes brutes |
| `backend/eslint.config.js` | modifié | retrait de la ligne d'exemption (question 3) | −1 ligne |
| `docs/plan/modules/QUA-qualite-docs.md` | modifié | état du découpage (à la livraison, pas dans ce commit) | quelques lignes |
| `docs/sessions/2026-12-05-qua-02-salle-controller.md` | créé | fiche de session (à la livraison) | — |

`docs/plan/suivi.md` n'est pas touché : le coordinateur le tient.

## 6. Données et migration

Sans objet : aucune table, aucune colonne, aucune migration. L'import écrit les mêmes champs qu'aujourd'hui, dans la même transaction.

## 7. Sécurité, isolation et exigences produit

- **Isolation (EP-12, R-2)** : la transaction passe par `models/acces.js`, donc par la connexion de l'école courante ; aucune connexion directe ne subsiste hors de `models/` pour ce fichier.
- **Droits** : inchangés — `POST /api/salles/import` reste sous `authenticateToken` et `requireAdmin` (`routes/salleRoutes.js`).
- **Entrées** : mêmes bornes qu'aujourd'hui (1000 lignes au plus, entiers positifs, `capacite_examen` entre 0 et la capacité, `reservable_par` dans la liste fermée, marge bornée par `problemesMarge`). Aucune requête SQL écrite à la main.
- **Neutralité** : aucun nom d'école, aucune adresse en dur ; `scripts/verifier-neutre.mjs` doit rester vert.

## 8. Tests

Aucun test n'est modifié ni ajouté : le découpage est prouvé par ceux qui existent.

```text
cd backend
npx jest tests/integration/referentiel.test.js tests/integration/margeCapacite.test.js tests/utils/capaciteSalle.test.js
npx eslint controllers services
npm test
```

Puis, à la racine : `node scripts/verifier-neutre.mjs`.

Attendu : mêmes résultats qu'avant le découpage (747 tests backend, 59 suites, au relevé du 5 décembre).

### Preuve que les tests mordent (demandée par le coordinateur)

Aucun test n'étant modifié, la seule preuve que le service déplacé est bien celui qu'ils couvrent est une mutation volontaire, faite puis défaite, et jamais commitée :

1. retirer du service le contrôle des doublons du fichier (`nomsVus`) ;
2. relancer `tests/integration/referentiel.test.js` : il doit échouer sur « import tout ou rien : une ligne invalide annule tout et chaque erreur est listée », la ligne 4 (salle en double) n'étant plus signalée ;
3. remettre le contrôle, relancer : vert.

Les deux sorties sont recopiées dans la PR.

## 9. Étapes de livraison

1. Ce plan, commité seul, poussé, PR en brouillon ouverte pour validation. **Aucune ligne de code avant l'accord.**
2. Plan validé : création de `services/planning/salles.js`, contrôleur réduit, retrait de la ligne d'exemption ESLint.
3. Vérifications du § 8, puis commit du code.
4. Fiche de session et ligne d'état dans le module QUA, commit.
5. PR sortie du brouillon, corps à jour, CI surveillée jusqu'au vert.

## 10. Risques et retour arrière

- **Changement de comportement invisible** : la seule différence prévue est l'accès à la connexion (`enTransaction` au lieu de `sequelize`) ; il est couvert par les tests d'import existants.
- **Message de réponse reformulé** : interdit par le critère ; les messages sont recopiés mot pour mot.
- **`routes/salleRoutes.js` enveloppe déjà `importSalles` dans `asyncHandler`** : double enveloppe sans effet, laissée telle quelle (hors périmètre) pour ne pas mélanger découpage et nettoyage.
- **Retour arrière** : la branche ne touche qu'un contrôleur, un service neuf et une ligne d'ESLint ; il suffit de fermer la PR.

## 11. Hors périmètre

- Les autres contrôleurs de plus de 200 lignes (`authController.js`, `statistiquesController.js`, `emploiDuTempsController.js`, `etudiantController.js`, `enseignantController.js`, `affectationController.js`, `demandeReportController.js`, `userController.js`, `conflitController.js`) : une branche chacun, plus tard.
- `backend/routes/salleRoutes.js` et la double enveloppe `asyncHandler`.
- Le filtre par campus de `getAllSalles` et le CRUD, qui restent dans le contrôleur.
- L'interface et le mobile.
