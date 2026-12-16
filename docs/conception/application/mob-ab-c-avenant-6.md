# MOB-ab-c · Avenant 6 : logos des tuiles, pièces jointes sur données mobiles, signature, affiche des annonces, purge des copies — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | mission `docs/plan/missions/mob-13-logos-pieces-signature.md` (sur `main`) ; décisions du chef du 13 déc. (`docs/plan/decisions.md` : « App : logos des modules », « App : pièces jointes sur données mobiles », « App : signature de l'auteur ») ; limites notées au lot 13g ([plan](mob-ab-c-lot-13g-evenement-fichiers.md), [fiche](../../sessions/2026-12-13-feat-mob-ab-c-4.md)) |
| Taille | cinq lots S ; ni migration, ni serveur, ni nouvelle dépendance, ni donnée de mineur |
| Rédigé | le 2026-12-14, session Claude, sur `f8bf6517` |
| **Validé** | par le coordinateur le 2026-12-14 à 1 h 45, périmètre élargi du § 4 compris ; questions 2, 6 et 10 tranchées par le chef (outil de questions du coordinateur), les autres par le coordinateur (§ 5) ; lot 13l ajouté au visa |

## 1. Objet et critère de « terminé »

Cinq lots, un commit chacun :

| Lot | Objet | Terminé quand |
|---|---|---|
| **13h** | les tuiles de la feuille Applications portent les logos des modules | sept tuiles sur huit montrent leur logo (Idées attend celui de Fahd, § 3.1) ; clair et sombre ; texte à 200 % |
| **13i** | pièces jointes sur données mobiles ; reprise par `Range` des fichiers d'un événement ; copie gardée isolée par école et par compte, purgée à la déconnexion | Wi-Fi : comme aujourd'hui ; données mobiles ou réseau inconnu : rien ne part sans appui ; le réglage du Compte lève l'avertissement ; une coupure reprend où elle s'était arrêtée ; la déconnexion vide `cache/apercu` ; tests verts |
| **13j** | signature de l'auteur au bas de l'annonce | le nom et le rôle de l'auteur en bloc final, plus en tête ; TalkBack lit « Signé : … » |
| **13k** | l'affiche d'une annonce passe par le même chemin que celle de l'événement | le `401` constaté d'abord à l'émulateur, puis l'affiche visible, ouverte dans l'aperçu depuis la copie gardée |
| **13l** | les copies de `cache/bibliotheque` (supports, devoirs, Bibliothèque) sont effacées à la déconnexion, comme `cache/apercu` | après une déconnexion, `cache/bibliotheque` est vide ; tests verts |

Pour chaque lot : tests du mobile (`-w 2`) et lint verts, `echelle.test.js` compris ; `node scripts/verifier-neutre.mjs` propre. Captures dans `..\travaux-planner\captures\mob-13-avenant-6\`.

## 2. Ce qui existe (lu le 14 déc., tête `f8bf6517`)

| Sujet | Où |
|---|---|
| Tuiles : icône Lucide dans un carré teinté de 56 px, nom court dessous | `navigation/FeuilleApplications.jsx` (100 lignes), table `ICONES` |
| Rubriques : Cours, Absences, Examens, Calendrier, Documents ; Stage, Idées, Bibliothèque | `navigation/rubriques.js` |
| Logos : `modules/<id>.svg` (40 à 96 px) et `<id>-petit.svg` (24 à 32 px), tuile comprise (carré arrondi en aplat, même fichier en clair et en sombre) ; ni `idees` ni `projets` aujourd'hui | `shared/icones/modules/`, `shared/icones/README.md`, `index.js` (`fichierLogo`, `TAILLE_PETIT_MAX` = 32) |
| Metro : `shared/` surveillé ; `.svg` est déjà une **ressource** (`assetExts`) ; Jest (`jest-expo`) transforme déjà `.svg` en ressource | `mobile/metro.config.js`, `jest.config.js` |
| `react-native-svg` 15.16 : `LocalSvg` (`react-native-svg/css`) lit un SVG requis comme ressource ; ses dépendances (`css-tree`, `css-select`) sont installées | `node_modules/react-native-svg/src/css/LocalSvg.tsx` |
| Téléchargement d'un fichier d'événement : entier, point d'entrée unique `telechargerFichierEvenement` ; copie `cache/apercu/evenement-<id>-<rang>-<taille>` ; `obtenirAffiche` | `evenement/fichiers.js` (96 lignes) |
| Pièce d'annonce : entière, copie `cache/apercu/annonce-<id>` (sans la taille : une pièce remplacée rouvre l'ancienne copie) | `apercu/charge.js`, `telechargerAnnonce`, `fichierAnnonce` |
| Moteur de reprise par `Range` (supports, devoirs, Bibliothèque) : morceaux de 1 Mio lus en flux, `.part` et sa fiche, `ETag` comparé, `annuler` et `interrompre` ; liens signés `https` seulement, **sans en-têtes**, dans `cache/bibliotheque` | `documents/fichiers.js` (267 lignes, `telecharger`), `documents/reprise.js` (`decider`) |
| Serveur, fichiers d'événement : `Accept-Ranges`, `ETag` fort, `Range` et `If-Range`, `206`, `416` | `backend/routes/evenementFichiersRoutes.js`, `docs/api/evenements.md` |
| Serveur, pièce d'annonce : fichier entier, **sans** `Range` | `backend/routes/annonceRoutes.js` |
| Aperçu : poids montré, « Télécharger (poids) » à toucher, barre et « Annuler » pour les liens signés | `app/apercu.jsx` (218 lignes) |
| Affiche d'annonce : `<Image source={{ uri, headers }}>` (le `401` de 13g y est probable) | `app/annonce/[id].jsx` (127 lignes), composant `Affiche` |
| Réseau : `expo-network` installé ; `surDonneesMobiles` rend `false` sur une erreur | `documents/fichiers.js` |
| Réglage gardé sur l'appareil, modèle : vibrations (`AsyncStorage`, clé `iplanner.haptique`), interrupteur dans le Compte | `ui/haptique.js`, `app/(onglets)/compte.jsx` (174 lignes) |
| Déconnexion : jetons effacés, `viderCache()` (clés `planner.cache.*`) ; rien sur les fichiers | `auth/AuthContext.jsx` (`oublier`, `definirSurSessionPerdue`) |
| Identité : `/auth/me` rend `id_user` ; **aucun identifiant d'école** (une école = une adresse de serveur, `origine()`) | `backend/controllers/authController.js`, `mobile/src/config.js` |
| Annonce : le serveur rend déjà `auteur: { prenom, nom, role }` ; l'écran affiche « prénom nom » en tête (« Admin SCOLARITE » est le nom du compte de démo) | `backend/services/annonces/annonces.js`, `app/annonce/[id].jsx` |
| Rôles du schéma : `admin`, `enseignant`, `etudiant`, `personnel` | `backend/models/Users.js` |

## 3. Ce qui change

### 3.1 Lot 13h : logos des tuiles

**Comment les SVG arrivent dans l'app, sans dépendance ni changement de Metro.** Chaque logo est requis comme ressource depuis le dossier partagé et rendu par `LocalSvg` :

```js
import { LocalSvg } from 'react-native-svg/css';
const LOGOS = { cours: require('../../../shared/icones/modules/cours.svg'), … };
<LocalSvg asset={LOGOS.cours} width={56} height={56} />
```

- Fahd remplace un logo sous le même nom : rien à changer dans l'app (Metro relit la ressource).
- Pas de module généré à recopier, pas de transformateur SVG pour Metro.
- Le lot 12 a déjà relancé Metro : celui-ci n'a pas besoin d'être relancé.

**Fichier neuf** `navigation/logosModules.js` :
- la table rubrique → logo : `cours` → `cours`, `absences` → `presences`, `examens` → `evaluations`, `calendrier` → `planning`, `documents` → `documents`, `stage` → `stages`, `bibliotheque` → `bibliotheque` ;
- `idees` : aucun logo pour l'instant ; la tuile garde l'icône Lucide dans son carré teinté (question 1) ;
- dessin **détaillé** (`<id>.svg`) : la tuile fait 56 px, au-dessus de `TAILLE_PETIT_MAX` (32).

**`FeuilleApplications.jsx`** :
- le logo remplace le carré teinté et l'icône. Il porte sa propre tuile arrondie, à la même taille (56 px) ;
- pendant la lecture asynchrone du SVG, une case vide de 56 × 56 tient la place : la grille ne saute pas ;
- le logo est décoratif pour TalkBack (`accessible={false}`, `importantForAccessibility="no-hide-descendants"`) ; le nom de la tuile ne change pas ;
- `ICONES` ne garde que ce qui sert encore : Idées, et le repli d'un logo absent.

**Projets** : la tuile n'existe pas encore (VSC-15, côté app plus tard). Quand elle viendra, elle prendra `projets` sur le même modèle.

**Tests** : `feuille-applications.test.js` vérifie :
- chaque rubrique visible a un logo ou un repli ;
- les fichiers nommés existent dans `shared/icones/modules/` ;
- le logo est caché à TalkBack.

`react-native-svg/css` est simulé dans le test, comme `react-native-svg` dans `introPlanner.test.js`.

### 3.2 Lot 13i : pièces jointes sur données mobiles, reprise, copie isolée

#### a. La règle (neuve, pure) : `apercu/reseau.js`

`modeTelechargement(etatReseau, toujours)` rend `'auto'` ou `'appui'` :

| Réseau (`expo-network`) | Réglage éteint | Réglage allumé |
|---|---|---|
| `WIFI`, `ETHERNET` | auto | auto |
| `CELLULAR` | appui | auto |
| `UNKNOWN`, `VPN`, `OTHER`, `BLUETOOTH`, `WIMAX`, lecture en échec | appui (inconnu = données mobiles) | auto |
| `NONE` ou `isConnected === false` | appui | appui |

Hors réseau, rien ne part tout seul : le téléchargement échouerait de toute façon.

`lireModeTelechargement()` lit le réseau une fois, au moment de décider, sans écouter ses changements (question 3).

#### b. Le réglage : `ui/reglagePieces.js` (neuf, modèle de `haptique.js`)

- Clé `iplanner.pieces.toujours`, éteint par défaut, gardé sur l'appareil et **non** effacé à la déconnexion, comme les vibrations.
- Compte, bloc des préférences, sous Vibrations : un interrupteur « Toujours télécharger les pièces jointes », avec une aide « Même sur les données mobiles. » ; textes `app.pieces.*`.

#### c. Ce que voit l'étudiant (question 2)

| | Wi-Fi, ou réglage allumé | Données mobiles, ou réseau inconnu |
|---|---|---|
| Affiche (événement ; annonce avec 13k) | téléchargée à l'ouverture de l'écran, comme aujourd'hui | à sa place, une carte « Affiche, PNG, 27 Ko » avec un bouton « Télécharger (27 Ko) » ; touchée, elle se télécharge puis s'affiche |
| Pièce jointe | comme aujourd'hui : la ligne ouvre l'aperçu, qui montre le poids et « Télécharger (poids) » | la ligne dit « Télécharger (poids) » ; l'aperçu reste comme aujourd'hui |

Une copie déjà gardée s'affiche toujours, quel que soit le réseau.

#### d. La reprise par `Range` au point d'entrée unique

Le moteur de `documents/fichiers.js` (`telecharger`) sert déjà les supports. Il reçoit trois options, et les sources d'aujourd'hui ne changent pas :

- `dossier` : le dossier de la copie (aujourd'hui `cache/bibliotheque`, fixe) ;
- `entetes()` : relue à chaque demande, pour prendre un jeton renouvelé ;
- `siPlage` : envoie `If-Range: <ETag gardé>` avec `Range`, comme le demande `docs/api/evenements.md`.

`telechargerFichierEvenement(id, rang, taille, surProgression)` passe par ce moteur :
- sa valeur devient `{ promesse, annuler, interrompre }`, comme `lancerLien` ;
- l'aperçu montre la barre et « Annuler » pour la source `evenement`, comme pour un support ;
- `obtenirAffiche` attend `promesse`.

Côté serveur, les comptes sont faits :
- `206` ajoute au `.part` ;
- `200` remplace le fichier ;
- `416` ou un autre `ETag` recommencent du début (règles de `decider`, inchangées).

Un `401` (jeton expiré pendant une longue coupure) : le jeton est renouvelé une fois, puis la demande repart (question 4).

`documents/fichiers.js` passe de 267 lignes à environ 285. S'il dépassait 300, la règle `surDonneesMobiles` et `ouvrirAvec` iraient dans un fichier voisin.

La pièce d'annonce reste un téléchargement entier : le serveur n'y sert pas `Range`. Elle passe par le même moteur, sans `siPlage`. Une coupure efface alors le `.part`, comme aujourd'hui.

#### e. La copie gardée, isolée et purgée : `apercu/dossier.js` (neuf)

- `dossierApercu()` rend `cache/apercu/<ecole>/<compte>/` :
  - `<ecole>` est l'empreinte courte de `origine()` (FNV-1a sur 32 bits, en hexadécimal, quelques lignes sans dépendance) : `/auth/me` ne porte pas d'identifiant d'école (question 5) ;
  - `<compte>` est `id_user`.
- `definirTitulaire(idUser)` est appelé par `AuthContext` quand le compte est accueilli, avec `null` à la déconnexion. Sans titulaire, `dossierApercu()` refuse : rien ne s'écrit hors session.
- `viderApercu()` efface **tout** `cache/apercu` (anciennes copies à plat comprises). Il est appelé avec `viderCache()` :
  - dans `oublier` ;
  - dans le rappel de session perdue.
- Les deux copies `dossierApercu` d'aujourd'hui (`evenement/fichiers.js`, `apercu/charge.js`) appellent ce module.
- La copie d'une pièce d'annonce devient `annonce-<id>-<taille>` : une pièce remplacée n'ouvre plus l'ancienne copie.

#### f. Tests (neufs : `pieces-reseau.test.js`, `apercu-dossier.test.js`)

- **Règle** : Wi-Fi, données mobiles, réseau inconnu, VPN, hors ligne et lecture en échec, chacun avec le réglage éteint puis allumé.
- **Réglage** : éteint par défaut, gardé, relu.
- **Dossier** :
  - deux comptes de la même école donnent deux dossiers ;
  - le même compte sur deux serveurs aussi ;
  - sans titulaire, refus.
- **Purge** : `viderApercu` efface le dossier ; la déconnexion l'appelle (`AuthContext`, avec `expo-file-system` simulé).
- **Reprise** : sur `telechargerFichierEvenement`, avec `expo/fetch` simulé :
  - un `.part` gardé envoie `Range` et `If-Range` ;
  - `206` ajoute, `200` remplace ;
  - `416` recommence ;
  - `401` renouvelle puis reprend.
- `repriseTelechargement.test.js` passe toujours : les supports sont inchangés.

#### g. Écarts au code (14 déc.), à relire par le coordinateur

- **Titulaire gardé pour un démarrage hors réseau.** Sans réseau au démarrage, `/auth/me` ne répond pas : le compte serait inconnu et les copies illisibles hors ligne. `definirTitulaire` écrit donc aussi le compte dans le cache de l'application (`planner.cache.titulaire`), que la déconnexion vide déjà ; `restaurerTitulaire()` le relit dans la branche « hors ligne » d'`AuthContext`.
- **`ui/AfficheGardee.jsx` écrit dès 13i** (et non à 13k) : la carte « Télécharger (poids) » de l'affiche n'est ainsi écrite qu'une fois. L'événement l'emploie déjà ; 13k y branche l'annonce.
- **Noms des copies** : le moteur de reprise ajoute l'extension (`evenement-18-1-878.pdf`, `annonce-7-2048.png`).
- **Hors réseau** : `expo-network` met `isConnected` à `false` aussi pour un réseau `UNKNOWN`. Seul le type `NONE` vaut donc « hors réseau » ; un réseau inconnu suit la ligne « inconnu » du tableau du § a.
- **Ligne de la pièce d'une annonce** : elle dit aussi « Télécharger (poids) » sur données mobiles (§ c), dans `app/annonce/[id].jsx`.
- **Tests** : `evenement-fichiers.test.js` est réécrit pour le moteur (morceaux, coupure et reprise avec `If-Range`, `200` et `416`, `401` renouvelé une fois, hors session) ; `lecture-reessayer.test.js` simule l'icône `download`.

### 3.3 Lot 13j : signature de l'auteur

`app/annonce/[id].jsx` :
- l'en-tête ne garde que la cible et la date ;
- à la fin de l'annonce, après l'affiche ou la pièce, un bloc de signature :
  - un filet ;
  - le nom (`prénom nom`, `font-demi`) ;
  - le rôle dessous (`text-sm`, atténué).
- TalkBack lit le bloc en une fois : « Signé : Prénom Nom, Administration ».
- Sans auteur (compte supprimé), pas de bloc.

Fichier neuf `annonces/signature.js` :
- `signatureDe(auteur)` rend `{ nom, role }` ou `null` ;
- le rôle passe par `app.signature.roles.<role>` (question 6) ; un rôle inconnu donne le nom seul.

Aucun lot serveur : la réponse porte déjà le nom et le rôle.

La fonction et le service de l'auteur demandent une migration : au chef, hors de cet avenant.

Test neuf `annonce-signature.test.js` :
- nom et rôle ;
- rôle inconnu ;
- sans auteur ;
- rendu : plus de nom en tête, bloc en fin.

### 3.4 Lot 13k : l'affiche d'une annonce par le même chemin

1. **D'abord l'émulateur** (créneau du § 6) : ouvrir une annonce dont la pièce est une image, et lire la réponse du serveur.
   - `401` : le défaut est confirmé, on code la suite.
   - Affiche visible et `200` : le lot se limite au choix sur données mobiles (13i), et l'écart est noté ici.
2. `apercu/charge.js` : `obtenirAfficheAnnonce(id, piece)` reprend la copie gardée, sinon télécharge une fois par `telechargerAnnonce`. C'est le même schéma que `obtenirAffiche`.
3. Le composant `Affiche` de `evenement/AfficheEtPieces.jsx` reçoit une fonction `obtenir` et une route d'aperçu :
   - l'annonce l'emploie à la place de son `Image` à en-têtes ;
   - c'est le rapprochement écarté au 13g (« à proposer au lot 13i s'il touche aussi l'annonce »).
   - Le fichier passe dans `ui/AfficheGardee.jsx` (question 7).
   - Touchée, l'affiche d'une annonce ouvre l'aperçu (source `annonce`), comme celle de l'événement.
4. Le choix sur données mobiles (§ 3.2 c) vaut pour les deux affiches.

Test : `annonce` dans `evenement-fichiers.test.js` (ou son voisin) :
- la copie gardée est relue sans téléchargement ;
- l'`Image` ne reçoit qu'une adresse `file://`, jamais d'en-tête.

**Codé sans émulateur** (coordinateur, 14 déc.) : le chef a remis le créneau à plus tard. Le code suit les points 2 à 4 ; le constat du `401` (point 1) est noté « même cause que 13g » (`Image` avec en-têtes, constatée sur l'événement le 13 déc. ; coordinateur, 14 déc. : pas de retour à `ba819714`). Le créneau ne vérifie que l'affiche visible et ouverte dans l'aperçu, avec 13i et les captures de 13h à 13l. Le test est `__tests__/annonce-affiche.test.js`. L'aide de l'affiche touchée est un texte nouveau, `app.annonces.afficheAide`.

### 3.5 Lot 13l : purge de `cache/bibliotheque` à la déconnexion (ajouté au visa, question 8)

Ce dossier a le même défaut que `cache/apercu` : les copies d'un compte restent lisibles après sa déconnexion. Il contient les supports, les devoirs et les documents de la Bibliothèque (`documents/fichiers.js`).

- `documents/fichiers.js` exporte `viderCopiesDocuments()`, qui efface tout `cache/bibliotheque` : copies, `.part` et fiches de reprise.
- `AuthContext` l'appelle à côté de `viderApercu()`, dans `oublier` et dans le rappel de session perdue.
- Un téléchargement en cours au moment de la déconnexion échoue sans rien recréer : `dossierCache()` recrée le dossier vide à la demande suivante, sous la session suivante.
- Pas d'isolement par compte de ce dossier : la purge suffit, et les noms de fichiers ne changent pas (les copies hors ligne d'un compte restent tant qu'il est connecté).
- Hors du lot : `Paths.document/compte` et `compte-photos` (`compte/carriere.js`, `compte/photo.js`), qui ne sont pas des copies de fichiers du serveur.

Test : dans `apercu-dossier.test.js`, la déconnexion efface les deux dossiers ; `repriseTelechargement.test.js` passe toujours.

## 4. Périmètre d'écriture

La mission liste `navigation/`, `annonce/`, `ui/`, `app/`, `i18n.js` et leurs tests. Le plan touche en plus, à viser avec lui :

| Fichier | Pourquoi |
|---|---|
| `mobile/src/evenement/fichiers.js`, `AfficheEtPieces.jsx`, `textes.js` | point d'entrée unique, carte « Télécharger » de l'affiche |
| `mobile/src/apercu/charge.js`, `reseau.js` (neuf), `dossier.js` (neuf) | règle, copie isolée, affiche d'annonce |
| `mobile/src/documents/fichiers.js` | options du moteur de reprise ; purge de 13l |
| `mobile/src/auth/AuthContext.jsx` | titulaire et purge à la déconnexion |
| `mobile/src/api/client.js` | exporter le renouvellement du jeton (question 4) |
| `mobile/src/annonces/signature.js` (neuf) | la mission dit `annonce/`, le dossier existant est `annonces/` |

Jamais : `shared/icones/`, `docs/plan/suivi.md`, `docs/plan/decisions.md`.

## 5. Questions

Toutes tranchées le 14 déc. : 2, 6 et 10 par le chef (outil de questions du coordinateur), les autres par le coordinateur.

| N° | Question | Réponse |
|---|---|---|
| 1 | Tuile Idées tant que Fahd n'a pas livré son logo | **coordinateur** : l'icône Lucide d'aujourd'hui, dans son carré teinté de la même taille |
| 2 | « Téléchargées d'office en Wi-Fi » : les pièces aussi, à l'ouverture de l'écran ? | **chef** : comme aujourd'hui en Wi-Fi (l'affiche d'office, la pièce à l'appui dans l'aperçu) ; sur données mobiles, l'affiche attend l'appui et la ligne de la pièce dit « Télécharger (poids) » (§ 3.2 c) |
| 3 | Passer du réseau mobile au Wi-Fi, écran ouvert : l'affiche part-elle seule ? | **coordinateur** : non, décision prise à l'ouverture de l'écran |
| 4 | `401` pendant une reprise | **coordinateur** : exporter `renouvelerJetons` de `api/client.js`, une seule reprise ; garder le verrou d'un seul renouvellement à la fois (`renouvellementEnCours`) |
| 5 | Clé de l'école dans le chemin de la copie | **coordinateur** : l'empreinte de `origine()` |
| 6 | Libellés des rôles dans la signature | **chef** : Administration, Enseignant, Personnel, Étudiant ; en anglais Administration, Teacher, Staff, Student |
| 7 | Le composant d'affiche commun | **coordinateur** : `ui/AfficheGardee.jsx`, employé par l'événement et l'annonce |
| 8 | Copies de `cache/bibliotheque` non purgées à la déconnexion | **coordinateur** : même défaut de confidentialité ; lot **13l** (§ 3.5), S, après 13k, dans cet avenant |
| 9 | Démo de 13k : une annonce avec une image jointe | **coordinateur** : oui, posée par SQL dans `planner_mobabc`, données fictives seulement |
| 10 | Émulateur | **chef** : un seul créneau, après le code de 13i (constat de 13k, puis captures). Le poste n'a que 0,88 Go libres : prévenir le coordinateur avant de lancer l'émulateur ; le chef fermera un éditeur si besoin |

## 6. Lots, ordre et vérification

| Ordre | Lot | Fichiers | Vérification |
|---|---|---|---|
| 1 | 13h | `navigation/logosModules.js` (neuf), `navigation/FeuilleApplications.jsx`, `feuille-applications.test.js` | tests ; capture de la feuille en clair, sombre, 200 % |
| 2 | 13j | `annonces/signature.js` (neuf), `app/annonce/[id].jsx`, `i18n.js` (`app.signature.*`), test neuf | tests ; capture d'une annonce |
| 3 | 13i | § 3.2 et § 4 ; `app/apercu.jsx`, `app/(onglets)/compte.jsx`, `i18n.js` (`app.pieces.*`), deux tests neufs | tests ; émulateur : Wi-Fi puis données mobiles (`adb shell svc wifi disable`), réglage allumé, coupure et reprise (`svc data disable` pendant un téléchargement), déconnexion puis `cache/apercu` vide (`run-as`) |
| 4 | 13k | § 3.4 | constat du `401` avant le code ; puis l'affiche de l'annonce visible et ouverte dans l'aperçu |
| 5 | 13l | `documents/fichiers.js`, `auth/AuthContext.jsx`, `apercu-dossier.test.js` | tests ; émulateur : déconnexion puis `cache/bibliotheque` vide (`run-as`) |

**Ordre changé** (coordinateur, 14 déc.) : 13l avant 13k. Après 13i, le serveur de démo ne répondait plus et le poste n'avait que 1,17 Go libres ; 13l ne demande ni l'un ni l'émulateur. 13k suit, en un seul créneau (serveur, puis émulateur) pour son constat et les captures de 13h à 13l, après le feu vert du coordinateur.

Pour chaque lot :
- la suite du mobile tourne à `-w 2`, une suite lourde à la fois ;
- le coordinateur est prévenu avant chaque suite complète ;
- le commit ne se fait qu'après une suite verte.

À la fin : TalkBack (étiquettes dans l'arbre d'accessibilité), recette de Cursor ensuite.

## 7. Écarté

- **Transformateur SVG pour Metro** (`react-native-svg-transformer`) : c'est une dépendance nouvelle, et il faudrait relancer Metro avec `--clear`.
- **Module JavaScript généré à partir des SVG** (`SvgXml`) : il faudrait le régénérer à chaque livraison de Fahd ; la mission dit « rien à changer dans l'app ».
- **Second moteur de reprise propre aux événements** : il doublerait `documents/fichiers.js` et `reprise.js`, déjà testés.
- **`Range` pour la pièce d'annonce** : le serveur ne le sert pas. Ce serait un lot serveur, hors de la mission.
- **Écouter le réseau en continu** (`addNetworkStateListener`) : plus de code et d'états pour un cas rare (question 3).
- **Identifiant d'école ajouté à `/auth/me`** : lot serveur ; l'adresse du serveur suffit à séparer deux écoles sur le même téléphone.
