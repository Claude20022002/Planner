# VSC-03a : recette de bout en bout (rapport du 11 décembre 2026)

Recette **sans code**, sur la base de `main` (`6a11b200`), branche `test/vsc-03a-recette`. Rien n'a été corrigé ici : les
deux défauts trouvés ont chacun une cause et un plan de correctif court (§ 5), à viser par le coordinateur avant toute
ligne de code. Données **fictives** seulement (base jetable, aucun nom réel).

## 1. Banc d'essai

| Élément | Valeur |
|---|---|
| Serveur | `node server.js` de `main`, MySQL 8.4 et MinIO jetables (conteneurs Docker à part), `JUSTIFICATIFS_ACTIFS=true` |
| Site | Vite en développement, proxy vers ce serveur ; `JUSTIFICATIFS_ACTIFS = true` dans `shared/fonctions.js`, **en local seulement, jamais commité** |
| Téléphone | émulateur Android 15 (Pixel, x86_64), Expo Go 58.0.6, Metro de la branche, SDK 58 |
| Relais | un petit relais journalise chaque requête du téléphone (méthode, type, longueur annoncée, début du corps, réponse), sur le chemin téléphone → serveur de la recette |
| Comptes | un étudiant, un second étudiant, un enseignant, un compte de scolarité (TOTP inscrit : la scolarité y est obligée, sinon `403 MFA_SETUP_REQUIRED`), tous en `password123` |
| Données | 13 absences de l'étudiant (2 à 13 jours), une de 30 jours (délai dépassé), une présence, une séance annulée, une sans appel fermé, une à venir |

Ports : 5391 (serveur), 5392 (site), 5393 (relais), 8391 (Metro), 3391 (MySQL), 9391 (MinIO). **Pas 3362**, ni aucun port d'une
autre session. Le téléphone vise bien **ce** serveur : chaque requête de ce rapport est dans le journal du relais.

## 2. Point 1 : téléphone

Écran de référence de `main`, rangée « Mes absences » du Compte.

| Étape | Résultat |
|---|---|
| Rangée « Mes absences » dans Compte | présente (« Ouvrir mes absences ») |
| Liste des absences | « À justifier » + date limite (« Vous pouvez déposer jusqu'au… »), « En attente de la scolarité », « Délai dépassé », « Justifiée » : icône **et** texte à chaque état |
| Cocher des absences, « Joindre un justificatif » | « 2 absences choisies », écran de dépôt à trois choix (Prendre une photo, Choisir une photo, Choisir un PDF) |
| Photo de 3,87 Mo choisie | réduite à **278 Ko** (1600 px), vignette affichée |
| **Photo envoyée** (code de `main`) | **ÉCHEC** : le serveur reçoit 14 octets « File not found » (voir § 2.1) |
| **PDF envoyé** (code de `main`) | **OK** : `POST /api/justificatifs?seances=3`, `application/pdf`, 55 448 octets, début `%PDF-1.4`, **201**, dépôt « en attente », absences concernées « En attente de la scolarité » |
| PDF dont le nom contient espaces et `%` (`certificat fictif 100%.pdf`) | **OK** : 55 448 octets, 201 (le sélecteur de PDF copie dans un cache sans `%`) |
| Retirer un dépôt en attente | bouton « Retirer le justificatif » visible ; `DELETE /api/justificatifs/:id` → 200, puis 404 `JUSTIFICATIF_INTROUVABLE` au second appel (essai par l'API ; le geste à l'écran n'a pas été refait) |
| Lien de notification vers `/absences` | non testable : Expo Go n'a pas de notification push |

### 2.1 Ce que reçoit `POST /api/justificatifs` (question du chef, message de 19 h 05)

Journal du relais pour la photo, envoi de « 2 absences » :

```text
POST /api/justificatifs?seances=1,2 | type=image/jpeg | longueur-annoncée=14 | corps-reçu=14 o | début-corps="File not found"
 hex=46696c65206e6f7420666f756e64 | x-client=mobile | agent=okhttp/4.12.0 => 400 REQUETE_INVALIDE
 "Le contenu du fichier ne correspond pas à son type"
```

L'écran affiche : « Le fichier a été refusé : son contenu ne correspond pas à son type. » C'est le message que Cursor décrit.
La requête **arrive** donc au serveur, avec un corps **faux** : la cause est côté téléphone, dans `deposer`.

**Cause trouvée** (confirmée par des traces temporaires, retirées) :

- Dans Expo Go, le dossier de cache de l'application contient des `%` littéraux
  (`…/cache/ExperienceData/%40anonymous%2Fiplanner-<uuid>/ImageManipulator/<uuid>.jpg`). L'adresse vue par JavaScript est
  encodée une seconde fois (`%2540anonymous%252F…`).
- `fetch(uri)` passe par l'intercepteur natif d'Expo (`OkHttpFileUrlInterceptor.kt`), qui **ne décode pas** l'adresse :
  `File.exists()` est faux, il répond **404** avec le corps `File not found`.
- `fetch` ne lève pas d'erreur sur un 404 ; `deposer` (`mobile/src/justificatifs/api.js:49`) fait
  `await (await fetch(uri)).blob()` **sans lire `response.ok` ni comparer la taille** à `fichier.octets`. Les 14 octets
  partent donc comme « image/jpeg ».
- Mesures : `fetch(uri)` → 404, 14 octets ; `new File(uri).exists` → vrai, 284 879 octets ; `fetch(decodeURI(uri))` → **200,
  284 879 octets**.
- Le PDF n'est pas touché : le sélecteur de documents copie dans `cache/DocumentPicker/`, hors du dossier à `%`.

**Limites, dites sans détour** :

- Je **n'ai pas reproduit** l'échec avec un PDF : avec un PDF, ma recette envoie un fichier correct. Le « PDF refusé » de
  Cursor s'explique si son fichier passait par un chemin à `%` (autre sélecteur, photo prise à la caméra, nom encodé) ; je
  ne peux pas l'affirmer.
- La cause (`%` dans le dossier de cache) est propre à **Expo Go**. Un build natif n'a pas ce dossier : je n'ai **pas pu le
  vérifier** (aucun build natif sur ce poste). Le chef doit essayer la photo sur un build natif avant de conclure que
  l'utilisateur final est touché. Le défaut reste réel : `deposer` envoie n'importe quoi si la lecture échoue.
- Même écriture, même risque, dans `mobile/src/api/donnees.js:136` (photo de stage, STA-03), à corriger avec.
- « Aucun POST reçu » (Cursor) : son téléphone passait par un relais vers un autre serveur. Chez moi, après une première
  ouverture d'Expo Go, **l'adresse de l'application enregistrée (SecureStore, `iplanner.origine`) restait l'ancienne**
  (`http://10.0.2.2:5000`, serveur d'une autre session) : une requête avec une photo fictive et un jeton étranger y est
  partie, sans suite. À retenir : **vérifier l'adresse enregistrée avant toute recette** (`pm clear` d'Expo Go l'a remise à
  zéro).

### 2.2 Défaut d'usage : après une erreur, « Envoyer » reste grisé (même cause sur téléphone et sur site)

`mobile/src/app/absences/deposer.jsx:73` garde l'erreur et `:128` désactive le bouton tant qu'une erreur existe
(`disabled={!fichier || Boolean(erreur) || occupe}`). Après un refus ou une coupure, il faut **retirer ou rechoisir le
fichier** pour relancer. Le plan promet « un seul geste pour relancer » (lot 2, § 7 ter, contexte B) et la conservation du
choix (RI-32). Même motif dans `frontend/src/components/justificatifs/ZoneDepot.jsx:77` : observé au guichet, après un faux PDF,
le bouton « Déposer et traiter » est **inactif** (constaté : `isEnabled() = false`).

## 3. Point 2 : site

| Étape | Résultat |
|---|---|
| Menus selon le droit | scolarité : « Justificatifs » dans l'application « Emploi du temps » ; étudiant : « Mes absences » (recherche « absence » le trouve) ; enseignant : aucune entrée. L'étudiant et l'enseignant qui ouvrent `/gestion/justificatifs` sont renvoyés à leur tableau de bord ; l'enseignant qui ouvre `/mes-absences` aussi |
| Connexion de la scolarité | mot de passe, puis code TOTP (obligatoire) |
| File « À traiter » | 3 dépôts, du plus ancien au plus récent, avec nom, date, nombre d'absences, poids (5 Mo, 278 Ko, 54 Ko) |
| Ouvrir un fichier image | affiché dans la page (1600 px de large) ; requête authentifiée `GET /api/justificatifs/:id/fichier` |
| Ouvrir un PDF | bouton « Télécharger le PDF » : fichier `justificatif-3.pdf`, 55 448 octets, début `%PDF-1.4`, identique à l'envoi |
| Décision : refus sans motif | « Écrivez le motif du refus. » (rien envoyé) |
| Décision : motif de 380 caractères | « Le motif est trop long (300 caractères au plus). » ; le compteur affiche `380 / 300` |
| Accepter une absence, refuser l'autre avec motif | `POST /decision` **200** ; onglet « Traités » : « 8 décembre : Acceptée », « 9 décembre : Refusée · Motif : … » |
| Refuser tout (PDF) / accepter tout (5 Mo) | 200 dans les deux cas ; motif lisible de l'étudiant ensuite (« Motif de la scolarité : Le document est illisible. ») |
| Deux onglets de la scolarité sur le même dépôt | le second reçoit « Ce justificatif est déjà traité. » (409) |
| Guichet : recherche | deux lettres au moins ; recherche par numéro (`ETU-CPI-1A-001`) ; plusieurs homonymes distingués par le numéro |
| Guichet : absences de l'étudiant | toutes listées avec leur état, **y compris l'absence de 30 jours** (« Délai dépassé » à l'étudiant) |
| Guichet : faux PDF (exécutable renommé) | `POST /guichet` **400** : « Le fichier a été refusé : son contenu ne correspond pas à son type. » (puis bouton grisé : § 2.2) |
| Guichet : vrai PDF, absences du 9 déc. et du 11 nov. (hors délai) | **201**, la fenêtre de décision s'ouvre aussitôt, « Enregistrer la décision » → 200 ; les deux absences passent « Justifiée » : le délai de 15 jours **ne s'applique pas** à la scolarité (conforme au plan) |
| Pastille « Justifiée » sur la feuille d'appel (écran) | présente, avec icône et texte, sur la seule ligne de l'étudiant justifié (1 pastille sur 30 absents) ; les trois boutons Présent/En retard/Absent sont inchangés |
| « Justifiée » **à l'impression** | voir § 3.1 : **écart** |
| Page « Mes absences » de l'étudiant (site) | `/absences` renvoie à `/mes-absences` ; états, dates limites, motif du refus ; aucun débordement horizontal à 390 px |
| Dépôt depuis le site (JPEG de 3,87 Mo) | réduit par le navigateur, `POST` **201**, deux absences « En attente de la scolarité » |

### 3.1 Écart : la liste imprimée ne porte pas « justifiée »

Le plan (lot 3, objet (d), critère C et décision 9 du chef) veut « justifiée » sur la feuille d'appel « à l'écran **et à
l'impression** ». Ce que j'ai mesuré :

- la pastille s'affiche à l'écran et reste visible sous `@media print` de **la page** ;
- mais le bouton « Imprimer la liste d'appel » ouvre une **feuille vierge** générée par `feuilleAppelHtml`
  (`frontend/src/components/appel/feuilleAppel.js`) : une ligne par inscrit, trois cases **à cocher à la main** et une colonne
  de motif vide. Elle ne lit ni le statut ni `justifiee`. Dans la feuille imprimée de ma recette, la ligne de l'étudiant
  justifié ne contient **aucune mention « justifiée »** (`contient Justifi : false`).

Ce n'est pas un bogue de code : la feuille imprimée est une feuille de papier à remplir pendant le cours, avant l'appel.
La décision 9 est donc **ambiguë** : « imprimer la page de l'appel » (couvert) ou « imprimer la feuille d'appel »
(non couvert). **Question pour le coordinateur** (§ 6, Q-1) ; je ne corrige rien.

## 4. Point 3 : refus

Appels directs au serveur avec le jeton mobile (`X-Client: mobile`), compte étudiant sauf mention.

| Cas | Attendu | Reçu |
|---|---|---|
| Sans jeton | 401 | 401 `TOKEN_MISSING` |
| `text/plain` | 400 | **400** `REQUETE_INVALIDE` |
| Exécutable (`MZ…`) déclaré PDF | 400 | **400** `REQUETE_INVALIDE` |
| GIF déclaré `image/jpeg` | 400 | **400** `REQUETE_INVALIDE` |
| Fichier vide | 400 | **400** `REQUETE_INVALIDE` |
| PDF contenant `/JavaScript` | 400 | **400** `PDF_ACTIF` |
| 5 Mo + 1 octet | 413 | **413** `TROP_VOLUMINEUX` |
| 5 Mo exactement | accepté | **201** |
| Séance de 30 jours | refus de délai | **400** `DELAI_DEPASSE` |
| Séance où l'étudiant était présent / séance annulée | refus | **400** `ABSENCE_NON_JUSTIFIABLE` (les deux) |
| Appel non fermé / séance à venir | refus | **400** `ABSENCE_NON_JUSTIFIABLE` (les deux) |
| 31 absences | refus | **400** `SEANCES_TROP_NOMBREUSES` |
| Absence déjà justifiée, ou déjà en attente | refus | **409** `ABSENCE_DEJA_JUSTIFIEE` |
| 6e dépôt en attente | refus | **409** `TROP_DE_DEPOTS` (5 en attente atteints) |
| Étudiant **et** enseignant : `GET /file`, `GET /guichet/etudiants`, `GET /guichet/absences`, `POST /guichet`, `POST /:id/decision` | refus | **403** `DROIT_REQUIS` (les cinq, pour chacun des deux) |
| Enseignant : `GET /absences` | refus | **403** `DROIT_REQUIS` |
| Scolarité sans TOTP inscrit | refus | **403** `MFA_SETUP_REQUIRED` |

**Remarques** :

- Les quatre types refusés (texte, exécutable, GIF, vide) répondent tous `REQUETE_INVALIDE` : le message à l'écran est le
  même pour un PDF actif que pour un faux type, sauf `PDF_ACTIF`. Cohérent avec le plan.
- **La limite de 10 dépôts par heure et par compte compte aussi les tentatives refusées** : en enchaînant les essais de
  refus, mon étudiant a reçu 429 `Trop de requêtes` avant d'avoir testé le plafond de 5 dépôts en attente. À savoir pour
  tout banc d'essai (remise à zéro par redémarrage du serveur). Pour un vrai étudiant, 10 essais ratés d'affilée bloquent une
  heure : acceptable, à connaître.
- Le chemin 429 n'est pas traduit par un code (`Trop de requêtes`, sans `code`) : sur le téléphone, `cleErreur` le range
  sous « Trop de dépôts pour le moment » d'après le statut. Non vérifié à l'écran.

## 5. Défauts et plans de correctif (à viser par le coordinateur)

Aucun code écrit. Branche proposée : `fix/vsc-03a-lecture-fichier`.

### D-1 (important) : `deposer` envoie le corps d'une lecture ratée

- **Cause** : § 2.1 (`mobile/src/justificatifs/api.js:49`, même schéma en `mobile/src/api/donnees.js:136`).
- **Ce qui change** : dans `deposer`, lire la réponse de `fetch(uri)` ; si `!response.ok` ou si la taille lue diffère de
  `fichier.octets` (ou est nulle), **lever une erreur `lecture` avant tout `POST`**, traduite par un message clair
  (« Impossible de lire ce fichier : choisissez-le de nouveau »). Pour que la photo parte réellement : essayer d'abord
  `fetch(uri)`, puis `fetch(decodeURI(uri))` si le premier échoue (mesuré : 200 et 284 879 octets), sans lire l'adresse
  par `File` (refusé hors du dossier d'Expo Go pour les PDF : mesuré, aucun POST ne part). Même contrôle pour
  `envoyerPhotoStage`.
- **Tests de régression** (`mobile/__tests__/justificatifsApi.test.js`) : `fetch` répond 404 « File not found » → aucun
  `POST`, erreur `lecture` ; taille lue ≠ taille annoncée → aucun `POST` ; première lecture en 404 puis seconde en 200 →
  un seul `POST` avec le bon corps.
- **Vérification** : rejouer la recette de photo sur Expo Go (journal du relais), puis **sur un build natif** (à la charge du
  chef, que je ne peux pas faire ici).

### D-2 (moyen) : « Envoyer » grisé après une erreur

- **Ce qui change** : le bouton ne dépend plus de `erreur` (`deposer.jsx:128`, `ZoneDepot.jsx:77`) ; relancer efface
  l'erreur (le site le fait déjà dans `lancer`). La sélection et le fichier restent gardés (déjà le cas).
- **Tests** : après une erreur réseau, le bouton est actif et un second appui rappelle l'envoi avec le même fichier (site :
  `ZoneDepot` ; téléphone : test de logique de l'écran).
- **Question** (Q-2) : une erreur « définitive » (type refusé, PDF actif) doit-elle aussi garder le bouton actif ? Proposition :
  oui, le même fichier renverra la même erreur, ce qui est sans danger, et un seul comportement est plus simple.

## 6. Questions pour le coordinateur

| N° | Question | Proposition |
|---|---|---|
| Q-1 | « Justifiée à l'impression » : la décision 9 vise-t-elle la **page** de l'appel imprimée (déjà vrai) ou la **feuille d'appel** vierge (non) ? | Garder la feuille vierge (elle sert avant l'appel) ; préciser la décision 9 : « la page imprimée porte la pastille » |
| Q-2 | Bouton « Envoyer » actif après toute erreur ? | Oui (§ 5, D-2) |
| Q-3 | D-1 sur `envoyerPhotoStage` (STA-03) dans le même correctif ? | Oui, même ligne, même test |
| Q-4 | Le chef essaie une photo sur un build natif avant la fusion de D-1 | Oui |

## 7. Ce qui n'a pas été fait

- Pas de build natif (Expo Go seulement) ; pas d'essai sur un vrai téléphone ni sous réseau lent/coupé à l'écran (le cas
  « RESEAU » est lu dans le code, non rejoué).
- Pas d'axe-core ni de vérification `dir="rtl"` en arabe sur les trois pages (l'arabe n'est pas proposé au sélecteur de
  langue de `main`).
- Pas de test de la conservation de 30 jours ni de l'effacement des fichiers.
- Captures : gardées **hors du dépôt** (le périmètre de la mission n'autorise que deux fichiers), dans
  `..\travaux-planner\hors-depot\vsc-03a-recette\` : écran de dépôt, erreur de la photo, succès du PDF, file, aperçu, décision,
  guichet, feuille d'appel, page « Mes absences ».

## 8. Verdict

| Point | Verdict |
|---|---|
| 1. Téléphone | **PDF : OK. Photo : échoue sur Expo Go** (D-1) ; relance après erreur à corriger (D-2) |
| 2. Site | **OK** de bout en bout (file, ouverture, accepter, refuser avec motif, 409, guichet, pastille à l'écran, page de l'étudiant) ; **écart** sur l'impression (Q-1) |
| 3. Refus | **OK** (tous les cas du tableau du § 4) ; 429 compte les refus (remarque) |
