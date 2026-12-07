# Contrat de données de l'application mobile

Étude MOB-ODOO, 7 décembre 2026. Branche `etude/mob-odoo-hestim`. Plan : [mob-odoo-hestim.md](conception/application/mob-odoo-hestim.md).

**Ce document décrit ce que l'application mobile reçoit** (réponses JSON de l'API qu'elle appelle). Pour la démo, ces réponses sont fabriquées à partir des données d'Odoo par une couche d'adaptation ; ce n'est pas Odoo qui doit parler ce format.

Légende : **C** = constaté dans le code (fichier:ligne) ; **À confirmer** = le code ne tranche pas. Rien n'est déduit sans preuve. Les schémas (sous-ensemble de JSON Schema 2020-12) sont dans [schemas/](schemas/), les exemples dans [samples/](samples/) ; validation : `node scripts/validate-json.mjs --exemples`.

## 1. Règles communes

| Sujet | Constat | Preuve |
|---|---|---|
| Base d'appel | `ORIGINE/api` (Planner) et `ORIGINE/biblio/api` (bibliothèque), `ORIGINE` = `EXPO_PUBLIC_API_URL`, HTTPS obligatoire hors développement | `mobile/src/config.js:124-131` |
| Format | JSON ; `Accept: application/json`, en-tête `X-Client: mobile` | `mobile/src/api/client.js:57-62` |
| Authentification | `Authorization: Bearer <access_token>` ; renouvellement unique sur `TOKEN_EXPIRED/TOKEN_MISSING/TOKEN_INVALID` (401) | `client.js:20, 85-115` |
| Erreurs | Statut ≠ 2xx → `ErreurApi(statut, message ‖ error, code)` ; JSON illisible → `null` ; réseau coupé ou 15 s dépassées → erreur `RESEAU` | `client.js:70-82, 113` |
| Dates (jour) | `AAAA-MM-JJ`, **sans fuseau** ; le jour est celui de l'école | `shared/session.js:21-30` ; `monEmploiDuTemps.js:21-25` |
| Heures | `HH:MM` ou `HH:MM:SS`, **sans fuseau** ; lues comme heure locale du téléphone | `shared/session.js:15-30` |
| Instants | `date_envoi`, `date`, `lu_le` : ISO 8601 (le serveur sérialise des `Date` JavaScript, donc `...Z`) ; affichés par `dateCourte` | `alertes.jsx:59,90` ; fuseau de l'école **À confirmer** |
| Encodage | UTF-8 (JSON) | `client.js:70` |
| Fuseau de l'école | **Absent du contrat** ; Planner ne le prend pas au navigateur (règle EP) mais l'application lit les heures comme locales au téléphone | `docs/plan/README.md` § 5 ; **À confirmer** : fuseau (Africa/Casablanca ?) et heure d'été/Ramadan |
| Pagination | Aucune sur l'emploi du temps (période de 62 jours au plus, 14 jours demandés par l'app) ; annonces : `?limite=30` | `monEmploiDuTemps.js:22` ; `config.js:134` ; `donnees.js:53` |
| Tri | Séances triées par date puis heure côté serveur, puis par `start` côté app ; alertes : date décroissante | `monEmploiDuTemps.js:131`, `donnees.js:36` ; `notificationController.js:53` |
| Identifiants | Entiers (`id_user`, `id_affectation`, `id_salle`, `id`…) ; l'app ne lit que `id_affectation` (clé de liste), `id_user`, `id_notification` | `shared/session.js:56`, `alertes.jsx:80` |
| Rafraîchissement | Toutes les 60 s | `config.js:135` |

## 2. Entités du périmètre de la démo

### 2.1 Connexion et profil étudiant · `connexion`, `utilisateur`

`POST /auth/login` (corps `{email: identifiant, password}`, `AuthContext.jsx:95`), `GET /auth/me` (`:72`), `POST /auth/refresh` (`client.js:89`).

| Champ | Type | Oblig. | Usage et preuve |
|---|---|---|---|
| `access_token`, `refresh_token` | texte | oui | `AuthContext.jsx:84-85` |
| `user.id_user` | entier | oui | demande des alertes, `alertes.jsx:29` |
| `user.nom`, `user.prenom` | texte | oui | `compte.jsx:50` |
| `user.identifiant` | texte | oui | affiché, sinon `email`, `compte.jsx:51` |
| `user.email` | texte ou null | non | idem |
| `user.role` | `etudiant` | oui | tout autre rôle est refusé, `auth/regles.js:12` |
| `user.must_change_password` | booléen | oui | `regles.js:13` |
| `user.niveau` | texte | non | affiché sous le nom, `compte.jsx:52` ; origine **À confirmer** |

Hors périmètre : double authentification (`AuthContext.jsx:111`), mot de passe oublié (`app/mot-de-passe-oublie.jsx:29`) : **À confirmer** avec l'école si Odoo gère l'authentification.

### 2.2 Séance · `seance` (dans `emploi-du-temps`)

`GET /emplois-du-temps/moi?du=AAAA-MM-JJ&au=AAAA-MM-JJ` rend `{du, au, groupes[], seances[], evenements[], examens[]}` (`monEmploiDuTemps.js:135-160`). Période invalide → 400 (`:96-102`).

| Champ | Type | Oblig. | Usage et preuve |
|---|---|---|---|
| `id_affectation` | entier | oui | identifiant de la séance (`session.js:56`) |
| `date_seance` | date | oui | jour (`session.js:25-30`) |
| `date_seance_initiale` | date ou null | non | séance reportée, affichée barrée (`session.js:44-49`) |
| `statut` | `planifie` `confirme` `annule` `reporte` `realise` `a_reprogrammer` | oui | `Affectation.js:19` ; l'app traite `reporte`, `a_reprogrammer`, `annule` comme « changée » (`session.js:90`), exclut `annule` et `a_reprogrammer` de la « séance en vedette » (`:98`) ; défaut `planifie` si absent (`:72`) |
| `cours.code_cours`, `cours.nom_cours` | texte | oui | titre et code (`session.js:63-64`) |
| `cours.type_cours` | texte ou null | non | texte libre côté serveur ; remplacé par `enseignement.composante.type` (`donnees.js:21`) |
| `cours.id_filiere` | entier ou null | non | clé de couleur (`session.js:74`) |
| `groupe.nom_groupe` | texte | oui | affiché (`session.js:66`) |
| `enseignant.{id_user,nom,prenom}` | objet ou null | non | nom complet (`session.js:35,67`) ; ni e-mail ni téléphone (`monEmploiDuTemps.js:123`) |
| `salle.{id_salle,nom_salle,etage,type_salle,batiment,campus}` | objet ou null | non | `null` = séance « à distance » (`session.js:77`) ; le bâtiment n'est jamais déduit du nom de la salle (`session.js:32-33`) |
| `creneau.heure_debut`, `heure_fin` | heure | oui | début, fin, durée (`session.js:41-62`) ; sans créneau la séance n'a ni heure ni tri |
| `creneauInitial` | objet ou null | non | heures d'origine d'un report (`session.js:54`) |
| `enseignement.composante.{type,modalite,mention}` | `CM/TD/TP/Projet` ; `presentiel/distanciel/hybride` ; texte | non | type et distanciel (`donnees.js:19-23`, `session.js:77`) |
| `lien_visio` | texte (https) ou null | non | séance à distance (`session.js:78`) |

### 2.3 Groupe, salle, enseignant, cours

Pas de point d'entrée propre : ils n'existent que **dans** les séances (`groupes[]` à la racine : `{id_groupe, nom_groupe}`, `monEmploiDuTemps.js:138`). Cours : `code_cours`, `nom_cours` seulement. Les champs plus riches du serveur (capacité, effectif, ECTS, volume horaire…) ne sont **jamais lus par l'application mobile** (champs inutilisés : voir § 4).

### 2.4 Événement · `evenement`

`{id, titre, type, date_debut, date_fin, heure_debut, heure_fin, date_confirmee}` (`monEmploiDuTemps.js:60-69`). `type` ∈ `vacances examen ferie ramadan stage autre` (`:34`). `date_confirmee` : sens exact **À confirmer** (non lu dans les écrans relus).

### 2.5 Examen · `examen`

`{id, titre, date, heure_debut, heure_fin, cours: {code, nom} ou null, salles: [texte]}` (`monEmploiDuTemps.js:84-92`) ; seulement les examens publiés.

### 2.6 Alerte · `alertes`

`GET /notifications/user/:id` ou `/non-lues` : tableau (`notificationController.js:52-66`, `donnees.js:46-49`). Champs lus : `id_notification`, `titre`, `message`, `lue`, `lien` (chemin interne seulement), date (`createdAt` ou `date_creation`, `alertes.jsx:90` ; le serveur renvoie `date_envoi`, `Notification.js`). **Incohérence** : l'app lit `createdAt`/`date_creation` ; si seule `date_envoi` est envoyée, la date de l'alerte n'est pas affichée — **À confirmer** sur un appareil (le contrat envoie `date_envoi` et `createdAt`).

### 2.7 Annonce · `annonces`

`GET /annonces?limite=30` : `{non_lues, annonces[{id, titre, corps, cible, auteur{prenom,nom,role}, date, lu_le, piece_jointe}]}` (`annonces.js:262-276`). Accusé de lecture : `POST /annonces/:id/lue` (`donnees.js:61`). La forme de `piece_jointe` : **À confirmer**.

## 3. Ce que l'application ne reçoit pas aujourd'hui

| Demandé dans la mission | État | Preuve |
|---|---|---|
| Absences, notes, bulletins | **Non pris en charge** : aucun écran ni appel (module VSC non construit) | `mobile/README.md` § Écrans ; `donnees.js` (aucun appel) |
| Profil détaillé (photo, promotion) | Seulement le § 2.1 | `compte.jsx:50-52` |
| Cours/supports, devoirs, quiz, jeux, bibliothèque, stage | Existent mais viennent de fonctions propres à Planner (espace de cours, quiz), hors démo | `donnees.js:66-208` |
| Mode mock / hors ligne par fichier | **N'existe pas** ; seul un cache de lecture existe | `grep mock` dans `mobile/src` : rien ; `mobile/src/cache.js` |

## 4. Incohérences, champs inutilisés, hypothèses implicites

1. **Fuseau** : aucune heure ne porte de fuseau ; le téléphone les lit comme locales (`session.js:25-30`). Deux heures identiques à Paris et à Casablanca s'afficheront pareil : acceptable seulement si le téléphone est dans le fuseau de l'école. **À confirmer.**
2. **Date des alertes** : `createdAt` / `date_creation` lus, `date_envoi` servi (§ 2.6).
3. **Version publiée** : le serveur ne montre à l'étudiant que l'emploi du temps « publié » du mois (`monEmploiDuTemps.js:15-17`) ; ce n'est pas une contrainte du contrat, mais une règle que l'adaptateur doit reproduire (n'envoyer que ce que l'école veut montrer).
4. **Créneau obligatoire** : sans `creneau`, la séance perd ses heures. Une séance Odoo (début et fin datés) doit être découpée en date + heures locales.
5. **Séance sans salle = à distance** (`session.js:77`) : une salle vide côté Odoo fera afficher « à distance ».
6. **Tri** : l'app retrie (`byStart`), l'ordre du serveur n'est donc pas indispensable ; les séances sans `creneau` partent en tête (`session.js:84`).
7. **Champs lus mais non documentés comme requis** : `type_salle`, `etage`, `campus` (affichés ou non selon l'écran) : **À confirmer** écran par écran avant de les juger facultatifs.
8. **Valeurs par défaut** quand l'école n'a pas la donnée : `statut` = `planifie`, `type_cours` = vide, `enseignant`/`salle` = `null`.
9. **Énumérations fermées côté Planner** (types de salle, `referentiel.js:6-15`) : l'application n'impose rien, un libellé libre d'Odoo passe.
