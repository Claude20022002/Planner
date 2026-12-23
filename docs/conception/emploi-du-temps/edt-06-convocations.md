# EDT-06 · Convocations aux examens — conception

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · bloc C du pilote (décision du chef, « les blocs du pilote, dans l'ordre ») |
| Branche | `feat/edt-06-convocations`, depuis `origin/main` (`f9e6178b`) |
| Rédigé par | Claude Code (Claude Opus 5.5) pour Whissy (`WhissyMt`), le 2026-12-07, sur consigne du coordinateur (#422) |
| Taille | S au module ; **M** d'après ce plan (une table, deux routes, deux impressions) |
| **Validé** | **visé par le chef le 7 déc.** (réponse transmise par le coordinateur dans #422, écrite dans `decisions.md`, `ebaf4260`) : migration **0111** ; questions 1 à 6, 8 et 11 à 13 selon les propositions ; questions 7, 10 et 14 comme le coordinateur les a tranchées ; question 9 : liste d'émargement du plan, variante « à afficher » **pour le supérieur seulement** |

## 1. Objet et critère de « terminé »

Ligne du module : « Convocations aux examens : salle, place et heure par élève, liste d'émargement, PDF en français, anglais et arabe ». Dépendance : les étudiants du modèle actuel. VSC-02 a été retirée des dépendances le 26 nov. (décision du chef, `decisions.md`).

Aujourd'hui, une épreuve publiée dit à l'étudiant toutes les salles de l'épreuve, sans lui dire laquelle est la sienne. EDT-06 donne à chaque étudiant **sa** salle, **sa** place et **son** heure. L'école imprime une **liste d'émargement** par salle.

**Terminé quand :**
- à la publication d'une épreuve, chaque étudiant de ses groupes (sous-groupes compris) reçoit une salle et un numéro de place. Une nouvelle publication garde les places déjà données (question 6) ;
- l'étudiant lit sa convocation dans « Mes examens » et l'imprime : épreuve, date, heure de convocation, heures de début et de fin, salle, place ;
- l'administration imprime toutes les convocations d'une épreuve et la liste d'émargement de chaque salle ; un surveillant imprime celle de sa salle ;
- les impressions existent en français, en anglais et en arabe (de droite à gauche), aux couleurs et au logo de l'école (EDT-04) ;
- il n'y a pas assez de places d'examen pour les étudiants réels : la publication est refusée, avec un message qui dit combien il en manque (question 3) ;
- un étudiant ne voit que sa propre place. Une liste d'émargement n'est lue que par l'administration et les surveillants de la salle.

## 2. Ce qui existe

Lu dans le code de `origin/main` (`f9e6178b`) :

| Élément | Fichier | Ce qu'il fait | Pour EDT-06 |
|---|---|---|---|
| Épreuve | `backend/models/SessionExamen.js` | titre, cours, période, date, heures, statut (`brouillon`, `publiee`, `annulee`), nature (`examen` ou `controle`) | réutilisé tel quel |
| Salles d'une épreuve | `SessionExamenSalle.js` | salle et **effectif** prévu dans la salle | la répartition par salle (question 3) |
| Groupes d'une épreuve | `SessionExamenGroupe.js` | groupes convoqués | la liste des étudiants passe par eux |
| Surveillants | `Surveillance.js` | une personne par salle et par épreuve | droit de lire la liste de **sa** salle |
| Places d'examen | `services/planning/examens.js:41` | `capacite_examen` de la salle, sinon `capacite × ratio_capacite_examen` | plafond d'une salle |
| Répartition | `examens.js:45` (`repartir`) | effectif **déclaré** des groupes (`Groupe.effectif`), au prorata des places | un nombre par salle, aucun nom |
| Publication | `examens.js:235` (`publierExamen`) | statut `publiee`, notification aux surveillants, notification aux groupes avec **toutes** les salles | la place se pose ici |
| Lecture étudiant | `examenController.js:66` (`getMesExamens`) | épreuves publiées de ses groupes et de leurs ancêtres | y ajouter sa place |
| Écran étudiant | `frontend/src/pages/MesExamens.jsx` (84 lignes) | joint les noms de toutes les salles (l. 54) | y montrer sa salle, sa place, l'impression |
| Écran administration | `frontend/src/pages/gestion/Examens.jsx` (305 lignes, au-dessus de 300) | crée, publie, surveille | les boutons d'impression vont dans un composant à part |
| Impression de l'emploi du temps | `frontend/src/utils/exportEmploiDuTemps.js` (EDT-04) | page HTML dans une fenêtre d'impression, logo et identité de l'école (`identiteEcole`, `adresseLogo`) | même patron, sans bibliothèque de PDF |
| Langues | `frontend/src/i18n/langues.js` | `LANGUES_ECRITES = ['fr','en','ar']`, `directionDe('ar') = 'rtl'` | l'arabe est écrit sans être dans le sélecteur |
| Étudiants | `Appartenir` (groupe ↔ étudiant), `Etudiant.numero_etudiant` (obligatoire), `groupes.js` (`avecDescendants`) | qui est dans quel groupe | liste réelle des étudiants d'une épreuve |
| Convocation de FOR-01 | `docs/conception/formation-continue/for-01-sessions-cohortes.md`, § 6 | contenu figé, trace de chaque envoi, remise en main propre | patron lu ; EDT-06 en prend moins (question 7) |

**Ce qui gêne :**
- aucune table ne lie un étudiant à une salle ni à une place ;
- l'effectif d'une salle vient de l'effectif **déclaré** des groupes, qui peut différer du nombre réel d'étudiants (`Appartenir`) ;
- `Examens.jsx` dépasse déjà 300 lignes : rien ne s'y ajoute sans en sortir.

## 3. Questions et propositions

Une question est notée « Bloque » quand le code ne peut pas commencer sans sa réponse.

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | **La place est-elle gardée ou recalculée ?** | **Gardée**, dans une table `PlacementsExamen` posée à la publication. Sans elle, ajouter un étudiant décale les places, et une convocation déjà imprimée devient fausse. C'est une **migration** : numéro à réserver par le coordinateur. Autre choix, sans migration : recalculer à chaque lecture, avec ce défaut | chef, 7 déc. (#422) : proposition retenue | oui |
| 2 | **Dans quel ordre place-t-on ?** | Par nom, puis prénom, puis numéro d'étudiant. Les salles se remplissent dans leur ordre d'enregistrement, et les places sont numérotées 1, 2, 3… dans chaque salle. Autre choix : un tirage au hasard, avec la graine gardée, pour éloigner les voisins habituels | chef, 7 déc. (#422) : proposition retenue | oui |
| 3 | **Combien d'étudiants par salle ?** | L'effectif enregistré de chaque salle sert de quota. S'il y a plus d'étudiants réels que la somme des quotas, ils vont dans les salles qui ont encore des places d'examen. Au-delà des places d'examen, la publication est **refusée** (409 `PLACES_INSUFFISANTES`, « 3 places d'examen manquent »), sans forçage | chef, 7 déc. (#422) : proposition retenue | oui |
| 4 | **Quelle heure de convocation ?** | Un réglage de l'école : le nombre de minutes avant le début de l'épreuve. **Vide par défaut** : sans réglage, la convocation donne l'heure de début. Aucun chiffre n'est écrit dans le code | chef, 7 déc. (#422) : proposition retenue. **Source** (question 15, coordinateur, 8 déc., #422) : une ligne du catalogue du moteur, `EXA.EPREUVE.DELAI_CONVOCATION` (minutes, sans défaut, niveau `G`), lue par le serveur ; pas de réglage dans le panneau d'ADM-02 dans EDT-06 : l'école le règle par l'API des valeurs | oui |
| 5 | **Les contrôles (`nature = controle`) ont-ils des convocations ?** | **Non** : seulement les examens. Un contrôle reste comme aujourd'hui, surveillé par l'enseignant, sans place. Autre choix : les deux | chef, 7 déc. (#422) : proposition retenue | non |
| 6 | **Que se passe-t-il après la publication ?** | À chaque nouvelle publication : un étudiant ajouté reçoit la première place libre ; un étudiant retiré perd la sienne ; les autres **gardent** leur place. Si la salle, la date ou l'heure change, chaque étudiant concerné reçoit la notification « Convocation modifiée ». Si l'épreuve est annulée, ses places restent pour l'historique ; « Mes examens » ne les montre plus | chef, 7 déc. (#422) : proposition retenue | oui |
| 7 | **Faut-il une trace de chaque remise ou envoi, comme FOR-01 ?** | **Non, pas dans EDT-06.** La convocation se lit en ligne et s'imprime ; son contenu vient de l'épreuve et du placement. La date de chaque placement est gardée (`attribue_le`). La trace d'envoi viendra avec COM-01, si le chef la veut pour les examens | coordinateur, 7 déc. (#429) : retenue telle quelle (découpage) | non |
| 8 | **Qui imprime quoi ?** | L'**étudiant** imprime sa convocation. L'**administration** imprime toutes les convocations d'une épreuve (une par page A4) et la liste d'émargement de chaque salle. Un **surveillant** imprime la liste de sa salle seulement | chef, 7 déc. (#422) : proposition retenue | oui |
| 9 | **Que contient la liste d'émargement ?** | En tête : l'école (logo et nom, EDT-04), l'épreuve, la date, les heures, la salle, les surveillants. Colonnes : place, nom, prénom, numéro d'étudiant, signature. En pied, à remplir à la main : inscrits, présents, absents, signatures des surveillants. Une variante **« à afficher »**, sans la colonne de signature, se colle à la porte de la salle | chef, 7 déc. (#422) : la liste du plan ; la variante « à afficher » **pour le supérieur seulement**. La question sera reposée avant toute école qui compte des mineurs | non |
| 10 | **Les présences à l'examen se saisissent-elles dans Planner ?** | **Non, pas dans EDT-06** : la feuille papier suffit. Une saisie après coup, comme l'appel (M-1), serait une autre fonction | coordinateur, 7 déc. (#429) : retenue telle quelle (découpage) | non |
| 11 | **Dans quelle langue s'imprime-t-on ?** | La langue de l'interface par défaut, et un choix fr, en ou ar dans le menu d'impression. L'arabe s'imprime de droite à gauche. Les nombres (places, heures, numéros) restent en chiffres latins (`ar-u-nu-latn`). Les noms s'impriment comme ils sont écrits, sans translittération | chef, 7 déc. (#422) : proposition retenue | oui |
| 12 | **Quel mot pour la personne convoquée ?** | En attendant UIX-02 (vocabulaire selon le profil) : « Convocation », suivie du nom. La liste dit « Nom », « Prénom », « N° ». Ni « étudiant » ni « élève » dans le document : il sert au collège comme au supérieur (EDT-04) | chef, 7 déc. (#422) : proposition retenue | non |
| 13 | **Faut-il un courriel en plus de la notification ?** | **Non.** La notification existante devient **individuelle** : « Examen planifié : salle B204, place 12, à 8 h 45 », au lieu de la liste des salles. Le courriel reste celui que l'école reçoit déjà par les notifications | chef, 7 déc. (#422) : proposition retenue | non |
| 14 | **L'application mobile ?** | **Hors d'EDT-06.** L'application lit les examens dans la semaine (`mobile/src/api/donnees.js`). La salle et la place y viendront dans une fonction MOB à nommer | coordinateur, 7 déc. (#429) : retenue telle quelle (découpage) | non |

## 4. Solution

À la publication d'un examen, le serveur établit la liste réelle des étudiants : `Appartenir` des groupes de l'épreuve et de leurs sous-groupes, sans doublon. Il garde les placements qui existent déjà, retire ceux des étudiants partis, et place les nouveaux (questions 2, 3 et 6), le tout dans la transaction de la publication. Sans assez de places d'examen, rien n'est publié.

Les impressions sont des pages HTML ouvertes dans une fenêtre d'impression, comme le PDF de l'emploi du temps (EDT-04). Le serveur ne donne que les données ; la page est construite dans le navigateur, dans la langue choisie.

```mermaid
sequenceDiagram
    participant A as Administration
    participant S as Serveur
    participant E as Étudiant
    participant V as Surveillant
    A->>S: PATCH /examens/:id/publier
    S->>S: étudiants réels (groupes + sous-groupes)
    S->>S: garde, retire, place (transaction)
    alt places d'examen insuffisantes
        S-->>A: 409 PLACES_INSUFFISANTES (n manquent)
    else
        S->>E: notification « salle, place, heure »
        S-->>A: épreuve publiée
    end
    E->>S: GET /examens/mes-examens (avec sa convocation)
    E->>E: imprime sa convocation (fr, en ou ar)
    V->>S: GET /examens/:id/emargement?salle=… (sa salle)
    V->>V: imprime la liste d'émargement
```

```mermaid
erDiagram
    SessionsExamen ||--o{ PlacementsExamen : "convoque"
    Users ||--o{ PlacementsExamen : "étudiant"
    Salles ||--o{ PlacementsExamen : "dans"
    PlacementsExamen {
        int id_session PK
        int id_user_etudiant PK
        int id_salle
        int place
        datetime attribue_le
    }
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/…` (numéro réservé) | créé | table `PlacementsExamen`, unique `(id_session, id_salle, place)` | — |
| `backend/models/PlacementExamen.js`, `models/index.js` | créé, modifié | modèle et associations | 30 |
| `backend/services/planning/placements.js` | créé | liste réelle, garder, retirer, placer ; lecture d'une convocation et d'une liste | 150 |
| `backend/services/planning/examens.js` | modifié | `publierExamen` appelle le placement ; notification individuelle | 272 → 290 |
| `backend/controllers/examenController.js` | modifié | `getMesExamens` avec la convocation ; `getEmargement` ; `getConvocations` | 138 → 180 |
| `backend/routes/examenRoutes.js` | modifié | `GET /:id/emargement` (administration ou surveillant de la salle), `GET /:id/convocations` (administration) | 38 → 42 |
| `frontend/src/utils/imprimerConvocations.js` | créé | pages HTML des convocations et des listes, sens de l'écriture, logo | 200 |
| `frontend/src/i18n/convocations.fr.js`, `.en.js`, `.ar.js` | créés | textes des impressions et des boutons | 40 chacun |
| `frontend/src/pages/MesExamens.jsx` | modifié | sa salle, sa place, son heure, « Imprimer ma convocation » | 84 → 110 |
| `frontend/src/components/examens/ImpressionsEpreuve.jsx` | créé | menu d'impression de l'administration et du surveillant | 90 |
| `frontend/src/pages/gestion/Examens.jsx` | modifié | une ligne : le composant ci-dessus | 305 → 306 |
| `backend/services/planning/convocations.js` | créé | heure de convocation, notifications individuelles, données des impressions (sorti de `placements.js`, pour la taille) | 130 |
| `frontend/src/components/examens/impression.js`, `frontend/src/services/convocations.js`, `frontend/src/i18n/index.js` | créés, modifié | ouverture de la fenêtre d'impression, appels aux deux routes, enregistrement des textes | 40, 10, +6 |
| `backend/services/moteur/catalogue/parametres/13-examens.json` | modifié | question 4 et 15 : ligne `EXA.EPREUVE.DELAI_CONVOCATION`, durée en minutes, **sans défaut**, niveau `G` (l'école) | +1 ligne |
| `docs/conception/moteur-planification/catalogue/EXA.md`, `README.md`, `dependances.md` | modifiés | pages régénérées par `node scripts/catalogue-moteur-doc.mjs` (un test les compare au catalogue) | +1 ligne |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ce qui existe, et l'état de la ligne EDT-06 | +1 ligne |

`services/moteur/valeurs/reglagesEcole.js` et `frontend/src/components/configuration/reglages.js` **ne changent pas** (question 15) : le délai n'a pas de réglage dans le panneau de configuration dans EDT-06.

## 6. Données et migration

- **Une table**, `PlacementsExamen`, propriété du module EDT :
  - clé primaire `(id_session, id_user_etudiant)` ;
  - unique `(id_session, id_salle, place)` ;
  - clés étrangères vers `SessionsExamen` (suppression en cascade), `Users` et `Salles`.
- **Numéro de migration** : **0111**, réservé par le coordinateur le 7 déc. (#429) et visé par le chef le 7 déc. (#422).
- **Étendre puis contracter** : la table est nouvelle ; aucune colonne existante ne change.
- **Base qui a déjà des épreuves publiées** : aucun placement n'est créé par la migration. Une épreuve publiée avant EDT-06 reçoit ses places à sa prochaine publication ; sans elle, « Mes examens » montre les salles comme aujourd'hui.
- **Retour arrière** : la table se supprime, et le code d'avant ne la lit pas.

## 7. Sécurité, isolation et exigences produit

- **Droits** :
  - l'étudiant ne lit que sa propre place (la route lit `req.user`, aucun identifiant d'étudiant n'est accepté) ;
  - la liste d'émargement est réservée à l'administration et au surveillant de **cette** salle ; tout autre appel reçoit 403 ;
  - les convocations de toute l'épreuve sont réservées à l'administration.
- **Isolation** : une base par école, comme les tables d'examen (canal de la base). Aucun canal nouveau.
- **Données personnelles** : nom, prénom, numéro d'étudiant et place, sur papier, dans la salle. Au collège, ces élèves sont **mineurs** : la liste « à afficher » (question 9) met leurs noms sur une porte. Le chef a tranché le 7 déc. : la variante « à afficher » sert au supérieur seulement, et la question sera reposée avant toute école qui compte des mineurs.
- **EP-19** : aucune page nouvelle. Les impressions sont construites dans le navigateur, et leurs données pèsent quelques kilo-octets (mesuré dans la PR).
- **N3** : sans objet. Rien n'est téléchargé : la fenêtre d'impression est construite sur place.
- **Interface** : la grille du § 9 de `regles-interface.md` est remplie dans la PR (boutons, focus, arabe de droite à gauche, 390 px).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Comparatif Odoo, l. 44 | `07-comparatif-odoo.md` | appliquée | Odoo a des convocations (« hall tickets ») ; Planner avait les salles et les surveillances, mais pas la convocation |
| M17 | `14-reprendre-et-depasser.md` | appliquée | aucun format d'examen d'un pays : pas de modèle national, pas de numéro d'État ; le délai de convocation est un réglage de l'école |
| M18 | idem | appliquée | groupes emboîtés : les étudiants des sous-groupes d'une promotion sont convoqués |
| N3 | idem | sans objet | rien n'est téléchargé (§ 7) |
| R9 | idem | sans objet | aucun appel n'est saisi (question 10) |

**Public** : *tous*. Le supérieur d'abord (étape 3) ; le collège est servi par les mots neutres (question 12) et l'impression.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un élève sans téléphone ni ordinateur** | l'administration imprime sa convocation et la lui remet ; la liste « à afficher » est collée à la porte ; il n'a besoin d'aucun appareil | parcours : l'administration imprime toutes les convocations |
| **B. Connexion lente ou coupée** | une seule requête, de quelques kilo-octets, par impression ; une fois ouverte, la fenêtre s'imprime sans réseau ; sans réseau, l'étudiant garde le papier | poids mesuré dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | C1 : la liste « à afficher » se projette ; C2 : tout est sur papier (convocations, émargement) | impressions vérifiées dans les trois langues |

## 8. Tests

- **Unitaires** (`placements.js`) :
  - ordre de placement ;
  - remplissage des salles par quota, puis jusqu'aux places d'examen ;
  - refus quand il manque des places, avec le nombre ;
  - stabilité : ajouter ou retirer un étudiant ne déplace personne d'autre ;
  - un étudiant de deux groupes de l'épreuve n'est placé qu'une fois.
- **Intégration** :
  - la publication pose les places ; une deuxième publication les garde ;
  - l'étudiant ne voit que sa place ;
  - un surveillant d'une autre salle reçoit 403, et un étudiant aussi sur `/emargement` ;
  - un contrôle n'a pas de place (question 5) ;
  - une épreuve annulée ne montre plus de convocation.
- **Frontend** (`node:test`) :
  - la page imprimée est en `dir="rtl"` en arabe et garde les chiffres latins ;
  - colonnes de la liste ;
  - aucun mot « étudiant » ni « élève » dans le document.
- **Parcours** : l'administration publie un examen, l'étudiante voit « salle, place, heure » dans « Mes examens », et la liste d'émargement de la salle s'ouvre.
- **Régression** : la notification de publication garde son lien vers « Mes examens ».

## 9. Étapes de livraison

1. Ce plan, commité seul, puis visé par le chef (migration).
2. La migration, le modèle et `placements.js`, avec les tests unitaires.
3. La publication, les routes et les droits, avec les tests d'intégration.
4. Les impressions (trois langues) et les écrans, avec les tests du frontend.
5. Le parcours, la grille du § 9, les mesures, la fiche de session et la ligne du module.

Un commit par étape.

## 10. Risques et retour arrière

- **Effectif déclaré et effectif réel** : ils divergent souvent. La publication refusée faute de places le révèle. Le message dit combien de places manquent et dans quelle épreuve.
- **Un étudiant ajouté juste avant l'épreuve** : il reçoit la première place libre ; il faut réimprimer la liste de sa salle. Le bouton dit la date du dernier placement.
- **Retour arrière** : annuler les commits ; la table se supprime sans toucher les épreuves.

## 11. Hors périmètre

- La saisie des présences à l'examen (question 10).
- La trace des envois et des remises (question 7, COM-01).
- L'application mobile (question 14).
- Les copies anonymes, les numéros d'anonymat et les notes (VSC-08).
- Les tiers temps et les aménagements d'épreuve : une fonction à nommer, si le chef la veut.
