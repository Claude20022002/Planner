# EDT-09 E9 · Budget SQL de l’emploi du temps enseignant

| | |
|---|---|
| Module | [Planification](../../plan/modules/EDT-emploi-du-temps.md) · correctif E9 (#626) |
| Branche | `fix/edt-09-banc-enseignant`, depuis `1bdc83d6` |
| Rédigé par | Codex, le 23 décembre 2026 |
| **Validé** | par le coordinateur le 23 décembre 2026 à 15 h 08 (correctif S, sans migration ni enjeu de sécurité) : réponse 1 selon la proposition, avec les précisions V1 à V3 du § 5 |

## 1. Constat

`GET /api/emplois-du-temps/enseignant/15` répond avec six requêtes pour un budget de trois, selon le relevé du coordinateur. Le banc se connecte comme enseignant et demande le premier mois des séances. Les six lectures ci-dessous sont reconstituées à partir du code et de la préparation d’une base de banc neuve. Le relevé SQL détaillé reste à confirmer sur MySQL.

| N° | Lecture | Rôle sur le banc |
|---|---|---|
| 1 | Session, utilisateur, rôles et portées | Vérifie la session du compte. La garde de route réutilise cette lecture. |
| 2 | `Affectations` et associations | Charge les séances de travail de l’enseignant dans les dates demandées, avec cours, groupe, enseignant, salle et créneau. Les associations arrivent par jointures. |
| 3 | `EnvoisEdt` du mois demandé | Cherche les lignes publiées dans la plage, notamment celles dont la séance de travail est hors dates ou a changé d’enseignant. |
| 4 | `EnvoisEdt` par `JSON_CONTAINS` | Cherche les publications contenant les identifiants des séances candidates, y compris dans d’autres mois. Un lot de 100 au vu du total signalé. |
| 5 | `EnvoisEdt`, colonnes `id_groupe`, `mois` | Relit quels groupes ont publié pour les mois des séances dépourvues de ligne publiée, afin de masquer une séance de travail dans un mois déjà publié pour sa classe. |
| 6 | `Evenements` | Cherche une période de Ramadan confirmée couvrant les séances lues en version de travail. Le premier mois du banc est en octobre. |

Le banc prépare des séances de travail avec `seed.js` puis `preparer-base.mjs`. Ces scripts ne créent pas d’envois EDT. Les dates explicites évitent la lecture de l’année courante et cette route n’active pas la lecture des services de coenseignement. Voir [banc](../../../backend/tests/banc/mesurer-requetes.mjs), [préparation](../../../backend/tests/banc/preparer-base.mjs) et [service](../../../backend/services/planning/seancesDeLEnseignant.js).

## 2. Croissance

- Pour `n` identifiants candidats, `envoisDesSeances` émet `⌈n/100⌉` requêtes. Plus de séances ou davantage de mois portant des séances candidates peuvent donc faire dépasser six. Avec le même nombre de candidats, davantage d’envois augmente les données traitées, avec le même nombre de requêtes.
- Avec des publications, les séances trouvées seulement dans les envois de la plage sont hydratées par une lecture groupée d’`Affectations`. Les séances de travail à examiner peuvent ajouter une lecture des liens `EnseignementGroupe` et deux lectures groupées de `Groupe` (filières des classes publiées, puis hiérarchie de ces filières). Le nombre de mois, de groupes mutualisés et de parents accroît le travail de ces lectures, chacune étant exécutée au plus une fois.
- `charger` peut ajouter une lecture par modèle parmi `Creneau`, `Salle` (avec campus) et `Users`, soit zéro à trois au total, selon les références publiées à rétablir. Il déduplique les identifiants et fait un seul `findAll` par modèle. Le calendrier peut ajouter une lecture des créneaux Ramadan si une période confirmée recoupe la plage.

## 3. Correctif proposé

Remplacer les lots de la lecture 4 par un seul `findAll` Sequelize sur `EnvoiEdt`. Utiliser `JSON_OVERLAPS` entre `JSON_EXTRACT(seances, '$[*].id')` et le tableau JSON des identifiants numériques dédupliqués. MySQL 8.4 prend en charge ces deux fonctions. La requête reste dans le modèle de l’établissement et utilise le passage des valeurs par Sequelize. Rechercher dans tous les mois si le service reçoit seulement des séances isolées. Pour la liste, compléter les envois déjà chargés par les envois des seuls mois hors plage qui contiennent au moins un candidat. Une liste d’identifiants vide évite la requête. [Manuel MySQL 8.4](https://dev.mysql.com/doc/refman/8.4/en/json-search-functions.html)

Supprimer la lecture 5 pour les listes en réutilisant `id_groupe` et `mois` des envois de la plage. La résolution d’une séance isolée conserve sa lecture de couverture, qui lui permet de détecter une classe publiée même si son envoi ne contient pas cette séance. Garder la priorité à la publication la plus récente, les lignes anciennes incomplètes, la résolution des changements de date et d’enseignant, et le contrôle des groupes parents et mutualisés.

Le chemin du banc devrait ainsi passer de six à cinq requêtes. Utiliser cinq comme plafond pour cette base seule si MySQL confirme la mesure. La hausse de trois à cinq accompagne la suppression de la lecture redondante et des lots. Les lectures conditionnelles des bases avec publications feront l’objet du test de croissance sur un scénario publié.

| N° | Question | Proposition |
|---|---|---|
| 1 | Valider cette réduction et le budget mesuré sur une base neuve ? | Oui. Confirmer le relevé de départ et le plafond après correctif sur MySQL. |

## 4. Vérifications et périmètre

- Compter les lectures dans `backend/tests/studio-planification/lecturesEnseignant.test.js`. Comparer 1 et 101 candidats dans le même scénario, puis plusieurs mois et groupes mutualisés dans un scénario publié. Exiger un nombre identique à branches équivalentes et vérifier la séance du dernier candidat, la sélection de la publication la plus récente, la visibilité et les horaires. Rejouer les cas de lecture directe et de déplacement intermois existants.
- Confirmer l’équivalence du filtre sur MySQL avec une publication hors plage, une correspondance au-delà du premier lot et un envoi sans correspondance. Rejouer le banc ciblé puis complet en `--verifier` et les tests d’intégration. Comparer le temps SQL sur une base avec des publications, car un nombre fixe de requêtes peut encore masquer une hausse du temps de lecture.
- Fichiers prévus après validation : `backend/services/planning/seancesDeLEnseignant.js`, les tests ciblés, la ligne enseignant du banc avec un commentaire daté E9, et la fiche de session. Le correctif conserve le schéma, les droits d’accès, le contrat de réponse et les écrans. Il sert d’abord les lectures du supérieur, sur l’ensemble des structures prises en charge par EDT.
- Études et EP-18 : le registre couvre notamment le calcul (M1) et l’appel hors réseau (R9). Cette correction mesure les lectures d’une route existante. Les parcours sans appareil, hors ligne, sur projecteur et sur papier gardent leurs modalités.

## 5. Précisions du visa (coordinateur, 23 décembre 2026)

- **V1. Mesure d'abord.** Avant le code, le coordinateur relève sur MySQL le journal SQL de la route sur la base du banc, pour confirmer les six lectures du § 1. Si le relevé en montre d'autres, le plan est corrigé avant le code.
- **V2. Constance prouvée.** Le test de comptage exige le même nombre de requêtes pour 1 et pour 101 séances candidates, et pour un ou plusieurs mois publiés. C'est la condition pour relever le budget.
- **V3. Budget.** La ligne du banc prend la valeur mesurée après le correctif, avec au-dessus un commentaire daté, comme pour `/api/preparation` : « 5 depuis E9 (#626) : lecture de la version publiée, une recherche groupée des envois ».
