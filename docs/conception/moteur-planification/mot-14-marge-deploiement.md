# MOT-14 · Marge de capacité : saisie et déploiement — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) et [EDT](../../plan/modules/EDT-emploi-du-temps.md) · programme MOT-14 |
| Branche | `feat/mot-14-marge-deploiement`, depuis `main` `202bc604` |
| Taille | **M, migration** (0100 proposée, à réserver après le visa ; 0099 est proposée pour le calendrier) |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 2026-12-03 |
| **Validé** | par Claude20022002 le 2026-12-03, avec toutes les propositions ; **amendé le 2026-12-04** (questions 9 à 12, réponses du chef, § 3 bis) |

## 1. Objet et critère de « terminé »

Le chef a validé la marge le 3 décembre (cours +10 % et 5 places, amphi +10 %, labo, informatique et atelier 0 % ; coûts 2, 6, 18 ; passe finale), codée dans le banc, le noyau et Timefold **sans fusion**. Tant que le déploiement et la saisie refusent
tout dépassement, une séance placée grâce à la marge serait **sautée** au déploiement. Ce plan les met d'accord.

**Terminé quand** : une seule fonction décide si une salle convient à un effectif ; le calcul, le déploiement, la saisie, l'assistant, les imprévus, la recherche de salle et les réservations l'utilisent ; chaque dépassement accepté se voit (places, pourcentage) ;
une école sans marge se comporte comme aujourd'hui, au point près ; la CI et les parcours sont verts.

## 2. Ce qui existe (lu sur `main`)

| Contrôle | Où | Aujourd'hui |
|---|---|---|
| Déploiement et saisie | `services/planning/affectationRules.js:253` | bloquant dès 1 place |
| Assistant (salles proposées, deux endroits) | `assistant.js:90`, `:172` | filtre SQL `capacite >=` |
| Imprévus (salle de repli) | `imprevus.js:135` | `>=` |
| Recherche de salle | `controllers/emploiDuTempsController.js:444` | filtre SQL |
| Réservations | `reservations.js:89` | bloquant |
| Examens | `examens.js:41`, `:100` | capacité d'examen à part : **hors périmètre** |
| Calcul | `probleme.js:156` n'envoie que `capacite` | à compléter (`tolerance`, `hard_cap`) |
| Timefold avec marge | `etude/mot-14-marge-timefold` (`f003c9a3`, 10 fichiers) | à reprendre par une PR à part, `main` d'abord |
| Types | `config/referentiel.js:6` : aussi « Salle TD » et « Salle de réunion » | défaut **non décidé** (question 2) |

## 3. Questions et réponses

| N° | Question | Proposition par défaut | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Où régler la marge : écran « Configuration », ou fichier ? | **valeurs du moteur (MP-1), par type de salle**, dans l'écran « Configuration » existant : datées, versionnées ; plus une exception par salle (question 3) | **oui** (3 déc.) | écran |
| 2 | Défaut pour « Salle TD » et « Salle de réunion » ? | TD : comme une salle de cours ; réunion : 0 % | **oui** (3 déc.) | valeurs |
| 3 | Exception par salle ? | **oui** : deux colonnes facultatives sur `Salle`, `marge_places` et `capacite_max` | **oui** (3 déc.) | migration |
| 4 | **Capacité de sécurité** : deux politiques d'universités publiques interdisent tout dépassement (Trinity College § 6.3.2 ; Strathclyde, point 31 : « under no circumstances »). La marge s'applique-t-elle si `capacite_max` n'est pas renseignée ? | **non au départ** : marge à 0 tant que l'école ne l'a pas activée elle-même, en confirmant que la capacité saisie n'est pas la limite de sécurité | **oui** (3 déc.) | sécurité, produit |
| 5 | À la saisie à la main, un dépassement dans la marge : permis ou averti ? | **averti**, avec places et pourcentage ; au-delà : bloquant, comme aujourd'hui | **oui** (3 déc.) | saisie |
| 6 | Réservations (hors cours) : la marge s'applique-t-elle ? | **non** | **oui** (3 déc.) | périmètre |
| 7 | Salle libre plus grande disponible : le déploiement refuse-t-il un dépassement évitable ? | non : la passe finale du moteur s'en charge ; le rapport le signale | **oui** (3 déc.) | déploiement |
| 8 | Où voir les dépassements ? | dans le rapport de génération : séance, salle, places de trop, pourcentage | **oui** (3 déc.) | écran |

## 3 bis. Amendement du 4 décembre (constats de Codex, réponses du chef)

| N° | Constat | Réponse du chef |
|---|---|---|
| 9 | Timefold ne lit que `capacite`, et `comptages.js:44` compare l'effectif à la capacité nominale | transmission au solveur, comptages et essai de bout en bout à **l'étape 4**, ensemble ; à l'étape 3, bornes côté Node et déploiement essayé avec une réponse **simulée** du solveur |
| 10 | MP-1 n'a pas de portée « type de salle » | **deux valeurs de portée établissement, indexées par type, à 0** ; marge **inactive** jusqu'à l'activation explicite par l'école, à l'étape 5 |
| 11 | `Salle.marge_places` : combinaison avec la marge du type non écrite | elle **remplace** la marge du type pour cette salle (0 = aucune marge) ; vide = marge du type ; `capacite_max` s'applique toujours |
| 12 | Salle sans `capacite_max`, marge activée | la marge **s'applique** (pas de plafond dur par défaut, confirmation de l'école) ; avant l'activation, aucune marge nulle part |

Choix techniques du coordinateur (réversibles) : `SAL.CAPACITE.MARGE_PCT` et `SAL.CAPACITE.MARGE_PLACES`, type `structure` (type de salle vers nombre), `niveaux` G, `modifiable` « non » tant que l'étape 5 n'existe pas, donc refusées à l'écriture. Dans `MARGE_PLACES`, `null` = pas de plafond en places (amphi) ; type absent = 0.
Le lecteur commun reçoit `active`, **faux** à l'étape 3 : les tests l'activent, le produit jamais. Le seul contrôle de l'assistant concerné est celui des salles proposées ; `proposerCreneauxReservation` reste strict (question 6).

## 4. Solution

```mermaid
flowchart LR
  T["Marge par type (MP-1)"] --> F["placesAdmises(salle)<br/>limite et excès"]
  E["Exception par salle"] --> F
  F --> C["Calcul"]
  F --> D["Déploiement"]
  F --> S["Saisie, assistant, imprévus, recherche"]
```

Une fonction pure `services/planning/capaciteSalle.js` (60 lignes) : `limite`, `exces`, mêmes formules que le contrat § 3.6 (concordance testée contre `bench/margin.py` sur un fichier commun, comme MOT-13b). Les filtres SQL deviennent un filtre après lecture (moins de 2 000 salles).

## 5. Fichiers

`capaciteSalle.js` et son test (créés) ; les six contrôles du § 2 (modifiés, sans examens ni réservations) ; `generation/timefold/probleme.js` (bornes préparées, pas transmises), `rapport.js` et `deploiement.js` (dépassements des seules séances créées) ; `models/Salle.js`, migration 0100 ; catalogue des valeurs ; écran « Configuration » (une section), fiche salle (deux champs) ; contrôle de l'import des salles (`salleController.js`).

## 6. Données et migration

`Salles.marge_places INT NULL`, `Salles.capacite_max INT NULL`, propriétaire EDT ; « étendre » seulement ; tout nul sur l'existant. Valeurs MP-1 : `SAL.CAPACITE.MARGE_PCT` et `SAL.CAPACITE.MARGE_PLACES` par type, 0 par défaut (question 4).

## 7. Sécurité et exigences

Sécurité des personnes : question 4. Droits : administrateur. EP-4 : chaque dépassement dit son nombre de places. Aucun pays supposé : aucune limite légale écrite en dur.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| M18 | étude 14 | appliquée | salles du supérieur privé souvent justes |
| — | politiques de Trinity College et Strathclyde (`docs/PROCESSUS_ETABLISSEMENTS_PRIVES.md`) | appliquée | activation par l'école, plafond dur par salle |
| — | UniTime, « room ratio » | écartée | présence attendue : autre notion, plus tard |

## 7 ter. EP-18

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| A, C | sans objet : travail d'administration | — |
| B | deux champs et une section d'écran : poids mesuré dans la PR | EP-19 |

## 8. Tests

Concordance avec le banc (200 cas, arrondis, `capacite_max` sous la capacité) ; chaque contrôle du § 2 avec 0 et 1 place de trop, marge active et non ; **sans marge : violations identiques à `main`** ; génération puis déploiement : une séance dans la marge n'est plus sautée.

## 9. Étapes

1. Ce plan, visé. 2. Mesure avant/après de la marge sur le serveur (banc). 3. Migration, fonction, contrôles, marge inactive. 4. Timefold, transmission, comptages, essai de bout en bout (PR à part). 5. Activation, valeurs, écrans, parcours.

## 10. Risques

Salle pleine en pratique (effectif saisi au lieu des présents) : activation volontaire, rapport. Retour : marge à 0, comportement d'aujourd'hui.

## 11. Hors périmètre

Examens, réservations, autres ressources à marge (catalogue § D.6), présence attendue.
