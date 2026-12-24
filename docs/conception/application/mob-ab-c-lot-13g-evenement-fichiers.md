# MOB-ab-c · Lot 13g : affiche et pièces jointes d'un événement — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | [avenant 5](mob-ab-c-avenant-5.md), § 5, lot 13g ; contrat [docs/api/evenements.md](../../api/evenements.md) (EDT S1, #516, migration 0116) ; périmètre fixé par le coordinateur le 13 déc. |
| Taille | S ; ni migration, ni sécurité, ni donnée de mineur, ni serveur (la route et la table viennent de S1) |
| Rédigé | le 2026-12-13, session Claude, sur `14cb6d3b` (fusion de `main` après S1) |
| **Validé** | par Claude20022002 le 2026-12-13 (outil de questions, réponses du § 4) |

## 1. Objet et critère de « terminé »

L'écran de l'événement (`app/evenement/[id].jsx`) montre l'affiche et les pièces jointes déposées par l'administration (S1).

Périmètre du coordinateur (13 déc.) :

- l'**affiche en tête** de l'écran, avec un texte alternatif tiré du titre de l'événement ;
- la **liste des pièces jointes** : nom, type, poids ;
- l'ouverture d'une pièce par **téléchargement simple** (le fichier entier) ;
- `404` sur la liste = pas de fichiers, **sans message d'erreur** ;
- **pas ici** : la reprise par `Range` et le choix sur données mobiles (lot 13i, avenant 6). Le plan prévoit **un seul point d'entrée** de téléchargement, que 13i enrichira.

**Terminé quand :**

1. l'événement de démonstration « Job Day » (n° 18 de `planner_mobabc`) montre son affiche en tête et sa pièce « Programme-atelier.pdf » (PDF, 1 Ko), qui s'ouvre dans l'aperçu ;
2. un événement sans fichier s'affiche comme aujourd'hui, sans bloc vide ni message ;
3. tests du mobile (`-w 2`) et lint verts, `echelle.test.js` compris ; `node scripts/verifier-neutre.mjs` propre ;
4. vu sur l'émulateur : clair, sombre, texte à 200 %, TalkBack ; captures dans `..\travaux-planner\captures\mob-12-avenant-5\`.

## 2. Ce qui existe (lu le 13 déc., tête `14cb6d3b`)

| Sujet | Où |
|---|---|
| Écran de l'événement : titre, texte (pastilles de lien de 13f), quand, où, programme, date limite, inscription ; 147 lignes | `app/evenement/[id].jsx` |
| Textes de l'écran, français et anglais | `evenement/textes.js` (pas `i18n.js`) |
| Affiche d'une annonce : `Image` avec les en-têtes d'authentification, ratio lu au chargement, masquée si elle échoue | `app/annonce/[id].jsx`, composant `Affiche` |
| Aperçu commun : PDF et images dans l'application, poids montré avant le téléchargement ; sources `local`, `annonce`, `support`, `devoir-*`, `bibliotheque` | `app/apercu.jsx`, `apercu/charge.js` |
| Téléchargement entier d'une pièce d'annonce (coupure : le morceau est effacé) | `apercu/charge.js`, `telechargerAnnonce` |
| Format court d'un type (PDF, PNG, JPG, WEBP) et poids (Ko, Mo) | `documents/fichiers.js`, `formatDe`, `formatTaille` |
| Contrat : `GET /api/evenements/:id/fichiers` → `{ affiche, pieces_jointes }` ; `GET …/fichiers/:rang` → le fichier ; rang 0 = affiche, 1 à 5 = pièces | `docs/api/evenements.md` |

## 3. Ce qui change

### 3.1 `mobile/src/evenement/fichiers.js` (neuf)

- `lireFichiers(reponse)` : garde une affiche seulement si son type est une image ; garde les pièces dont `rang`, `nom` et `taille` sont valides, triées par rang ; toute autre forme donne `{ affiche: null, pieces: [] }`.
- `chargerFichiersEvenement(id)` : `GET /evenements/:id/fichiers` ; une erreur `404` donne la liste vide ; les autres erreurs remontent.
- `adresseFichier(id, rang)` : l'adresse de `…/fichiers/:rang`.
- **Point d'entrée unique** `telechargerFichierEvenement(id, rang, taille)` : le fichier entier, comme `telechargerAnnonce` (un morceau `.part` effacé à la coupure, la copie complète gardée). 13i y ajoutera `Range` et `If-Range`.
- `copieFichierEvenement(id, rang, taille)` : la copie gardée dans le cache de l'aperçu, nommée `evenement-<id>-<rang>-<taille>` : un fichier remplacé (autre taille) n'ouvre pas l'ancienne copie (question 4).

### 3.2 `mobile/src/evenement/AfficheEtPieces.jsx` (neuf)

Nommé `Fichiers.jsx` au visa ; renommé au code : sous Windows, `evenement/Fichiers` et `evenement/fichiers.js` se confondent et ESLint refuse l'import (`import/no-unresolved`).

- `Affiche` : l'image en pleine largeur, ratio lu au chargement, `contain`, masquée si elle échoue ; TalkBack lit « Affiche : <titre de l'événement> ». Touchée, elle ouvre l'aperçu (question 1).
- **Écart, visé par le coordinateur le 13 déc.** : l'affiche ne se charge pas par `<Image source={{ uri, headers }}>`. À l'émulateur (React Native 0.88, Android, Expo Go), cette demande partait sans l'en-tête `Authorization` et le serveur répondait `401`, alors que la même demande par `fetch` reçoit `200`. L'affiche passe donc par le point d'entrée unique : `obtenirAffiche` (dans `fichiers.js`) reprend la copie gardée `evenement-<id>-0-<taille>`, sinon appelle une fois `telechargerFichierEvenement(id, 0, taille)` ; `<Image>` lit le fichier local. Sur un échec, l'affiche est masquée. L'aperçu rouvre la même copie sans télécharger. L'affiche des annonces (`annonce/[id].jsx`) est écrite de la même façon : défaut probable, antérieur à 13g, laissé au lot 13k de l'avenant 6.
- `PiecesJointes` : un bloc titré « Pièces jointes » (icône trombone), une ligne par pièce : icône, nom, puis « PDF, 1 Ko » ; cible de 48 dp ; TalkBack lit « <nom>, PDF, 1 Ko » et l'aide « Ouvre l'aperçu. Le fichier se télécharge d'abord. ». Toucher ouvre `/apercu` (source `evenement`).
- Classes de l'échelle seulement.

### 3.3 `mobile/src/app/evenement/[id].jsx`

- Lit les fichiers à côté de l'événement (deux lectures en parallèle ; celle des fichiers ne retarde ni ne bloque l'écran).
- L'affiche en tête, au-dessus du type et du titre ; les pièces jointes après le programme, avant la date limite et l'inscription (question 3).
- Liste en échec (hors `404`) : une ligne discrète « Les pièces jointes n'ont pas pu s'afficher » avec « Réessayer » (`EtatLecture` compact), sous le reste (question 2).

### 3.4 `mobile/src/app/apercu.jsx`

- Nouvelle source `evenement` (paramètres `id`, `rang`, `nom`, `mime`, `taille`) : copie déjà là via `copieFichierEvenement`, sinon `telechargerFichierEvenement`. Le reste de l'aperçu ne change pas.

### 3.5 `mobile/src/evenement/textes.js`

- `affiche` (« Affiche : {{titre}} »), `piecesJointes`, `pieceAide`, `piecesIndisponibles`, en français et en anglais.

### 3.6 Tests

- `mobile/__tests__/evenement-fichiers.test.js` (neuf) : `lireFichiers` (rien, affiche seule, pièces dans le désordre, champs manquants, affiche qui n'est pas une image) ; `404` → liste vide, `500` → erreur ; le nom de la copie change avec la taille.
- La copie gardée que l'aperçu rouvre sans télécharger (`copieFichierEvenement`, qu'appelle la source `evenement`) est testée dans `evenement-fichiers.test.js` : `apercu.test.js` ne teste que les signatures, et l'écran de l'aperçu n'exporte pas `copieExistante`.
- `mobile/__tests__/lecture-reessayer.test.js` : la lecture des fichiers y est simulée (elle prenait une réponse de `planner` prévue pour l'événement), et les icônes `file-text` et `image` rejoignent la liste des icônes simulées.

## 4. Questions

Toutes tranchées par le chef le 13 déc. (outil de questions), qui a visé le plan avec la proposition de la question 4.

| N° | Question | Réponse |
|---|---|---|
| 1 | Toucher l'affiche | **chef** : ouvre l'aperçu (image en plein écran, zoom), par le même point d'entrée |
| 2 | Liste des fichiers en échec, hors `404` (réseau, `500`) | **chef** : une ligne discrète avec « Réessayer », sous le contenu ; l'événement reste lisible |
| 3 | Place des pièces jointes | **chef** : après le programme, avant la date limite et l'inscription |
| 4 | Copie gardée | **chef** : dans le cache de l'aperçu, `evenement-<id>-<rang>-<taille>` ; pas de liste hors ligne des fichiers dans ce lot |
| 5 | Démo (consigne du coordinateur) | **chef** : relancer le serveur une fois. Fait par la session : serveur relancé depuis `mob-ab-c\backend` (migration 0116 appliquée) ; l'administration de `planner_mobabc` exige la double authentification, donc les deux fichiers de `frontend/scripts/demo-evenements/` ont été posés par SQL sur « Job Day » (n° 18), empreinte SHA-256 comme le serveur |

## 5. Écarté

- **Reprise par `Range`, avertissement sur données mobiles** : lot 13i (avenant 6), sur le point d'entrée du § 3.1.
- **Mettre l'affiche de l'annonce et celle de l'événement en un seul composant** : `annonce/[id].jsx` n'est pas dans ce lot ; à proposer au lot 13i s'il touche aussi l'annonce.
