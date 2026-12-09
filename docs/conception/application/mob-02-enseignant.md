# MOB-02 · L'enseignant dans l'application — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · chantier ouvert le 8 décembre 2026 |
| Branche | `doc/mob-02-enseignant`, puis `feat/mob-02-enseignant` |
| Rédigé par | agent, le 8 décembre 2026 |
| **Validé** | en attente |

Ce plan applique le **bloc D du pilote** et les réponses du chef du 7 décembre (`docs/plan/decisions.md`, entrée du 7 déc. 2026, l. 1043 à 1048, branche `doc/coordination-2026-12-07-soir`) :

- **D1** : l'ordre du bloc est MOB-07 (#393, fusionnée), **MOB-02**, MOB-08 côté téléphone, puis MOB-01, qui sert de recette aux trois.
- **D2** : `b/v4-application` est **abandonnée** ; ses huit commits sont V-1 à V-4 (thème, cartes, salle de quiz) et ne contiennent rien du rôle enseignant. MOB-02 part de `main` ; la suppression de la branche revient au chef.
- **D3** : MOB-02 pour le pilote = la **connexion de l'enseignant** (permanent et vacataire), son **emploi du temps du jour et de la semaine**, l'**appel de ses séances**. « Classes » passe au bloc E.
- **D4** : l'appel sur le téléphone est **à la main et en ligne** ; le QR code reste sur l'écran projeté du web.
- **D5** : la piste `expo-sqlite` avec SQLCipher et la clé dans `expo-secure-store` est **comparée dans ce plan** avant tout choix ; l'installation d'une dépendance reviendra au chef avec ce plan (comparaison au § 6).
- **D6** : préparer un appel hors ligne exigera le verrouillage d'écran du téléphone — hors de ce lot, qui n'écrit rien hors ligne.
- **D7** : changer d'adresse ou de compte est refusé tant qu'un lot attend son envoi — sans objet ici, rien ne s'envoie après coup.
- **D8** : téléphone de recette = Android avec SDK et `adb` sur le poste de l'agent, un téléphone d'essai et des comptes fictifs.

## 1. Objet et critère de « terminé »

**Objet.** Ouvrir l'application aux comptes enseignants et leur y donner les trois gestes du pilote : entrer, lire son emploi du temps, faire l'appel de ses séances.

**Critère de « terminé »**, vérifié à la recette (D8) avec un compte **permanent** et un compte **vacataire** fictifs, tous deux à double authentification :

1. l'enseignant se connecte dans l'application (mot de passe, puis code de double authentification), et voit son tableau et sa semaine ;
2. la séance en cours ou la prochaine est celle que le site annonce au même moment ;
3. il ouvre l'appel d'une de ses séances du jour, coche ou décoche des étudiants à la main, et ferme l'appel ;
4. les mêmes présences apparaissent sur le site au rafraîchissement suivant, et le rappel de l'appel arrive en notification sur son téléphone ;
5. un étudiant ne voit ni ces écrans ni ce bouton ; un compte `admin` reste refusé ;
6. captures dans la recette et poids de l'écran d'appel écrit dans la PR (RI-37).

**Non compris** (D3, et § 11) : les classes, les devoirs, les supports, les quiz, le scan, le rapport de séance, le QR sur le téléphone, l'appel hors ligne, les comptes parents.

## 2. Ce qui existe

Tout est lu sur `origin/main` `df0c69d9`.

### 2.1 L'accès

| Élément | État | Où |
|---|---|---|
| Connexion, jetons au trousseau, profil relu au démarrage | fait | `mobile/src/auth/AuthContext.jsx` (153 l.) |
| Double authentification à la connexion | **déjà faite** (MOB-11) : `/auth/login` rend `mfa_requis` et un défi, `verifierCode` appelle `/auth/mfa/verifier` | `AuthContext.jsx:99-121` ; serveur `backend/controllers/authController.js:226-264`, `backend/services/mfa.js:200-212` |
| Mot de passe provisoire | fait (MOB-11) : état `motDePasseAChanger` | `AuthContext.jsx:46-60` |
| Refus des autres rôles | **le verrou de ce lot** : `if (user?.role !== 'etudiant') return 'role'` | `mobile/src/auth/regles.js:12` |
| Double authentification obligatoire pour le personnel | fait côté serveur : `mfaObligatoire` pour les rôles du personnel, `mfa_a_configurer` dans `/auth/me` | `backend/services/mfa.js:34-35`, `backend/controllers/authController.js:95` |
| Jeton de notification | aucune restriction de rôle | `backend/routes/pushTokenRoutes.js:8-9` |

Conséquence utile : rien à faire côté serveur pour la connexion d'un enseignant. **MOB-02 ne change que la règle du rôle et les écrans.**

### 2.2 Les rôles et les statuts

- `Users.role` vaut `admin`, `enseignant`, `etudiant` ou `personnel` (`backend/models/Users.js:34-35`). C'est la source de vérité de `requireRole` (`backend/middleware/roleMiddleware.js:16-33`).
- « Permanent » et « vacataire » ne sont **pas** des rôles : c'est `Enseignant.statut` (`permanent` ou `vacataire`, `backend/services/enseignants/ligneImport.js:14`). Un vacataire a donc le même compte et les mêmes routes qu'un permanent ; seule sa charge diffère. La demande du chef (D3) ne demande pas d'écran distinct, et ce plan n'en prévoit pas.
- ADM-01 ajoute une matrice de droits (`backend/services/habilitations/matrice.js`), mais `requireRole` lit toujours `Users.role`. Un compte `personnel` qui détient le rôle « enseignant » dans la matrice n'entre donc pas dans l'application (question 2).

### 2.3 L'emploi du temps

| Élément | État | Où |
|---|---|---|
| Emploi du temps de l'étudiant connecté, même forme pour le web et l'application | fait | `GET /emplois-du-temps/moi?du=&au=`, `backend/routes/emploiDuTempsRoutes.js:38-45`, service `backend/services/planning/monEmploiDuTemps.js:95-165` |
| Ce service est **réservé aux étudiants** | `requireRole("etudiant")`, et un test l'affirme : « réservé aux étudiants » | `emploiDuTempsRoutes.js:41`, `backend/tests/integration/monEdt.test.js:160-161` |
| Emploi du temps d'un enseignant (lui-même ou administration) | fait, mais **autre forme** : `{ enseignant_id, periode, emploi_du_temps }` groupé par jour, séances **annulées exclues**, ni événements ni examens, paramètres `date_debut`/`date_fin` | `emploiDuTempsRoutes.js:21-26`, `backend/controllers/emploiDuTempsController.js` |
| Tableau et semaine de l'application | lisent `chargerSeances`, normalisent par `shared/session.js` | `mobile/src/api/donnees.js:31-39`, `mobile/src/app/(onglets)/index.jsx`, `mobile/src/app/(onglets)/semaine.jsx` |
| Cache de lecture | `AsyncStorage`, préfixe `planner.cache.`, « mis à jour à HH:MM » | `mobile/src/cache.js:7-24`, `mobile/src/app/(onglets)/index.jsx:29-45` |
| Mes classes (module × groupe), dont l'état de l'appel | fait, **réservé au rôle enseignant** | `GET /enseignants/mes-classes`, `backend/services/planning/mesClasses.js:35-100` |

La forme de la réponse étudiante est celle que l'application sait déjà afficher (panneau, grille, mois). La forme enseignante du web n'est pas réutilisable telle quelle dans l'application : ni `seances` à plat, ni `evenements`, ni `examens`.

### 2.4 L'appel

| Élément | État | Où |
|---|---|---|
| Droits : enseignant principal, co-enseignant accepté, ou administration | fait | `peutFaireAppel`, `backend/services/presences/appel.js:65-70` |
| Ouvrir l'appel (**le jour de la séance seulement**) | fait | `appel.js:107-118` |
| Liste d'appel : attendus, présents, retards, signalements, état | fait | `appel.js:135-168` |
| Marquer un étudiant à la main `{ statut: present \| retard \| absent, motif }` | fait | `PUT /presences/seances/:id/etudiants/:idUser`, `backend/routes/presenceRoutes.js:84-86` |
| Fermer l'appel (la séance devient réalisée) | fait | `appel.js:211-219` |
| Rappel 5 minutes avant la fin, notification et push, lien `/appel/:id` | fait | `backend/services/presences/rappelAppel.js:23-104` |
| Écran d'appel de l'application | **absent** | aucune route `app/appel/` |
| Lien `/appel/:id` dans l'application | **tombe sur la liste des alertes** | `mobile/src/alertes/liens.js:13-33` |

Le serveur offre donc tout ce qu'il faut, y compris les droits. Le lot est un lot d'application et d'accès, plus une route de lecture de l'emploi du temps pour l'enseignant.

### 2.5 Ce qui manque et qui gêne

- `mobile/src/app/(onglets)/_layout.jsx:71-88` déclare cinq onglets fixes, dont le scan (étudiant) et la bibliothèque ; rien ne dépend du rôle.
- `mobile/src/semaine/FicheSeance.jsx:81` affiche la ligne de l'enseignant, inutile à un enseignant, et ne propose aucune action liée à l'appel.
- Aucune traduction `app.appel.*` ni `app.enseignant.*` dans `shared/i18n/fr.js` et `shared/i18n/en.js`.
- `docs/plan/modules/MOB-application.md:14` écrit encore « l'application refuse tout rôle autre qu'étudiant » et cite `b/v4-application` comme branche enseignante : c'est inexact depuis D2. L'état de la ligne MOB-02 du module et de `suivi.md` revient au coordinateur.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Qui entre dans l'application ? | tout compte `role = "enseignant"`, quel que soit `Enseignant.statut` (permanent ou vacataire) ; un vacataire a le même compte et les mêmes routes qu'un permanent | **décidé le 7 déc. (D3)** : « permanent et vacataire » |
| 2 | Un compte `role = "personnel"` qui détient le rôle « enseignant » dans la matrice d'ADM-01 entre-t-il ? | **non** dans ce lot : la règle du serveur reste `requireRole("enseignant")`, et un test le dit ; la question revient à ADM-01 | |
| 3 | Quels onglets pour l'enseignant ? | **Tableau · Semaine · Compte** ; ni Scanner (le scan reste aux étudiants), ni Bibliothèque, ni Classes. L'appel s'ouvre depuis la séance, pas depuis un onglet | décidé pour les Classes (D3 : bloc E) ; la forme des onglets reste à confirmer |
| 4 | Une route ou deux pour l'emploi du temps ? | une **route nouvelle** `GET /emplois-du-temps/enseignant/moi`, même réponse que `/moi` ; `/moi` **reste réservé aux étudiants**, son test (`monEdt.test.js:160-161`) ne bouge pas | |
| 5 | Les séances annulées restent-elles visibles chez l'enseignant ? | **oui**, marquées « annulée », comme pour l'étudiant ; le web de l'enseignant les masque aujourd'hui, ce qui est un défaut à ne pas recopier | |
| 6 | Que fait-on du QR code sur le téléphone ? | **rien** : il n'apparaît jamais dans l'application ; l'écran projeté du web le garde | **décidé le 7 déc. (D4)** |
| 7 | Un co-enseignant peut-il ouvrir l'appel ? | **oui**, `peutFaireAppel` l'autorise déjà ; le bouton suit un champ calculé par le serveur (`peut_appeler`), jamais une règle écrite dans l'application | |
| 8 | Le rappel de l'appel arrive-t-il sur le téléphone ? | **oui**, sans code de plus : la notification et son push existent, le jeton n'a pas de contrôle de rôle ; le lien `/appel/:id` ouvre le nouvel écran | |
| 9 | Le stockage local (D5) | voir la comparaison du § 6 : **aucune dépendance nouvelle** dans ce lot ; `expo-sqlite` + SQLCipher seulement avec l'appel hors ligne (MOB-08 natif) | décision du 7 déc. : comparer ici, dépendance au chef |
| 10 | Le verrouillage d'écran (D6) et le refus de changer d'installation (D7) | **sans objet** dans ce lot : rien ne se prépare hors ligne, rien n'attend son envoi | décidé le 7 déc. (D6, D7) |
| 11 | `b/v4-application` | **rien à reprendre** : huit commits V-1 à V-4 sans rôle enseignant ; MOB-02 part de `main` | **décidé le 7 déc. (D2)** ; suppression au chef |
| 12 | Un enseignant sans double authentification configurée (`mfa_a_configurer`) | l'application **ne le laisse pas entrer** et lui dit d'ouvrir le site de son école (adresse de l'installation) pour l'activer ; elle ne propose pas de l'activer sur le téléphone dans ce lot | |
| 13 | Que montre le tableau d'un enseignant ? | sa séance en cours ou la prochaine, les séances du jour, celles du prochain jour de cours, ses alertes ; **pas** de bloc « supports » (bibliothèque, bloc E) | |

## 4. Solution

### 4.1 Le principe

1. **Un seul endroit décide des rôles** : `etatApresConnexion` accepte `etudiant` et `enseignant`, rend `role` pour tout autre. Une fonction `roleDe(user)` rend `etudiant` ou `enseignant`, et les écrans s'en servent.
2. **Le serveur calcule ce que l'application ne doit pas décider** : `seancesDeLEnseignant` rend les séances de l'enseignant (principal **ou** co-enseignant), avec un champ `peut_appeler` par séance, calculé par `peutFaireAppel`. Une seule règle, un seul endroit.
3. **Une forme de réponse pour les deux rôles** : la route nouvelle rend les mêmes clés que `/moi` (`du`, `au`, `groupes`, `seances`, `evenements`, `examens`), donc l'application affiche l'emploi du temps de l'enseignant avec le code et les composants de l'étudiant (`shared/session.js`, `GrilleSemaine`, `VueMois`, `FicheSeance`).
4. **L'appel est un écran à part** : `app/appel/[id].jsx`, ouvert depuis la fiche de la séance du jour. En ligne seulement (D4) ; un bandeau dit ce qu'il faut quand le réseau manque, et une marque refusée reste visible avec sa raison (RI-36).
5. **Rien de nouveau dans le stockage** : la semaine et le jour se gardent comme aujourd'hui (`cache.js`), et **aucun nom d'étudiant ne s'écrit sur le téléphone**. L'appel se lit et s'écrit en ligne.

```mermaid
sequenceDiagram
    autonumber
    participant T as Téléphone de l'enseignant
    participant A as Application (Expo Router)
    participant S as Serveur Planner
    T->>A: identifiant et mot de passe
    A->>S: POST /auth/login (X-Client: mobile)
    S-->>A: mfa_requis et défi
    A->>S: POST /auth/mfa/verifier { defi, code }
    S-->>A: jetons et compte
    A->>A: etatApresConnexion → connecte (rôle enseignant)
    A->>S: GET /emplois-du-temps/enseignant/moi?du=&au=
    S-->>A: seances (annulées comprises) et peut_appeler par séance
    T->>A: toucher la séance du jour
    A->>S: GET /presences/seances/:id
    S-->>A: attendus, présents, état de l'appel
    T->>A: Ouvrir l'appel
    A->>S: POST /presences/seances/:id/ouvrir
    T->>A: cocher un étudiant
    A->>S: PUT /presences/seances/:id/etudiants/:idUser { statut }
    S-->>A: liste à jour
    T->>A: Fermer l'appel
    A->>S: POST /presences/seances/:id/fermer
    S-->>A: présents et séance réalisée
```

```mermaid
flowchart LR
    subgraph Application
        R["auth/regles.js<br/>rôle → état"] --> L["(onglets)/_layout.jsx<br/>onglets par rôle"]
        L --> TB["Tableau"]
        L --> SM["Semaine"]
        TB --> F["semaine/FicheSeance.jsx<br/>bouton « Faire l'appel »"]
        SM --> F
        F --> AP["app/appel/[id].jsx"]
        AP --> P["appel/LigneEtudiant.jsx"]
        AP --> D["api/donnees.js"]
        AL["alertes/liens.js<br/>/appel/:id"] --> AP
    end
    D --> R1["GET /emplois-du-temps/enseignant/moi"]
    D --> R2["GET et PUT /presences/seances/:id…"]
    R1 --> SV["services/planning/edtEnseignant.js"]
    R2 --> SE["services/presences/appel.js"]
```

### 4.2 Les écrans dans la grille du § 9

Grille de `docs/plan/regles-interface.md` § 9, appliquée à l'écran d'appel, qui est le seul écran nouveau et le seul qui écrit.

| Question | Réponse |
|---|---|
| 1. Une action principale (RI-01, RI-04) | une seule : « Fermer l'appel » quand il est ouvert, « Ouvrir l'appel » sinon ; « Retard » et « Absent » sont les états d'une ligne, pas des boutons concurrents |
| 2. Tout au clavier, focus visible (RI-16, RI-17) | sur téléphone, chaque ligne est une cible unique qui ouvre trois choix (RI-40) ; sur tablette avec clavier, l'ordre de tabulation suit la liste |
| 3. axe-core sans violation (RI-14) | chaque ligne porte un nom accessible (« Nom, Prénom, absent, toucher pour changer ») ; le parcours d'appel est ajouté au contrôle |
| 4. Noms accessibles, pas seulement la couleur (RI-05, RI-20) | l'état est écrit (« présent », « retard », « absent ») ; la couleur ne fait que renforcer |
| 5. Cibles de 24 px, 44 px pour les actions (RI-18) | une ligne = 56 px de haut au moins ; le bouton d'appel suit `CIBLE_TACTILE` |
| 6. Aucun geste obligatoire (RI-19, RI-40) | **aucun glisser** : toucher la ligne, puis toucher le choix |
| 7. Annuler ou confirmer (RI-07) | un statut est **réversible** : le retoucher propose « marquer absent », qui défait ; aucune confirmation modale ; seule la fermeture de l'appel est définitive et elle demande confirmation, avec des boutons-verbes (« Fermer l'appel », « Continuer ») |
| 8. Quatre états distincts (RI-27) | chargement, échec (avec « Réessayer »), séance sans étudiant inscrit, liste servie |
| 9. Un refus dit quoi faire et garde la saisie (RI-31, RI-32, RI-34) | un 403 dit « Vous ne faites pas l'appel de cette séance » ; un 409 « L'appel se fait le jour de la séance » ou « L'appel n'est pas ouvert » ; la marque refusée reprend son état d'avant, avec sa raison |
| 10. Mots de l'école, traduits, sans capitales (RI-24, RI-26, RI-28) | clés `app.appel.*` en français et en anglais ; « appel », « présent », « retard », « absent », « fermer l'appel » |
| 11. Attente de plus de 1 s (RI-35) | la liste montre un indicateur ; une marque s'affiche tout de suite puis se confirme (RI-36) |
| 12. Sous 700 px, 200 %, sans survol (RI-23, RI-38, RI-39) | écran de téléphone par construction ; aucune information au survol |
| 13. Rien de gauche ni de droite, `dir="rtl"` (RI-41, RI-42) | propriétés logiques seulement ; le compteur de présents ne s'inverse pas |
| 14. Mesures écrites dans la PR (RI-37) | poids de la liste d'appel d'une classe de 60 étudiants, et durée d'ouverture, écrits dans la PR de l'étape 4 |

Les autres écrans sont réutilisés sans changement de dessin : le tableau et la semaine sont ceux de l'étudiant, et la fiche de séance ne gagne qu'un bouton. **Un seul mot par action (RI-25)** : « Faire l'appel » sur la fiche, « Ouvrir l'appel » puis « Fermer l'appel » sur l'écran ; le mot « Confirmer » n'apparaît nulle part.

### 4.3 Le skill `conception-mobile` (complément demandé le 8 déc.)

Le skill `.claude/skills/conception-mobile/SKILL.md` a été fusionné par #451, **après** l'écriture de ce plan ; le coordinateur demande de le citer avant le visa. Il ne change aucune décision : les Règles d'interface et la charte priment, et il dit comment tenir le mouvement, l'attente et la sortie sur l'écran d'appel, seul écran nouveau et seul écran qui écrit.

| Ce que le skill demande | Ce que fait l'écran d'appel |
|---|---|
| **Mouvement** (§ 3) : `duree-rapide` 120 ms à l'appui, `duree` 200 ms pour une transition, `duree-lente` 320 ms à l'ouverture d'un panneau, **aucune autre durée** (RI-22), une seule courbe `[0.22, 1, 0.36, 1]` ; chaque animation lit `useReducedMotion()` et passe à l'état final sans transition ; seules la position, l'échelle et l'opacité s'animent (`transform`, `opacity`), jamais une mise en page | `mobile/src/theme.js` exporte déjà `DUREE_RAPIDE`, `DUREE` et `COURBE`. La ligne d'appel et ses trois statuts partagent un même retour d'appui : réduction à **0,97** et opacité, à 120 ms, sans délai. L'apparition de la liste est un décalage de 8 à 16 px avec fondu, en cascade de 40 ms, une seule fois, et la durée totale reste dans les 320 ms |
| **Chargement** (§ 4) : rien avant 1 s ; entre 1 et 10 s, un **squelette de la forme finale**, de mêmes dimensions, pour que rien ne saute ; au-delà de 10 s, une progression et « Arrêter » ; pour un envoi de bouton, l'indicateur **dans** le bouton, à largeur fixe | la liste montre un squelette aux dimensions des lignes réelles (puce ronde, nom, statut, chevron) après 1 s ; « Ouvrir l'appel » et « Fermer l'appel » portent leur indicateur dans une place de **22 px**, donc le bouton ne change pas de largeur. L'appel d'une classe répond en moins de 10 s : la progression et « Arrêter » ne s'appliquent pas ici, et restent réservées à MOB-08, qui peut attendre un envoi hors ligne |
| **Style** : celui de l'étude du style mobile (#383) et d'UIX-10h **s'il est arrêté avant l'étape B** (jetons de la charte, icônes Lucide, boutons en pilule, champs à 8 px, barre d'onglets à fond plein, composants maison, sans Lottie) ; sinon, suivre le style actuel | **#383 et UIX-10h ne sont pas arbitrées** : le chef, le 8 déc., demande de mettre l'étude à jour, puis de la fermer en étude ou d'en faire UIX-10h. L'écran d'appel suit donc **le style actuel** : `shared/charte/jetons.json` lu par `mobile/src/theme.js`, composants maison, aucune valeur en dur. Si UIX-10h est arrêtée avant l'étape B, la PR B reprend ses jetons sans que ce plan change |
| **Sortie attendue** (§ 6 et « Sortie attendue ») : grille du § 9 de `regles-interface.md` cochée, mesures (EP-3 : application ouverte en moins de 2 s, RI-37) et captures à **320 px** et en **droite à gauche** | la grille est cochée au § 4.2 ; les captures à 320 px et en droite à gauche, le poids de la liste d'une classe de 60 étudiants et la durée d'ouverture entrent dans la **PR B** (étape 3 du § 9), avec l'essai sur téléphone de D8 |

Trois conséquences pour l'écriture, appliquées à l'étape B (branche `feat/mob-02-appel`, `3ba2aaec`) :

- le retour d'appui vit dans un composant commun, `mobile/src/board/Appui.jsx`, et non dans chaque écran, pour que la ligne et les trois statuts ne divergent pas ;
- le squelette accepte la forme de ce qu'il remplace (`SqueletteListe` avec `forme="eleve"`), et non une barre générique ;
- l'indicateur d'envoi occupe une place fixe dans le bouton, ce qui évite le saut de largeur que le skill interdit.

## 5. Fichiers créés ou modifiés

Deux PR, chacune de taille M au plus : (A) le serveur et l'accès, (B) l'appel.

### PR A · le serveur et l'accès

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/planning/edtEnseignant.js` | créé | `seancesDeLEnseignant` : séances de l'enseignant (principal et co-enseignant), annulées comprises, `peut_appeler` par séance, même forme que l'étudiant | ≈ 120 l. |
| `backend/routes/emploiDuTempsRoutes.js` | modifié | route `GET /enseignant/moi` **déclarée avant** `/enseignant/:id`, `requireRole("enseignant")` | + 10 l. |
| `backend/tests/integration/edtEnseignant.test.js` | créé | droits, contenu, annulées, co-enseignement, voisin exclu, `/moi` toujours refusé à un enseignant | ≈ 170 l. |
| `mobile/src/auth/regles.js` | modifié | `roleDe` ; `etatApresConnexion` accepte `enseignant` | + 10 l. |
| `mobile/src/app/(onglets)/_layout.jsx` | modifié | onglets selon le rôle : Tableau, Semaine, Compte ; scan, bibliothèque et jeux pour l'étudiant seul | + 30 l. |
| `mobile/src/api/donnees.js` | modifié | `versSeance` conserve `peut_appeler` | + 5 l. |
| `mobile/__tests__/regles.test.js` | modifié | étudiant, enseignant, `admin` refusé, mot de passe provisoire | + 20 l. |

### PR B · l'appel

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/appel/statuts.js` | créé | règles pures : état d'une ligne, statut suivant, compteur, `peutFaireLAppel(seance, maintenant)` | ≈ 70 l. |
| `mobile/src/appel/LigneEtudiant.jsx` | créé | une ligne, son état écrit, ses trois choix | ≈ 110 l. |
| `mobile/src/app/appel/[id].jsx` | créé | écran d'appel : liste, ouvrir, marquer, fermer, quatre états | ≈ 230 l. |
| `mobile/src/api/donnees.js` | modifié | `chargerAppel`, `ouvrirAppel`, `marquerEtudiant`, `fermerAppel`, et la lecture d'un refus en clair | + 25 l. |
| `mobile/src/semaine/FicheSeance.jsx` | modifié | bouton « Faire l'appel » si la séance est du jour et `peut_appeler` ; pas de ligne d'enseignant pour un enseignant | + 25 l. |
| `mobile/src/app/(onglets)/index.jsx` | modifié | pas de bloc « supports » pour un enseignant | + 10 l. |
| `mobile/src/alertes/liens.js` | modifié | `/appel/:id` ouvre l'écran d'appel | + 5 l. |
| `shared/i18n/fr.js`, `shared/i18n/en.js` | modifiés | `app.appel.*`, `app.enseignant.*` | + 30 l. chacun |
| `mobile/__tests__/appel.test.js` | créé | statuts, compteur, séance d'un autre jour, séance d'autrui | ≈ 90 l. |

Aucun fichier de `frontend/` n'est touché : le site ne change pas.

## 6. Données et migration

**Aucune migration, aucune table touchée, aucun numéro à réserver** : le lot ne fait que lire (`affectations`, `appel_seance`, `presences`, `users`) par des services existants.

### 6.1 La comparaison demandée (D5)

Le chef a demandé de comparer `expo-sqlite` avec SQLCipher et la clé dans `expo-secure-store` **avant tout choix**. Quatre options, avec ce que l'application a déjà :

| Option | Ce qu'elle donne | Limites constatées | Verdict |
|---|---|---|---|
| **A. Ne rien ajouter** (`AsyncStorage`, `cache.js:7-24`) | la semaine et le jour se lisent hors ligne, avec « mis à jour à HH:MM », comme pour l'étudiant | pas de chiffrement ; pas de requête ; le stockage Android est de 6 Mo par défaut | **retenue pour MOB-02** : seules des séances y entrent, **aucun nom d'étudiant** |
| **B. `expo-sqlite` + SQLCipher**, clé dans `expo-secure-store` | une base chiffrée, interrogeable, qui survit à une coupure | absent d'Expo Go ; demande `useSQLCipher` dans `app.json` puis `npx expo prebuild` et une reconstruction ; `PRAGMA key` **ne fait rien et ne lève rien** si le binaire n'a pas SQLCipher, d'où le contrôle obligatoire par `PRAGMA cipher_version` ; une clé de plus à ranger et à faire tourner | **nécessaire seulement quand des noms d'étudiants dormiront sur le téléphone**, c'est-à-dire l'appel hors ligne (MOB-08 natif, avec D6) |
| **C. Un fichier chiffré** dans `expo-file-system` | aucune dépendance de plus (`expo-file-system` est déjà là, `mobile/package.json`) | pas de chiffrement authentifié prêt à l'emploi ; réécriture entière du fichier à chaque présence ; reprise après coupure à écrire soi-même | écartée |
| **D. Rien de persistant** (tout en ligne) | le plus simple | la semaine ne se lit plus sans réseau, alors que l'étudiant l'a depuis MOB-06 ; régression visible en salle | écartée pour la lecture |

Sources : documentation Expo de `expo-sqlite`, section SQLCipher (`useSQLCipher`, absence d'Expo Go, `PRAGMA cipher_version`), consultée le 8 décembre 2026 ; `mobile/package.json` pour les dépendances présentes.

**Conclusion proposée** : ce lot n'installe **aucune** dépendance (option A). L'option B reste la piste pour l'appel hors ligne, et son installation — `expo-sqlite` avec `useSQLCipher` — attend le plan de **MOB-08 natif**, avec la mesure de son effet sur la taille de l'APK et la preuve du chiffrement sur l'appareil de recette (D8). Le chef tranche au visa.

### 6.2 Ce qui ne s'écrit jamais sur le téléphone

La liste d'appel contient des noms d'étudiants. Dans ce lot elle **ne quitte pas la mémoire de l'écran** : elle n'entre ni dans `cache.js`, ni dans `AsyncStorage`, ni dans un journal. C'est la raison pour laquelle l'option A suffit, et la raison pour laquelle l'appel est en ligne (D4).

## 7. Sécurité, isolation et exigences produit

- **Droits.** Aucun contrôle de droits nouveau : `peutFaireAppel` (`appel.js:65-70`) reste la règle du serveur pour ouvrir, lister, marquer et fermer ; `requireOwnResourceOrAdmin("id")` pour l'emploi du temps. L'application n'écrit aucune règle de droits : elle lit `peut_appeler` et montre le bouton ou pas.
- **Ce que le client ne peut pas faire.** Un identifiant de séance d'un autre enseignant donne 403 ; une séance d'un autre jour donne 409 ; un statut hors `present|retard|absent` est refusé par le service. Ces refus sont **testés** (§ 8), pas seulement affichés.
- **Rôle.** Le verrou `regles.js:12` empêche encore l'accès d'un `admin` et d'un `personnel` : il est remplacé par une liste fermée (`etudiant`, `enseignant`), et un test dit que `admin` reste refusé.
- **Double authentification.** Les comptes du personnel y sont soumis (`mfa.js:34`) ; l'application la propose déjà. Un compte qui ne l'a pas configurée est arrêté par un message qui renvoie au site (question 12). Aucun code, aucun secret MFA n'est écrit sur le téléphone.
- **Isolation (canaux).** I-12 (une installation) est inchangé : l'adresse vient de MOB-07, les jetons sont liés à l'origine (`auth/stockage.js:9-21`), et la route nouvelle passe par les mêmes en-têtes. Aucun autre canal n'est ouvert ni fermé par ce lot ; D7 (changer d'installation) est sans objet faute d'envoi différé.
- **Données personnelles.** Les noms d'étudiants restent en mémoire d'écran (§ 6.2) ; le journal du serveur continue de tracer les écritures d'appel comme aujourd'hui (`contexteDe(req)`).
- **EP-3** (application en moins de 2 s) : mesurée à MOB-01 et MOB-03 ; ce lot note le poids de la réponse d'emploi du temps et de la liste d'appel dans les PR (RI-37).
- **EP-18** : table complète au § 7 ter.
- **EP-13** (aucun envoi vers un tiers) : le lot n'ajoute ni image, ni police, ni appel externe.

## 7 bis. Ce que disent les études

Registre : `docs/etude-marche/14-reprendre-et-depasser.md`.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| **R9** (l. 53) | l'appel sans réseau, puis synchronisé, chez Go4School | **écartée dans ce lot**, prévue ensuite | l'appel du pilote est en ligne (D4) ; l'appel hors ligne est MOB-08, et la comparaison de stockage du § 6 le prépare |
| **N2** (l. 109, 136) | « l'appel à la main hors ligne, envoyé au retour du réseau, avec l'heure réelle de la saisie ; le QR code reste en ligne » | appliquée **pour le QR** ; hors ligne remis à MOB-08 | l'application n'affiche jamais le QR (D4) ; l'appel y est à la main |
| **M11** (l. 80) | application mobile lente ou qui plante (EduPage, Fedena) : ouverture en moins de 2 s sur un téléphone de référence | appliquée | aucun composant lourd ajouté ; la semaine reste celle de l'étudiant ; la mesure d'ouverture est du ressort de MOB-01 et MOB-03 |
| **M12** (l. 81) | site lourd malgré la promesse « 2G » | appliquée | la liste d'appel ne transporte que les champs affichés ; son poids est écrit dans la PR |
| **R2** (l. 41) | le produit montré sur ordinateur **et** sur téléphone | appliquée | l'enseignant retrouve sur son téléphone la même séance que sur le site, et la recette compare les deux (critère 4 du § 1) |
| **EP-18, § 4 point 5** (cité par VIT-13) | dire honnêtement ce qui marche sans téléphone, sans écran et sans réseau | appliquée | § 7 ter |

**Public servi d'abord** : le supérieur de l'étape 3, comme le bloc D (D-01). Rien dans le lot ne nomme une classe d'âge, un pays, une monnaie, un fuseau ni un modèle de téléphone : l'heure vient du fuseau de l'école (`config/fuseau.js`), le téléphone de référence est celui de MOB-03, et la liste des appareils reste celle de la politique de l'école.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet pour l'application : l'appel est fait par l'enseignant, et la liste du web permet de cocher un étudiant sans téléphone ; un étudiant sans téléphone n'a rien à installer | la liste d'appel du web existe déjà et coche à la main (`presenceRoutes.js:84-86`) |
| **B. Connexion lente (Slow 3G) ou coupée** | la semaine et le jour se lisent dans le cache, avec « mis à jour à HH:MM » ; **l'écran d'appel exige le réseau** et le dit ; une marque refusée reprend son état d'avant avec sa raison ; rien ne s'écrit hors ligne, donc rien à renvoyer | test d'écran avec réseau coupé ; poids de la liste écrit dans la PR (EP-19, RI-37) |
| **C. Ce qu'a l'école : ordinateur et projecteur (C1), ou rien dans la salle (C2)** | C1 : le QR se projette depuis le web, l'enseignant coche sur son téléphone ; C2 : l'enseignant fait tout sur son téléphone, à la main ; sans téléphone non plus, l'appel se fait après coup sur le web, comme aujourd'hui | recette avec un projecteur et sans |

Aucun pays supposé : aucune devise, aucun fuseau, aucun férié, aucun format de téléphone ni aucun outil de l'État écrit en dur. L'heure vient du fuseau de l'école ; le lien de visio et la salle viennent de la séance.

## 8. Tests

**Serveur** (`backend/tests/integration/edtEnseignant.test.js`)

1. un enseignant lit ses séances, de la période demandée, dans la forme de l'étudiant (`du`, `au`, `seances`, `evenements`, `examens`) ;
2. les séances annulées sont présentes et marquées ; une séance d'un autre enseignant est absente ;
3. une séance dont il est **co-enseignant** est présente, avec `peut_appeler` vrai ;
4. `peut_appeler` est faux sur la séance d'un autre, et vrai sur la sienne ;
5. un étudiant reçoit 403 sur la route nouvelle ;
6. `GET /emplois-du-temps/moi` rend toujours 403 à un enseignant (non-régression de `monEdt.test.js:160-161`) ;
7. période invalide : 400, comme pour l'étudiant.

**Serveur, appel (déjà couvert, à compléter)** : ouvrir l'appel d'une séance d'un autre jour rend 409 ; marquer un étudiant qu'on ne fait pas rend 403 ; fermer deux fois rend 409.

**Application** (`mobile/__tests__`)

8. `regles.test.js` : `etudiant` et `enseignant` entrent ; `admin` et `personnel` sont refusés ; un mot de passe provisoire passe avant tout le reste ;
9. `appel.test.js` : statut suivant d'une ligne (absent → présent → retard → absent), compteur de présents et de retards, séance d'un autre jour non appelable, séance d'autrui non appelable.

**Parcours** : la recette du § 1, sur l'appareil de D8, avec un permanent et un vacataire, et la comparaison site/téléphone.

**Non-régression** : `npm test` côté application, `npm run test:integration` côté serveur, et les deux vérifications `verifier-neutre` et `verifier-ton`.

## 9. Étapes de livraison

1. **Conception** (ce document) : PR de plan sur `doc/mob-02-enseignant`, visa du chef. `suivi.md` passe à « en cours » par le coordinateur, pas par l'agent.
2. **PR A — serveur et accès.** `edtEnseignant.js`, la route, le test d'intégration ; puis `regles.js`, les onglets et les tests de l'application. Résultat : un enseignant entre et voit son emploi du temps ; l'appel n'est pas encore là.
3. **PR B — l'appel.** `appel/*`, `app/appel/[id].jsx`, les appels d'API, le bouton de la fiche, `liens.js`, les traductions, les mesures de poids, l'indicateur dans le bouton, le squelette de la liste, les captures à 320 px et en droite à gauche (skill `conception-mobile`, § 4.3).
4. **Recette** (D8) : un permanent et un vacataire fictifs, double authentification, appel ouvert, coché, fermé, vérifié sur le site ; captures dans `docs/recette/` et fiche de session.
5. **Fiche de session** dans `docs/sessions/`, avec les questions restées ouvertes du § 3.

## 10. Risques et retour arrière

| Risque | Réduction |
|---|---|
| Une règle de rôle trop large laisse entrer un compte qui n'a rien à faire là | liste fermée de deux rôles, test qui refuse `admin` et `personnel` |
| La route nouvelle entre en collision avec `/enseignant/:id` (`:id = "moi"` donne 403) | route déclarée **avant**, et un test qui l'appelle vraiment |
| L'emploi du temps de l'enseignant diverge du site (version publiée chez l'étudiant, directe chez l'enseignant) | la route nouvelle ne passe **pas** par la version publiée : un enseignant voit l'état réel, et la recette compare avec le site |
| Une règle de droits recopiée dans l'application se désynchronise du serveur | `peut_appeler` vient du serveur ; aucune règle écrite côté client |
| Un nom d'étudiant se retrouve dans le cache | l'écran d'appel n'appelle jamais `ecrireCache` ; contrôle dans la revue et test d'écran |
| Le lot grossit et dépasse la taille M | deux PR, A puis B ; le QR, les classes, les annonces et le hors ligne sont explicitement dehors |

**Retour arrière** : la PR A se retire seule (la règle de rôle redevient `etudiant` seul, et l'application retrouve son comportement d'avant) ; la PR B se retire sans toucher au serveur, sauf sa route de lecture, qui ne sert qu'à ces écrans.

## 11. Hors périmètre

- **Classes** (module × groupe, carte de classe, appel après coup depuis la classe) : bloc E (D3).
- **Rapport de séance** et demande de report depuis le téléphone : bloc E.
- **Annonces, devoirs, supports, notes, quiz, jeux, scan** : rôles et blocs suivants.
- **Le QR code sur le téléphone** : non (D4).
- **L'appel hors ligne natif** (MOB-08) et la base chiffrée : lot suivant, avec la comparaison du § 6 et la contrainte D6.
- **Les comptes parents** (MOB-05) et le rôle de la scolarité (MOB-10).
- **Le thème de l'école, le téléphone de référence et la mesure d'ouverture** (MOB-03), **l'essai noté** (MOB-01), **pdf.js local** (MOB-09, #384).
- **Le site** : aucun fichier de `frontend/` n'est modifié ; la projection de l'appel reste celle qui existe.
