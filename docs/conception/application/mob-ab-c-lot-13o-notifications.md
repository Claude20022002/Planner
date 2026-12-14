# MOB-ab-c · Lot 13o : Alertes en un seul fil (annonces et alertes mêlées, lues au toucher) — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | décisions du chef du 14 déc. (outil de questions du coordinateur) : l'écran Alertes affiche les notifications comme le fil d'un grand réseau social, sans rien copier de sa marque ; consigne du coordinateur du même jour |
| Taille | **M** ; client seul : ni migration, ni serveur, ni nouvelle dépendance, ni donnée de mineur |
| Rédigé | le 2026-12-14, session Claude, sur `22292023` (13n commité) |
| **Validé** | par le coordinateur le 2026-12-14 ; les sept propositions du § 5 retenues, avec ses précisions aux questions 1 et 3 |

## 1. Objet et critère de « terminé »

`app/alertes.jsx` devient **un seul fil**.

**Le fil**
- Les annonces et les alertes de planning sont mêlées et triées par date, la plus récente d'abord.
- Elles se regroupent en « Nouvelles » (les non lues), puis « Aujourd'hui », « Hier », « Cette semaine » et « Plus tôt ».
- Une information n'a qu'une place : l'alerte qui pointe vers une annonce n'est pas répétée.
- « Toutes les annonces » reste accessible.

**Chaque ligne**
- À gauche, un rond avec le logo du module concerné.
- En bas à droite du rond, une petite pastille qui dit le type : salle changée, séance annulée, nouvelle annonce…
- Aucune photo de personne.

**Une ligne non lue**
- Un fond légèrement teinté de l'accent et un point à droite. TalkBack dit « Non lue ».
- Elle passe à lue quand on la **touche**, et non plus à l'ouverture de l'écran.
- « Tout marquer comme lu » reste en action secondaire.
- La cloche compte toujours les non lues.

**Terminé quand :**
- les dates relatives courtes s'affichent en français et en anglais ;
- le contraste du fond teinté est vérifié en clair et en sombre ;
- l'écran tient à 200 % et hors réseau ;
- tests du mobile (`-w 2`) et lint verts, `echelle.test.js` compris ; `node scripts/verifier-neutre.mjs` propre.

## 2. Ce qui existe (lu le 14 déc.)

### Serveur (rien n'y change)

**Notification** (`models/Notification.js`)
- Champs : `id_notification`, `titre`, `message`, `type_notification`, `lue`, `lien`, `date_envoi`, `id_user`.
- `type_notification` ne prend que quatre valeurs : `info`, `warning`, `error` ou `success`. **Il n'y a pas de type métier** : le module et la pastille se déduisent du `lien`, puis du `titre` (§ 3.2).

**Routes**
- `GET /notifications/user/:id_user` : l'historique, 200 au plus, avec toutes les non lues.
- `PATCH /notifications/:id/lire` : `marquerNotificationCommeLue`, contrôlé par `findOwnedNotification`. Une notification d'un autre compte donne `404`, sauf pour un administrateur.
- `PATCH /notifications/user/:id_user/tout-lire` : marque tout comme lu.

**Annonces**
- `GET /annonces?limite=` rend `{ non_lues, annonces: [{ id, titre, corps, cible, auteur, date, lu_le, piece_jointe }] }`.
- `POST /annonces/:id/lue` marque l'annonce lue, **et aussi l'alerte qui pointe vers elle** (`Notification.update … lien: lienAnnonce(id)`, ligne 289). L'écran `annonce/[id].jsx` l'appelle déjà à l'ouverture.

### Mobile

**`app/alertes.jsx`** (131 lignes)
- En tête, jusqu'à 5 annonces (`LigneAnnonce`) et « Toutes les annonces » ; dessous, les alertes (`alertesAMontrer` écarte celles qui mènent à une annonce).
- **Tout est marqué lu à l'ouverture** (`resteNonLue`, puis `marquerAlertesLues`).

**Autour de l'écran**
- `alertes/liens.js` : `ecranDeLien` et `alerteOuvrable`.
- `alertes/liste.js` : `libelleAlerte` (« Non lue. … »), `libelleCloche` et `nombreAlertesNonLues`. La cloche de l'accueil compte les notifications non lues.

**Logos et teintes**
- `navigation/logosModules.js` : logos par rubrique, détaillés au-dessus de 32 px.
- `theme.js` : `fondTeinte(theme, couleur)` cherche la teinte la plus forte, jusqu'à 13 %, où l'accent garde 4,5:1 ; `contraste` et `melanger` existent.

## 3. Ce qui change

### 3.1 Le fil : `alertes/fil.js` (neuf, pur)

`elementsDuFil(alertes, annonces)` rend des éléments `{ cle, genre: 'alerte' | 'annonce', id, titre, texte, date, lue, lien, type, apparence }`.
- **Alerte** : `date_envoi`, sinon `createdAt` ; elle est lue si `lue`.
- **Annonce** : `date` ; elle est lue si `lu_le` ; son `texte` est le début du `corps`, comme `LigneAnnonce`.
- Le dédoublonnage reste celui d'aujourd'hui (`alertesAMontrer`).

`sectionsDuFil(elements, maintenant)` rend les sections non vides, dans l'ordre :
- **Nouvelles** : toutes les non lues, quelle que soit leur date ;
- **Aujourd'hui** et **Hier** : par jour civil local ;
- **Cette semaine** : les 7 derniers jours, hors aujourd'hui et hier (question 2) ;
- **Plus tôt** : le reste.

Dans chaque section, l'ordre va du plus récent au plus ancien.

### 3.2 Logo et pastille : `alertes/apparence.js` (neuf, pur)

`apparenceDe(element)` rend `{ module, pastille }`. **Le module vient du `lien`** ; le `titre` ne sert qu'en repli, quand le lien ne dit rien (téléphone), et pour choisir la pastille dans le module (coordinateur, question 1). La règle s'arrête à la première ligne qui correspond. Ce sont **les titres et liens réels du serveur**, relevés le 14 déc. :

| Source (fichier du serveur) | Lien | Titre | Module (logo) | Pastille (Lucide) |
|---|---|---|---|---|
| annonce du fil, ou `annonces.js` | `/annonces/<id>` | `Annonce : …` | `annonces` | `nouvelle` (`megaphone`) |
| `annonces.js` (rappel, `warning`) | `/annonces/<id>` | `Rappel : …` | `annonces` | `rappel` (`bell-ring`) |
| `imprevus.js`, `affectationController.js`, `desactivation.js` | `/emploi-du-temps…` | `Séance annulée`, `Séance supprimée` | `planning` | `annulee` (`calendar-x`) |
| `imprevus.js` | `/emploi-du-temps…` | `Changement de salle` | `planning` | `salle` (`door-open`) |
| `reportDecision.js`, `reportPlusTard.js`, `avisHoraire.js` | `/emploi-du-temps…?date=` | `Séance reportée`, `Séances à reprogrammer` | `planning` | `report` (`calendar-clock`) |
| `imprevus.js` | `/emploi-du-temps…` | `Séance confiée à un remplaçant` | `planning` | `remplacant` (`repeat`) |
| `affectationController.js` | `/emploi-du-temps…` | `Séance modifiée` | `planning` | `modifiee` (`pencil`) |
| `examens.js` (passe par `notifierChangementSeance`) | `/emploi-du-temps…` | `Examen planifié` | `planning` (le lien l'emporte) | `examen` (`clipboard-check`) |
| `convocations.js` | `/mes-examens` | convocation | `evaluations` | `examen` (`clipboard-check`) |
| `envoiEdt.js` | `/emploi-du-temps/mensuel?…` | `Emploi du temps de <mois>` (`… modifié`) | `planning` | `calendrier` (`calendar-days`) |
| `avisHoraire.js` | `/emploi-du-temps/etudiant` | `Horaires de la période`, `Retour aux horaires normaux` | `planning` | `horaires` (`clock`) |
| `sondages.js` | `/mes-cours/<cours>/<groupe>` | `Nouveau sondage` | `cours` | `sondage` (`list-checks`) |
| `quiz/parties.js`, `studio/direct.js` | `/jeux?partie=`, `/quiz/code/…` | `Quiz en cours`, `Quiz en direct` | `activites` | `quiz` (`zap`) |
| `quiz/parties.js` | `/jeux?resultats=` | `Résultats du quiz` | `activites` | `resultats` (`trophy`) |
| `quiz/devoirs.js`, `devoirs/notificationsFichier.js` | `/jeux`, `/jeux/devoirs-fichier/<id>` | `Nouveau devoir`, `Devoir corrigé` | `activites` | `devoir` (`pen-line`), `corrige` (`check`) |
| `absences/decision.js` | `/absences` | `Justificatif accepté`, `Justificatif examiné` | `presences` | `accepte` (`check`), `examine` (`info`) |
| `documents/demandes.js` | `/demandes/<id>` | `Demande …` | `documents` | selon `type_notification` : `error` → `refus` (`x`), `warning` → `bloque` (`circle-pause`), sinon `document` (`file-text`) |
| `changementTelephone.js` | — | `Nouveau téléphone accepté`, `Changement de téléphone refusé` | `presences` | `telephone` (`smartphone`) |
| **tout le reste** | | | aucun : une cloche Lucide dans le rond | selon `type_notification` : `warning` (`triangle-alert`), `error` (`x`), `success` (`check`), `info` (`info`) |

**Comment la table est lue**
- Les titres sont comparés au début, sans tenir compte de la casse.
- Le texte du titre ne sert qu'à choisir la pastille : rien n'est affiché qui ne vienne déjà du serveur.
- Les notifications réservées aux enseignants et aux gestionnaires (`/gestion/…`, `/appel/…`, `/mes-services`) tombent dans « le reste ».

**Les logos**
- `navigation/logosModules.js` gagne `logoModule(module)`. Il rend la ressource `shared/icones/modules/<module>.svg`, ou `null`.
- Il ajoute les deux logos qui ne servaient pas encore : `annonces` et `activites`.
- Le rond fait 48 px : on prend le dessin détaillé, car on est au-dessus de 32 px.

### 3.3 La ligne : `alertes/LigneFil.jsx` (neuf)

**Le rond** (48 px)
- Le logo `LocalSvg`, découpé en cercle, sinon l'icône de repli sur `fondTeinte`.
- Le rond et la pastille sont cachés à TalkBack : la ligne les dit déjà.

**La pastille** (20 px, en bas à droite du rond)
- Fond `accent`, bordure de la couleur du fond de la ligne, icône `surAccent`.

**Le texte**
- Le titre en `font-demi` quand la ligne n'est pas lue, sinon en `font-texte`.
- Le texte sur trois lignes au plus. **À 200 %, rien n'est coupé** (question 5).
- La date relative en dessous.

**Non lue**
- Le fond vient de `fondNonLue(theme)`, une fonction neuve de `theme.js`. C'est la teinte de l'accent la plus forte, de 8 % au plus, où `lettre`, `lettreAttenuee` et `accent` gardent tous 4,5:1. Sinon, c'est `cellule`.
- Un point de 10 px à droite, en accent.

**Ce que lit TalkBack**
- `« Non lue. <titre>. <texte>. <date relative> »` : on garde `libelleAlerte`, avec la date en plus.
- Rôle `button` dans tous les cas : toucher une ligne marque au moins lue.

### 3.4 Lue au toucher : `app/alertes.jsx`, `api/donnees.js`
- `marquerAlerteLue(id)` est neuf : `PATCH /notifications/:id/lire`.

**Toucher une ligne non lue**
- La ligne passe à lue **tout de suite** sur l'écran.
- La demande part. Si elle échoue, la ligne redevient non lue, sans message ; l'échec est écrit dans le journal de développement (`__DEV__`, `console.warn`) (question 3).
- La ligne **reste à sa place** jusqu'au prochain chargement (question 4).

**Ce que fait le toucher**
- **Alerte** : `PATCH`, puis `router.push(ecranDeLien(lien))` si l'alerte est ouvrable.
- **Annonce** : `router.push('/annonce/<id>')`. L'écran de l'annonce envoie déjà `POST /annonces/:id/lue`, qui marque aussi l'alerte liée ; le fil ne l'envoie pas une seconde fois.

**Le reste de l'écran**
- **Plus de marquage à l'ouverture** : `resteNonLue` et l'appel de `tout-lire` dans l'effet sont retirés.
- **« Tout marquer comme lu »** est un bouton texte discret en tête du fil, montré seulement s'il reste des non lues. Il envoie `tout-lire` ; les annonces non lues restent non lues (question 6).
- **« Toutes les annonces »** : une ligne en fin de fil, quand le serveur a plus d'annonces que celles montrées.
- La liste devient une `SectionList`, avec les en-têtes de section en `header`.
- Les états restent ceux d'aujourd'hui : chargement, échec, hors réseau et vide.

### 3.5 Dates relatives : `alertes/dates.js` (neuf, pur)

`dateRelative(date, maintenant, langue)` :

| Âge | Français | Anglais |
|---|---|---|
| moins d'une minute | « à l'instant » | « just now » |
| moins d'une heure | « il y a 5 min » | « 5 min ago » |
| aujourd'hui | « il y a 2 h » | « 2 h ago » |
| hier | « hier » | « yesterday » |
| les 7 derniers jours | le jour de la semaine, « lundi » | « Monday » |
| au-delà | « 3 déc. » | « 3 Dec » |
| une autre année | « 3 déc. 2025 » | « 3 Dec 2025 » |

Les jours et les mois viennent de `Intl.DateTimeFormat`, avec la langue de l'écran (`localeEcran`).

### 3.6 Textes
Ils vont dans `alertes/liste.js`, en français et en anglais : sections, « Tout marquer comme lu », dates relatives et libellés lus. Pas de point médian.

### 3.7 Tests

**Neufs**
- `alertes-fil.test.js` :
  - mélange et tri ;
  - une non lue d'il y a dix jours va dans « Nouvelles » ;
  - bornes « Hier » et « Cette semaine » autour de minuit ;
  - dédoublonnage alerte → annonce ;
  - sections vides omises.
- `alertes-apparence.test.js` : chaque ligne de la table du § 3.2, la casse, le repli par `type_notification`, et `logoModule` qui trouve chaque fichier nommé.
- `alertes-dates.test.js` : chaque palier, en fr et en en.
- `alertes-ecran.test.js` :
  - aucune requête d'écriture à l'ouverture ;
  - toucher une alerte : `PATCH /notifications/<id>/lire`, la ligne passe à lue et reste à sa place, puis la navigation ;
  - en échec, la ligne redevient non lue ;
  - toucher une annonce : navigation seule ;
  - « Tout marquer comme lu » ;
  - TalkBack dit « Non lue » ;
  - hors réseau.
- `fondNonLue`, dans `couleurs-etat.test.js` : 4,5:1 pour `lettre`, `lettreAttenuee` et `accent`, en clair et en sombre, pour chaque thème.

**Mis à jour**
- `alertes-liste.test.js` : `resteNonLue` n'a plus de sens pour l'écran ; on le retire s'il n'est plus utilisé, et son test avec.
- `mise-en-page.test.js` et `reprise-visuelle.test.js` s'ils lisent l'ancienne structure ; je les relis avant de coder.

## 4. Périmètre d'écriture

| Fichier | État |
|---|---|
| `mobile/src/alertes/fil.js`, `apparence.js`, `dates.js`, `LigneFil.jsx` | neufs |
| `mobile/src/app/alertes.jsx`, `mobile/src/alertes/liste.js` | modifiés |
| `mobile/src/api/donnees.js` | `marquerAlerteLue` ajouté |
| `mobile/src/navigation/logosModules.js` | `logoModule`, logos `annonces` et `activites` |
| `mobile/src/theme.js` | `fondNonLue` ajouté |
| `mobile/__tests__/` : les quatre tests neufs ; `couleurs-etat`, `alertes-liste`, et `mise-en-page` ou `reprise-visuelle` si besoin | neufs, modifiés |
| `docs/plan/modules/MOB-application.md`, fiche de session | à la fin |

**Jamais :** `backend/`, `shared/`, `docs/plan/suivi.md`, `docs/plan/decisions.md`. `LigneAnnonce.jsx` et `app/annonces.jsx` restent tels quels.

## 5. Questions

Toutes tranchées par le coordinateur le 14 déc. : les sept propositions sont retenues. Précisions : à la question 1, le titre ne sert que de repli après le lien ; à la question 3, l'échec est gardé dans le journal de développement.

| N° | Question | Réponse |
|---|---|---|
| 1 | Le serveur n'a pas de type métier : faut-il déduire le module et la pastille du lien, puis du titre ? | **coordinateur** : **oui**, par la table du § 3.2, dans un fichier pur testé avec les titres réels ; le module vient du lien, le titre n'est qu'un repli. Un champ `type` côté serveur serait plus solide, mais ce serait un lot serveur. Je le note pour plus tard. |
| 2 | Que couvre « Cette semaine » ? | **coordinateur** : **les 7 derniers jours**, hors aujourd'hui et hier, comme le jour de la semaine des dates relatives. Sinon, un lundi, la section serait toujours vide. |
| 3 | Si `PATCH …/lire` échoue (hors réseau, `404`) ? | **coordinateur** : ligne marquée lue tout de suite, puis **remise non lue sans message** si la demande échoue, avec une trace dans le journal de développement. Le point qui revient suffit, et l'alerte sera marquée au prochain toucher. |
| 4 | Une ligne touchée quitte-t-elle « Nouvelles » tout de suite ? | **coordinateur** : **non** ; elle change d'aspect sur place et ne change de section qu'au prochain chargement. Une liste qui saute sous le doigt fait toucher la mauvaise ligne. |
| 5 | Le texte d'une ligne a-t-il une longueur maximale ? | **coordinateur** : **trois lignes à la taille normale**, `numberOfLines={3}`. À partir d'une échelle de 1,3, comme pour 13n, il n'est plus coupé, pour ne rien perdre à 200 %. |
| 6 | « Tout marquer comme lu » marque-t-il aussi les annonces ? | **coordinateur** : **non**, seulement les alertes (`tout-lire`). Le serveur n'a pas de route « toutes les annonces lues ». Une annonce non lue reste dans « Nouvelles » jusqu'à son ouverture, comme une lettre non ouverte. |
| 7 | Combien d'annonces dans le fil ? | **coordinateur** : **les 30** que l'écran lit déjà (`chargerAnnonces()`) ; « Toutes les annonces » en fin de fil, quand le serveur en a davantage. |

## 6. Ordre et vérification

**Deux commits, chacun après une suite verte :**
1. Les règles pures et leurs tests : `fil.js`, `apparence.js`, `dates.js`, `logoModule`, `fondNonLue` et `marquerAlerteLue`.
2. La ligne et l'écran (`LigneFil.jsx`, `alertes.jsx`, textes), avec leurs tests.

**Pour chaque suite :**
- elle tourne à `-w 2`, une suite lourde à la fois ;
- le coordinateur est prévenu avant chaque suite complète ;
- le lint et `verifier-neutre.mjs` passent aussi.

**Au créneau d'émulateur :**
- le fil en clair et en sombre, puis à 200 % ;
- une alerte touchée qui passe à lue ;
- la cloche qui baisse ;
- hors réseau, la ligne qui redevient non lue.

Les captures vont dans `..\travaux-planner\captures\mob-13-avenant-6\`.

## 7. Écarté

- **Photos des auteurs** dans le rond : la décision du chef l'exclut.
- **Un champ `type` ajouté aux notifications** : c'est un lot serveur, noté pour plus tard (question 1).
- **Marquer lu en défilant**, quand la ligne a été vue : cela rejoindrait le marquage à l'ouverture que le chef retire.
- **Changer `LigneAnnonce`** : elle sert encore à « Toutes les annonces ».
