# MOB-23 · Lot 2 · Mon service de l'enseignant sur le téléphone

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D · feuille de route [mob-cap-finir-application.md](../../plan/missions/mob-cap-finir-application.md), lot L1 |
| Branche | `feat/mob-23-l2-mon-service`, depuis `origin/main` (`9af441bb`) |
| Fiche de mission | `docs/plan/missions/mob-23-l2-mon-service.md` (branche `doc/coordination-cursor-2026-12-24`) |
| Plan parent | [MOB-23, § 4.4](mob-23-applications-enseignant.md), visé par le chef le 23 déc. 2026 |
| Rédigé par | Claude (session de Cursor), le 25 déc. 2026 |
| Taille | M · aucune migration · aucune route nouvelle · aucune donnée personnelle nouvelle |
| **Validé** | **par la coordination de Cursor, le 25 déc. 2026 vers 11 h 27**, sur `2ccd43af` : Q1 à Q8 retenues telles quelles ; Q9 autorisée (une ligne chacun) ; Q10 reformulée |

## 1. Objet et critère de « terminé »

Depuis Applications, la tuile « Mon service » ouvre deux onglets, comme la rubrique du site (`OngletsMonService.jsx`) : **Services** et **Disponibilités** (troisième onglet : Q1).

Terminé quand, sur le compte enseignant de la démo, à l'émulateur :

- la tuile s'ouvre depuis Applications, rubrique Mon travail ;
- un service proposé s'accepte, ou se refuse avec un motif, avec le même effet que sur le site (même route, mêmes refus) ;
- les déclarations de disponibilité, avec leur vœu, se lisent, s'ajoutent et se suppriment, avec les mêmes règles et les mêmes refus que le site ;
- hors réseau, l'écran le dit et n'envoie rien ;
- textes en français et en anglais ; tests Jest de la logique et des écrans ; captures à 320 dp et à 200 %.

## 2. Ce qui existe

| Besoin | Serveur | Site | Téléphone |
|---|---|---|---|
| Lire ses services | `GET /api/services/mes-services` (rôle enseignant ; module, composante, filière, groupes et effectifs, période ; plus récents d'abord) | `MesServices.jsx` : trois sections Proposés, Acceptés, Refusés | rien |
| Accepter, refuser | `PATCH /api/services/:idEnseignement/reponse` `{ statut: 'accepte' \| 'refuse', motif }` ; 400 si statut invalide ou motif vide au refus ; 404 si le service n'est pas le sien ; le refus prévient les responsables de la filière | boutons sur les seuls services « proposé » ; refus par une fenêtre au motif obligatoire | rien |
| Sa charge de l'année | `GET /api/enseignants/:id/charge` (`exigerDroitOuSoi`) : heures acceptées, proposées, service dû | encart en tête de Mes services | rien |
| Lire ses déclarations | `GET /api/disponibilites/enseignant/:id` (avec le créneau) | `Disponibilites.jsx` : tableau Créneau, Période, Type, Vœu | rien |
| Ajouter une déclaration | `POST /api/disponibilites` `{ id_creneau, date_debut, date_fin, disponible, preference, raison_indisponibilite }` ; le serveur impose l'enseignant de la session ; 400 si un champ manque | fenêtre : créneau (groupés par jour, variante « normale »), du, au (au ≥ du, contrôle du site), Disponible / Indisponible, vœu si disponible, raison si indisponible ; période proposée : celle en cours de l'année active | rien |
| Supprimer une déclaration | `DELETE /api/disponibilites/:id` ; 403 si elle n'est pas la sienne | corbeille et confirmation | rien |
| Créneaux, périodes | `GET /api/creneaux`, `GET /api/calendrier/annees` (tout compte connecté) | idem | rien |
| Absence sur une période | `POST /api/imprevus/absences` `{ date_debut, date_fin, motif }` | bouton « Déclarer une absence » de Disponibilités | journée seule, depuis une séance (MOB-16 1b) |
| Demandes de report | `GET /api/demandes-report/enseignant/:id` | troisième onglet du site | `chargerDemandesReport` (MOB-16 1b), sans liste à lui |

Le **vœu** n'est pas une donnée à part : c'est le champ `preference` (`neutre`, `prefere`, `eviter`) d'une déclaration « disponible ». Le texte d'introduction dépend du statut de l'enseignant (`vacataire` : opt-in ; `permanent` : opt-out), que `GET /api/auth/me` renvoie déjà (`statut`).

## 3. Questions, chacune avec sa proposition

| N° | Question | Proposition |
|---|---|---|
| Q1 | Le site a un troisième onglet, « Demandes de report ». Le téléphone le montre-t-il ? | **Oui, en lecture seule** : la liste des demandes (séance, nouvelle date, état, motif de refus), par `chargerDemandesReport` déjà écrite. La demande elle-même reste sur la carte de séance (MOB-16 1b), sans la refaire. |
| Q2 | « Modifier » les disponibilités : le site ne fait qu'ajouter et supprimer, la route `PUT` n'est pas utilisée. | **Comme le site : ajouter et supprimer.** Pas d'écran de modification (le téléphone n'invente pas de geste). |
| Q3 | Les vœux sont-ils un écran à part ? | **Non** : un choix « Vœu » (sans préférence, préféré, à éviter) dans le formulaire d'une déclaration « disponible », comme le site ; une pastille sur la ligne pour « préféré » et « à éviter ». |
| Q4 | Le bouton du site « Déclarer une absence » (du … au …) vient-il sur le téléphone ? | **Oui**, dans l'onglet Disponibilités : du, au, motif obligatoire, effet annoncé avant l'envoi (« tous vos créneaux de la période seront bloqués, la scolarité prévenue »), reçu avec le nombre de séances touchées. Même route que la journée de MOB-16 1b. |
| Q5 | L'encart de charge (acceptées, proposées, dues) ? | **Oui**, en tête de l'onglet Services ; « - » et la phrase du site si le service dû n'est pas fixé ; masqué si la route échoue, comme le site. |
| Q6 | Contrôles avant l'envoi | **Ceux du site, pas plus** : créneau choisi, du et au remplis, au ≥ du (le site l'impose par son champ), motif non vide au refus et à l'absence. Les autres refus viennent du serveur et s'affichent tels quels (400, 403, 404, 429). |
| Q7 | Hors réseau | **Pas de copie gardée** : l'écran dit « Pas de connexion » et propose de réessayer ; les boutons d'écriture ne partent pas et le disent. Une liste de services d'hier pourrait montrer à accepter un service déjà traité. |
| Q8 | Un service déjà accepté ou refusé peut-il être rouvert ? | **Non**, comme le site : boutons sur les seuls services « proposé ». Après la réponse, la liste se recharge. |
| Q9 | **Fichiers hors du périmètre de la fiche**, nécessaires à la tuile | **Autorisé par la coordination le 25 déc., une ligne chacun.** Autoriser trois ajouts d'une ligne chacun : `mobile/src/navigation/textes.js` (nom de la tuile, fr « Mon service », en « My teaching », repris du site ; `i18n.js` fusionne ce fichier sans profondeur, une clé dans `i18n.js` écraserait les autres noms) ; `mobile/src/navigation/logosModules.js` (logo `planning.svg`, déjà utilisé par Calendrier, que l'enseignant n'a pas) ; `mobile/__tests__/rubriques-enseignant.test.js` (la liste attendue des tuiles gagne `service`). |
| Q10 | Écarts du serveur relevés en lisant | Deux écarts du serveur transmis à la coordination, hors lot. Côté téléphone, l'écran ne lit que les déclarations de l'enseignant connecté. **Retenu par la coordination, 25 déc.** |

## 4. Solution

### 4.1 Navigation

- `rubriquesEnseignant.js` : `{ cle: 'service', chemin: '/service' }` dans **Mon travail**, avant Mes documents.
- `mobile/src/app/service/index.jsx` : l'en-tête (retour vers Applications) et les onglets Services · Disponibilités · Reports (Q1), en boutons segmentés de 44 dp au moins.
- `mobile/src/app/service/disponibilite.jsx` : le formulaire d'une déclaration, en écran plein (le sélecteur de créneau est long) ; `mobile/src/app/service/absence.jsx` : l'absence sur une période (Q4).

### 4.2 Services

- Encart de charge (Q5), puis « N services à traiter » ou « Tout est traité », puis trois sections Proposés, Acceptés, Refusés, chacune avec son compte, masquée si vide.
- Une carte par service : module (ou libellé de l'enseignement) et type (CM, TD, TP), pastille « Co-enseignant », code, filière, semestre ; groupes et heures (part de l'enseignant, sinon heures prévues) et nombre d'élèves ; pour un refus, « Refusé : motif ».
- Service proposé : « Accepter » et « Refuser ». Accepter part tout de suite (comme le site) ; Refuser ouvre une feuille au motif obligatoire. Pendant l'envoi, le bouton est occupé et ne part qu'une fois. Reçu annoncé au lecteur d'écran.

### 4.3 Disponibilités

- Texte d'introduction selon le statut (vacataire, permanent, inconnu), puis « Ajouter » et « Déclarer une absence ».
- Liste triée comme le site (jour, heure, début) : « Lundi 08:00–10:00 », la période (une date, ou du … au …), « Disponible » ou la pastille « Indisponible » et sa raison, la pastille du vœu ; une corbeille nommée « Supprimer la déclaration du lundi 08:00–10:00 », avec confirmation.
- Vide : le texte du site selon le statut (vacataire : « Sans déclaration, vous ne pouvez être placé sur aucun créneau »).
- Formulaire : créneau par jour, du et au préremplis par la période en cours, Disponible / Indisponible (par défaut : disponible pour un vacataire, indisponible pour un permanent, comme le site), puis vœu ou raison facultative. Les saisies restent si l'envoi échoue.
- **Depuis le 27 déc.** (chef, essai iPhone) : le formulaire demande le jour, puis l'heure ; « Déclarer une absence » est dans Reports.

### 4.4 Reports (Q1)

- Liste lue seule, plus récentes d'abord : cours et groupe, date d'origine, nouvelle date demandée, état (en attente, à confirmer, approuvé, refusé…) et motif de refus. Vide : « Vos demandes de report s'afficheront ici. Demandez-en une depuis une séance. »

### 4.5 Réseau et erreurs

- `useNetworkState` d'`expo-network`, comme Mes documents. Lecture : `EtatLecture` (chargement, hors connexion, échec, réessayer). Écriture : refusée hors ligne avec sa phrase ; sinon le message `error` du serveur, ou une phrase générale.

## 5. Fichiers

| Fichier | Rôle |
|---|---|
| `mobile/src/enseignant/service/api.js` (créé) | appels : services, réponse, charge, déclarations, créneaux, années, absence |
| `mobile/src/enseignant/service/regles.js` (créé) | logique pure : sections, heures, libellé et tri des créneaux, période proposée, contrôles du formulaire (Q6), corps envoyé |
| `mobile/src/enseignant/service/textes.js` (créé) | textes fr et en |
| `mobile/src/enseignant/service/PartieServices.jsx`, `CarteService.jsx`, `FeuilleRefus.jsx` (créés) | onglet Services |
| `mobile/src/enseignant/service/PartieDisponibilites.jsx`, `FormulaireDisponibilite.jsx`, `FormulaireAbsence.jsx`, `PartieReports.jsx` (créés) | onglets Disponibilités et Reports |
| `mobile/src/app/service/index.jsx`, `disponibilite.jsx`, `absence.jsx` (créés) | routes |
| `mobile/src/navigation/rubriquesEnseignant.js` | sa tuile |
| `mobile/src/i18n.js` | la fusion de ses textes, si `textes.js` passe par `i18n` (sinon rien) |
| `mobile/src/navigation/textes.js`, `logosModules.js`, `__tests__/rubriques-enseignant.test.js` | une ligne chacun, **si Q9 est accordée** |
| `mobile/__tests__/service-regles.test.js`, `service-ecrans.test.js`, `disponibilites-ecrans.test.js` (créés) | tests du § 6 |
| `docs/plan/modules/MOB-application.md` | sa ligne |

Chaque fichier sous 300 lignes, avec son commentaire de rôle.

## 6. Tests (Jest, `--runInBand`, hors Gradle et émulateur)

| Test | Ce qu'il prouve |
|---|---|
| `service-regles.test.js` | sections et compte « à traiter » ; heures (part, sinon prévues) ; tri et libellé des créneaux ; période proposée ; refus du formulaire : créneau vide, au < du, motif vide ; le vœu n'est envoyé que pour « disponible », la raison que pour « indisponible » |
| `service-ecrans.test.js` | accepter appelle `PATCH …/reponse` une fois ; refuser exige le motif avant tout appel ; le 400 du serveur s'affiche ; hors ligne, rien ne part ; un service accepté n'a pas de bouton |
| `disponibilites-ecrans.test.js` | la liste s'affiche avec la raison et le vœu ; ajouter envoie le bon corps ; le 403 de suppression s'affiche ; absence : motif exigé, reçu avec le nombre de séances ; la liste des reports se lit |
| `rubriques-enseignant.test.js` (Q9) | la tuile `service` est présente et pointe vers une route qui existe |

Chaque nouveau test échoue sans le code, montré une fois dans la fiche de session.

## 7. Sécurité et données

- Aucun droit décidé par le téléphone : le serveur contrôle chaque route, l'écran montre ses refus.
- Aucune donnée nouvelle ; rien gardé sur le téléphone (Q7). Pas de mineur concerné.
- Deux écarts du serveur transmis à la coordination, hors lot (Q10). L'écran ne lit que les déclarations de l'enseignant connecté.

## 8. Interface

- Cibles de 44 × 44 au moins ; à 320 dp et à 200 %, les boutons d'une carte passent l'un sous l'autre ; chaque bouton nommé avec son objet (« Accepter Algorithmique, TD ») ; reçus et erreurs annoncés.
- Grille des 14 questions de `regles-interface.md` § 9 remplie dans la fiche de session.

## 9. Étapes

1. Visa de ce plan et de Q1 à Q10 par la coordination de Cursor.
2. Logique et ses tests, puis Services, puis Disponibilités et absence, puis Reports.
3. Jest en `--runInBand` quand Gradle ne tourne pas ; recette à l'émulateur sous le verrou de tests, captures sans donnée réelle.
4. Fiche de session, commits, message à la coordination.

## 10. Retour arrière

Retirer la tuile de `rubriquesEnseignant.js` suffit : aucun autre écran ne dépend de ce lot.
