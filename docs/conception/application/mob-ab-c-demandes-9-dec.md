# MOB-ab-c · Quatre demandes du 9 décembre — conception

<!-- Aucune ligne de code de ces lots avant que la ligne « Validé » soit remplie par le chef. -->

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · chantier déjà ouvert |
| Branche | `feat/mob-ab-c` |
| Rédigé par | agent Cursor, le 2026-12-09 |
| **Validé** | par le chef, le 2026-12-09 à 20 h 55 : tel quel, les 16 propositions retenues. Ordre : offres, frise, absences ; les archives attendent leur migration. |

Quatre lots, après les écrans P1 (idée, trajet, Mon stage, anciens). Un tableau de questions par lot. Les choix de produit restent au chef.

## 1. Objet et critère de « terminé »

**Objet.** Quatre évolutions de l’application, conçues ensemble et livrées seulement après le « validé » :

1. Les offres de stage se lisent comme une recherche d’emploi : recherche, filtres, tri, carte, fiche, candidature.
2. Le calendrier de l’année est une frise. Chaque élément s’ouvre au toucher.
3. Les absences se lisent en diagrammes, avec le même sens en texte.
4. La Bibliothèque de l’application devient les archives de l’école. Les cours la quittent quand l’espace « Mes cours et supports » existe.

**Terminé quand**, pour chaque lot validé :

1. L’écran tient à 320 dp, texte à 200 %, clair et sombre, mouvement réduit, français et anglais.
2. Hors connexion, rien n’est envoyé. Ce qui était déjà en cache se relit, avec la date de mise à jour.
3. Aucune devise, aucun nom d’école, aucune affiche et aucune capture de document réel ne sont écrits dans le dépôt.
4. Le poids d’un fichier se voit avant le téléchargement, et le téléchargement reprend après une coupure (N3).

## 2. Ce qui existe

Lu sur `feat/mob-ab-c` le 9 déc. 2026.

### 2.1 Offres

| Élément | Où | Ce qu’il fait |
|---|---|---|
| Liste | `mobile/src/app/stage/offres/index.jsx` | `GET /api/offres-stage` en entier. Recherche (titre, entreprise, ville) et filière, sur le téléphone (`shared/offresStage.js`, `filtrerOffres`, l. 161). |
| Fiche | `mobile/src/app/stage/offres/[id].jsx` | Description, dates, prix, candidature, retours de la même entreprise. |
| Lien | `mobile/src/stage/offres.js`, `lienCandidature` | Ouvre un lien http ou https. Le chef demande https seulement, comme `lienSur`. |
| Serveur | `backend/services/stages/offres.js`, `offresVisibles` l. 121-151 | Filtres : `statut`, `id_filiere`, `niveau`. Un étudiant ne reçoit que les offres publiées. La réponse est la vue complète (l. 76-98) : elle contient `id`, `statut`, `jeton_partage`, `auteur`, `id_user_auteur`. Pas de pagination, pas de filtre ville, période ou gratification, pas de tri demandé, pas de « garder une offre ». |
| Prix | `formaterMontant(gratification, devise)` | La devise vient de l’offre. Aucune devise n’est écrite en dur. |

### 2.2 Calendrier

| Élément | Où | Ce qu’il fait |
|---|---|---|
| Écran | `mobile/src/app/etudes/calendrier.jsx` | Quatre listes : semestres, vacances, fériés, examens, autres. |
| Données | `mobile/src/etudes/calendrierAnnee.js` | Année active et semestres (`GET /api/calendrier/annees`), puis les événements de l’année. |
| Toucher | `Ligne`, l. 33 | Un élément ouvre `/evenement/:id` seulement s’il a un `type`. Un semestre n’a pas de type : il ne s’ouvre pas. `routeEvenement` refuse un identifiant vide, et un `id_periode` n’est pas un événement. |
| Événement | `mobile/src/app/evenement/[id].jsx` | Date, horaires, lieu, description. Aucune affiche. |
| Affiche d’annonce | `mobile/src/app/annonce/[id].jsx`, l. 20 | Une image jointe est montrée en entier sous le texte. Un PDF passe par la pièce jointe. |
| Dessin | `mobile/package.json` | `react-native-svg` 15.16.0 est déjà là. Aucune dépendance nouvelle. |

### 2.3 Absences

| Élément | Où | Ce qu’il fait |
|---|---|---|
| Écran | `mobile/src/app/etudes/absences.jsx` | Taux, absences par cours, absences par mois, en listes. |
| Calcul | `mobile/src/etudes/absences.js`, `resumerAbsences` | Croise les séances publiées et `GET /api/presences/miennes`. Une absence est une séance terminée, non annulée, sans présence. |
| Serveur | `backend/services/presences/scanAppel.js`, `mesPresences` l. 115-118 | `{ id_affectation, marque_le }`, 100 lignes les plus récentes. Pas de matière, pas de semaine, pas de statut justifié. |
| Cache | `useEcranEtudes`, clé `etudes.absences` | Totaux, taux et nombres, sans séance ni nom. |

### 2.4 Bibliothèque

| Élément | Où | Ce qu’il fait |
|---|---|---|
| Écran | `mobile/src/app/bibliotheque.jsx` | Recherche, étagère « Mes cours », étagère « Mes modules », avis de stage, idées de projet. |
| Types | `backend/models/bibliotheque.js`, l. 13 | `cours`, `td`, `tp`, `examen`, `exercice`, `article`. Pas de `pfe`, `pfa`, `memoire`. `id_cours` est obligatoire (l. 27). |
| Cours | conception [mob-ab-c-cours-et-supports.md](mob-ab-c-cours-et-supports.md), validée par le chef le 9 déc. vers 14 h 25 | Les cours, TD, TP, annales et exercices quittent la Bibliothèque. Les articles y restent, avec les archives (Q2). « Mes cours » et « Mes modules » partent quand l’espace existe (Q11). Ce retrait n’est pas fait tant que l’espace n’est pas là. |

## 3. Questions et réponses

### Lot 1 — Offres de stage

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quels filtres fait le serveur, et lesquels restent sur le téléphone ? | Le serveur fait déjà `id_filiere` et `niveau` : la liste les lui envoie. La recherche (titre, entreprise, ville), la ville, la période et la gratification se filtrent sur le téléphone, sur la liste publiée déjà renvoyée en entier. Pas de pagination dans ce lot. | retenue | oui |
| 2 | Quel tri ? | Trois tris sur le téléphone : publication la plus récente (défaut, déjà l’ordre du serveur), entreprise (A à Z), début de stage le plus proche. | retenue | non |
| 3 | « Postuler » si l’offre a un lien et un courriel ? | Le lien https d’abord (`lien_candidature`). Sinon le courriel (`contact_email`). Un lien qui n’est pas en https n’est pas proposé. Les deux adresses restent lisibles sur la fiche. | retenue | oui |
| 4 | Garder une offre pour plus tard ? | Pas dans ce lot. Aucune table ni route ne le permet. Un lot serveur à part, si le chef le veut. | retenue | non |
| 5 | La liste étudiante reçoit l’auteur, son identifiant, le statut et le jeton. Que montre l’écran ? | Rien de cela. La carte montre titre, entreprise, ville, dates, gratification et devise. La fiche ajoute la description, la filière, le niveau et le contact. Un lot serveur pourra un jour ne plus envoyer ces champs à l’étudiant. | retenue | oui |

### Lot 2 — Calendrier en frise

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 6 | Un semestre n’est pas un événement. Qu’ouvre le toucher ? | Un événement (vacances, examens, férié, journée) ouvre `/evenement/:id`, y compris un férié. Un semestre ouvre un panneau sur la frise : nom et dates. On ne lui donne pas l’écran événement, car `id_periode` n’est pas un `id_evenement`. | retenue | oui |
| 7 | Comment la frise reste lisible à 320 dp et à 200 % ? | Le dessin défile à l’horizontale. Chaque bande et chaque jalon est un bouton, nommé (titre et dates), dans l’ordre des dates : la lecture d’écran suit cette liste. À 200 %, les libellés passent sous le dessin, un bouton par élément. Le dessin ne bouge pas (mouvement réduit : aucun trajet animé). | retenue | oui |
| 8 | Où sera l’affiche, et quel champ ? | Sur `evenement/[id].jsx`, sous le texte, comme l’affiche d’une annonce. Champ attendu, quand une autre branche l’aura ajouté : `affiche: { type_mime, taille, url }`, ou `null`. Une image est montrée en entier. Un PDF affiche son poids avant l’ouverture. Tant que la route n’existe pas, l’écran n’a pas d’emplacement vide ni d’image de remplacement. | retenue | non |
| 9 | Le repère « aujourd’hui » s’ouvre-t-il ? | Non. C’est un repère, pas un élément du calendrier. Il a un nom lu par l’écran (« Aujourd’hui »). | retenue | non |

### Lot 3 — Absences en diagrammes

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 10 | Quels diagrammes avec `GET /api/presences/miennes` seul ? | Trois : le taux de présence (présents / séances terminées connues), les absences par matière (le nom vient de la séance, pas de la présence), l’évolution par semaine (la date de la séance, regroupée sur le téléphone). Chacun a le même chiffre en texte. Le quatrième, justifiées et non justifiées, manque : la route ne rend ni statut ni motif. Il attend un lot serveur. | retenue | oui |
| 11 | Quelles couleurs ? | Barres et parts dans la couleur d’accent et la couleur de lettre de la charte. Le rouge, l’orange et le vert restent aux statuts déjà nommés. Pas de feu tricolore sur le taux. | retenue | oui |
| 12 | Que dit l’écran quand la liste de présences atteint 100 lignes ? | La phrase déjà prévue : la fenêtre fiable commence au lendemain de la plus ancienne présence. Les séances plus anciennes ne comptent ni au taux ni dans les diagrammes. | retenue | non |

### Lot 4 — Bibliothèque, archives de l’école

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 13 | Que deviennent « Mes cours », les modules, les avis de stage et les idées ? | « Mes cours », « Mes modules » et les types cours, TD, TP, examen et exercice quittent l’écran quand l’espace de Whissy est en place (conception validée, Q2 et Q11). Pas avant. Les articles restent. Les avis de stage et les idées restent deux étagères, sous les archives : ce sont des textes d’étudiants, pas des supports de cours. | retenue | oui |
| 14 | Quels champs et quels filtres pour une archive, sur la branche de migration ? | Types `pfe`, `pfa`, `memoire`. Champs : titre, année, filière, entreprise, encadrant, couverture (image), fichier (nom, type, poids). `id_cours` ne peut plus être obligatoire pour ces types. Filtres : type, année, filière, texte sur l’entreprise. Cette migration n’est pas dans ce lot. | retenue | non |
| 15 | Que montre une carte avant cette migration ? | Rien de nouveau. L’écran actuel reste. Aucun type inventé, aucune couverture dessinée dans le dépôt. | retenue | oui |
| 16 | Qui retire « Mes cours » le moment venu ? | Cursor, dans `app/bibliotheque.jsx`, dans une PR après l’espace de Whissy. `app/cours/[classe].jsx`, `cours/` et l’entrée « Mes supports » restent à Whissy. `navigation/` reste à l’intégrateur. | retenue | non |

## 4. Solution

**Principe.** Chaque lot réutilise l’écran et les routes déjà là. Ce qui manque au serveur est nommé et laissé à une autre branche. Aucun de ces quatre lots n’est codé avant le « validé ».

```mermaid
flowchart TD
    subgraph offres [Offres]
      L["stage/offres"] --> F["filtres téléphone et serveur"]
      F --> D["stage/offres/id"]
      D --> P["Postuler : https, sinon courriel"]
    end
    subgraph annee [Année]
      FR["frise svg"] --> EV["evenement/id"]
      FR --> SE["panneau semestre"]
    end
    subgraph abs [Absences]
      API["presences/miennes + séances"] --> DG["trois diagrammes et leur texte"]
    end
    subgraph bib [Bibliothèque]
      AR["archives, après migration"] --> APP["bibliotheque.jsx"]
      CO["Mes cours, quand l'espace existe"] --> WH["espace de Whissy"]
    end
```

### 4.1 Offres

La liste et la fiche existent. Ce lot ajoute les filtres ville, niveau, période et gratification, et le tri. La carte reste titre, entreprise, ville, dates, gratification avec la devise de l’offre. « Postuler » suit la question 3. L’entrée reste dans Ressources. Le groupe Carrière n’y mène pas.

### 4.2 Frise

Une année, de `date_debut` à `date_fin`. Les semestres sont des phases. Les vacances et les périodes d’examens sont des bandes. Les fériés et les journées sont des jalons. Un trait marque aujourd’hui. `react-native-svg`, déjà installé. Le toucher suit les questions 6 et 7. L’affiche suit la question 8, et n’est pas dessinée tant que la route n’existe pas.

### 4.3 Diagrammes

Même chargement que l’écran actuel (`chargerAbsences`). Le taux, les matières et les semaines deviennent des diagrammes. Le texte du chiffre reste à côté. La limite des 100 présences est dite, comme aujourd’hui.

### 4.4 Archives

Après le « validé », et seulement quand la migration existera : une étagère d’archives, cartes avec couverture, année, filière, entreprise, encadrant. D’ici là, l’écran ne change pas sur ce point. Le retrait de « Mes cours » attend l’espace validé de Whissy (question 16).

## 5. Fichiers créés ou modifiés

Prévus après le « validé ». Aucun n’est créé par cette conception.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/stage/offres.js` | modifié | filtres et tri | court |
| `mobile/src/app/stage/offres/index.jsx` | modifié | recherche, filtres, tri, cartes | sous 300 lignes |
| `mobile/src/app/stage/offres/[id].jsx` | modifié | https seulement pour le lien | sous 200 lignes |
| `mobile/src/etudes/friseAnnee.js` | créé | géométrie de la frise, testable | sous 300 lignes |
| `mobile/src/app/etudes/calendrier.jsx` | modifié | la frise à la place des listes | sous 300 lignes |
| `mobile/src/etudes/diagrammesAbsences.js` | créé | taux, matières, semaines | sous 200 lignes |
| `mobile/src/app/etudes/absences.jsx` | modifié | diagrammes et texte | sous 300 lignes |
| `mobile/src/app/bibliotheque.jsx` | modifié plus tard | retrait de « Mes cours » quand l’espace existe ; archives quand la migration existe | sous 300 lignes |

Interdits dans ces lots : `navigation/`, `verre/`, `auth/`, `intro/`, `app/cours/`, `cours/`.

## 6. Données et migration

Aucune migration dans cette conception, et aucune sur `feat/mob-ab-c` pour ces lots.

| Besoin | Où | Qui |
|---|---|---|
| Affiche d’un événement (`affiche` sur la lecture de l’événement) | branche à part, migration et route | un agent serveur, pas ce lot |
| Types `pfe`, `pfa`, `memoire`, `id_cours` facultatif, entreprise, encadrant, couverture | branche à part, BIB | un agent serveur, pas ce lot |
| Statut justifié sur `GET /api/presences/miennes` | branche à part, si le chef veut le quatrième diagramme | un agent serveur |
| Garder une offre | pas demandé dans ce lot | — |

`docs/plan/suivi.md` n’est pas modifié sur cette branche. Le numéro de migration se demande au coordinateur, sur la branche qui fera la migration.

## 7. Sécurité, isolation et exigences produit

- Offres : l’écran n’affiche ni identifiant de compte, ni jeton, ni statut interne (question 5). La candidature sort du téléphone vers une adresse https ou un courriel, sans compte transmis dans l’adresse.
- Absences : `mesPresences` est déjà réservé à l’étudiant, et ne renvoie que ses lignes. Les diagrammes ne croisent pas un autre compte.
- Archives : un document se télécharge par le lien déjà signé de la Bibliothèque, avec le poids avant (N3). Rien d’un vrai rapport dans le dépôt.
- Calendrier : la frise reprend les événements déjà filtrés pour l’étudiant (`calendrierAnnee.js`). Pas de nouvelle route.
- EP-19 : le poids des trois lectures (offres, calendrier, présences) sera mesuré et écrit dans la PR du lot. Aucun de ces écrans ne télécharge un fichier, sauf l’affiche et l’archive le jour où leur route existera.

## 7 bis. Ce que disent les études

Public d’abord : le supérieur (étape 3). Les quatre lots parlent de stages, de PFE et de PFA, de semestres et de séances de cours. Les libellés restent neutres pour une autre étape (pas de nom de diplôme écrit en dur).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M18 | Le supérieur oublié par les produits scolaires | appliquée | Stages, archives de fin d’études, semestres et matières sont le public de ces lots. |
| R10 | Poids affiché, reprise après coupure | appliquée | Pour l’affiche PDF et pour le fichier d’une archive, le jour où la route existe. Les trois autres écrans ne téléchargent rien. |
| N3 | Même règle, critère de « terminé » | appliquée | Écrite au § 1 et au § 7. |
| R9 | Appel sans réseau, puis synchronisé | écartée | Ces lots ne saisissent pas l’appel. Les absences lisent ce qui est déjà enregistré. Le hors-connexion du § 7 ter ne crée pas une file d’envoi. |
| M17 | Aucun pays écrit dans le produit | appliquée | La devise vient de l’offre. Pas de férié, de fuseau ni de format national en dur. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Ces quatre écrans sont ceux de l’application. Sans appareil, l’élève passe par le site ou par le secrétariat. Rien n’est imprimé depuis ces lots. | Le plan le dit. |
| **B. Connexion lente ou coupée** | Offres, frise et absences relisent leur cache et le disent. Les filtres déjà chargés marchent. Aucun envoi. Un fichier (affiche, archive) montre son poids avant et reprend après coupure. | Test du cache existant ; poids écrit dans la PR. |
| **C. Ordinateur et projecteur, ou salle sans écran** | Rien n’est projeté depuis le téléphone. Le site reste la vue de la salle. | Sans objet pour une saisie en salle. |

Aucun pays supposé : aucune devise, aucun fuseau, aucun férié, aucun format de téléphone ni aucun outil de l’État écrit en dur.

## 8. Tests

Après le « validé », un fichier de test par lot :

- offres : un filtre ville et un tri ne demandent pas une route nouvelle ; un lien http n’est pas proposé ; la carte ne contient pas `id_user_auteur` ;
- frise : un férié a une route d’événement, un semestre a un panneau et pas `/evenement/` avec un `id_periode` ; aujourd’hui n’ouvre rien ;
- absences : le taux et les semaines sortent des séances et des présences déjà fournies ; une liste de 100 présences borne la fenêtre ; aucun diagramme « justifié » ;
- bibliothèque : tant que l’espace de Whissy n’est pas là, « Mes cours » reste. Aucun type `pfe` n’est envoyé.

## 9. Étapes de livraison

1. Cette conception, en attente du « validé ». `suivi.md` reste au coordinateur.
2. Après le « validé », un commit par lot, dans l’ordre : offres, frise, absences. La Bibliothèque des archives attend la migration. Le retrait de « Mes cours » attend l’espace de Whissy.
3. L’affiche de l’événement attend sa route.

## 10. Risques et retour arrière

- La liste des offres n’est pas paginée. Une école qui en publie beaucoup chargera toute la liste. Le retour arrière est le filtre actuel (recherche et filière).
- La frise peut devenir illisible si l’année a beaucoup de jalons. Les boutons nommés restent la lecture de repli (question 7).
- Un semestre ouvert par erreur sur `/evenement/:id` montrerait un autre événement. La question 6 l’interdit.
- Retirer « Mes cours » avant l’espace de Whissy laisserait les supports sans entrée. La question 16 l’interdit.

## 11. Hors périmètre

- Coder un de ces lots avant le « validé ».
- La migration de l’affiche, la migration des types d’archives, le statut justifié des présences, « garder une offre ».
- `navigation/`, `verre/`, `auth/`, `intro/`, `app/cours/`, `cours/`.
- Générer une idée, un rapport ou une affiche.
- Pousser la branche.
