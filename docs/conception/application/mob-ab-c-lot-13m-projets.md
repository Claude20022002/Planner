# MOB-ab-c · Lot 13m : Applications › Projets (consultation et pièces des projets de filière) — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | consigne du coordinateur du 14 déc. (demande du chef : « avançons sur l'app ») ; plan de VSC-15, § 5, ligne `mobile/` : « Applications > Projets, consultation et reprise des pièces », en version C après fusion (#520, `d3d6f65f`) |
| Taille | **M** ; client seul : ni migration, ni serveur, ni nouvelle dépendance, ni donnée de mineur |
| Rédigé | le 2026-12-14, session Claude, sur `ec5b5f6e` (fusion d'`origin/main` ; suite mobile verte, 127 suites, 962 tests) |
| **Validé** | par le coordinateur le 2026-12-14, périmètre du § 4 compris (`PiecesJointes` paramétrée, source `projet` de l'aperçu) ; les six propositions du § 5 retenues |

## 1. Objet et critère de « terminé »

L'étudiant ouvre **Projets** dans la feuille Applications. Il y voit les projets publiés pour ses groupes. Une fiche montre chaque projet avec ses jalons et ses pièces. La règle des données mobiles de 13i s'applique.

**Terminé quand :**
- la tuile ouvre la liste ;
- la liste mène à la fiche ;
- une pièce s'ouvre dans l'aperçu depuis sa copie isolée, et reprend par plage après une coupure ;
- sur données mobiles, rien ne part sans appui ;
- hors réseau, la dernière liste lue reste affichée avec « mis à jour à HH:MM » ;
- la déconnexion efface les copies et le cache ;
- clair, sombre et 200 % ;
- tests du mobile (`-w 2`) et lint verts, `echelle.test.js` compris ; `node scripts/verifier-neutre.mjs` propre.

**Hors du lot :** les livrables et les équipes (VSC-15b), et toute écriture (création, modification, dépôt de pièce).

## 2. Ce qui existe (lu le 14 déc., tête `ec5b5f6e`)

**Serveur** (`backend/routes/projetsFiliereRoutes.js`, `services/vieScolaire/projetsFiliere.js`, contrat `docs/api/projets-filiere.md`). Rien n'y change.

**Authentification.** `app.js` monte `authenticateToken` sur `/api/projets-filiere`, qui accepte `Authorization: Bearer`. Les lectures (`GET`) ne passent pas par le CSRF. Les réponses portent `Cache-Control: private, no-store`.

**`GET /api/projets-filiere?page=&limite=`**
- Réponse : `{ page, limite, total, projets }`, `limite` de 1 à 100, 20 par défaut, classée par identifiant décroissant.
- Un projet de la liste : `id_projet`, `titre`, `rattachement`, `gerable`, `prochain_jalon`.
- `rattachement` vaut `{ id_cours, nom_cours }` ou `{ nom_projet_annuel }`.
- `prochain_jalon` vaut `{ id_jalon, titre, date_jalon }`, ou `null`.
- L'étudiant ne voit que les projets à l'état `publie` dont un groupe ciblé, ou un de ses sous-groupes, est le sien (`projetVisible`, ligne 25 ; filtre, ligne 78).

**`GET /api/projets-filiere/:id`**
- Le résumé de la liste, avec en plus `description` et `jalons` (`id_jalon`, `titre`, `description`, `date_jalon`), triés par date puis identifiant (`ORDRE_JALONS`).
- `encadrant_principal` vaut `{ nom, prenom }` ou `null`.
- `pieces_jointes` : `rang` (1 à 5), `nom`, `type`, `taille` (`metadonneesPieceJointe`).
- Hors portée ou identifiant invalide : `404`.

**`GET /api/projets-filiere/:id/fichiers/:rang`** (`envoyerPieceJointe`)
- Envoie `ETag`, `Accept-Ranges: bytes`, `206` sur `Range` avec un `If-Range` égal à l'`ETag`, et `416` hors du fichier.
- Les droits sont revérifiés à chaque appel. Types : PDF, PNG, JPEG et WebP, 5 Mio au plus.

**Mobile**
- `evenement/fichiers.js` : le point d'entrée unique `telecharger(…, { entetes, siPlage: true, renouveler })`, la copie dans `dossierApercu` et la route de l'aperçu.
- `evenement/AfficheEtPieces.jsx`, `PiecesJointes` : une ligne par pièce, et « Télécharger (poids) » en mode `appui`.
- `apercu/reseau.js` (`useModeTelechargement`), `apercu/dossier.js` (copies isolées, effacées à la déconnexion), `cache.js` (`planner.cache.*`, vidé à la déconnexion).
- `app/idees/index.jsx` : liste paginée, `EtatLecture` (`horsLigne`, `echec`).
- `navigation/rubriques.js`, `FeuilleApplications.jsx` (`ICONES = { idees: Lightbulb }`) et `textes.js`.
- La tuile Absences se cache si sa route répond `404` sans code (`sonderAbsences`, `fonctionFermee`).
- **Les textes du mobile n'existent qu'en français et en anglais** (`i18n.js`, `resources: { fr, en }`) : il n'y a ni arabe, ni sens de droite à gauche (question 4).
- Pas de logo `projets` dans `shared/icones/modules`. `lucide-react-native/icons/folder-kanban` est présent.

## 3. Ce qui change

### 3.1 La tuile
- `navigation/rubriques.js` : `{ cle: 'projets', chemin: '/projets' }`, dans le groupe de la question 1.
- `FeuilleApplications.jsx` : `ICONES.projets = FolderKanban`, dans le même carré teinté qu'Idées.
- `navigation/textes.js` : `projets: 'Projets'` / `'Projects'`.
- La tuile se cache comme Absences quand la liste répond `404` sans code (installation sans VSC-15), selon la question 2.

### 3.2 Lecture et nettoyage : `projets/lire.js` (neuf, pur)
- `lireListe(reponse)` : rend `{ projets, page, suite }`, avec `suite = page × limite < total`. Une ligne sans `id_projet` entier ou sans `titre` est écartée.
- `lireProjet(reponse)` : la fiche nettoyée.
  - Les jalons sont triés à nouveau par `date_jalon`, puis `id_jalon`. C'est une défense : le serveur les trie déjà.
  - Les pièces sont filtrées : rang de 1 à 5, nom non vide, taille positive.
- `libelleRattachement` rend le nom du cours, ou « Projet annuel : <nom> ».
- Les dates sont des dates civiles `AAAA-MM-JJ`, affichées par `etudes/format.js` (`dateCourte` et `dateLongue`), sans décalage de fuseau.

### 3.3 Appels : `projets/api.js` (neuf)
- `chargerProjets(page)` : `planner('/projets-filiere?page=…&limite=20')`.
  - La page 1 est écrite dans `ecrireCache('projets', …)`.
  - Hors réseau, `lireCache('projets')` est rendu avec sa date.
  - Un `404` sur la liste donne la liste vide.
- `chargerProjet(id)` : un `404` donne `null` (« Ce projet n'est plus disponible ») et efface la fiche gardée. La fiche gardée suit la question 3.

### 3.4 Pièces : `projets/fichiers.js` (neuf)
Ce fichier suit le modèle de `evenement/fichiers.js`, avec le même moteur et le même dossier :
- `docProjet(id, rang, taille, mime)` → `{ id: 'projet-<id>-<rang>', …, dossier: dossierApercu }`. Les copies vont dans `cache/apercu/<école>/<compte>/` et sont effacées à la déconnexion (13i).
- `copieFichierProjet` et `telechargerFichierProjet` : `siPlage: true`, `entetesAuthentifies` et `renouvelerJetons`, une seule reprise.
- `routeApercuProjet(id, piece)` : la source `projet`.

`app/apercu.jsx` reconnaît la source `projet` dans `copieExistante` et au lancement, comme `evenement`.

### 3.5 Écrans (neufs)
**`app/projets/index.jsx`** : la liste.
- Une carte par projet : titre, rattachement, et prochain jalon (« Prochain jalon : <titre>, <date> ») ou « Aucun jalon à venir ».
- Un bouton « Voir plus » quand `suite` est vrai.
- Les états viennent de `EtatLecture` :
  - vide : « Aucun projet publié pour vos groupes » ;
  - hors réseau avec copie : la liste gardée, avec « mis à jour à HH:MM » ;
  - hors réseau sans copie : le message `horsLigne` ;
  - échec : le message `echec`, avec « Réessayer ».

**`app/projet/[id].jsx`** : la fiche.
- Le titre, le rattachement, puis l'encadrant (« Encadrant : Prénom Nom »), omis s'il vaut `null`.
- La description, en texte simple.
- Les jalons, une ligne chacun : date, titre et consigne. Un jalon passé est atténué, mais son texte reste lisible au contraste exigé.
- Les pièces jointes.

Les deux écrans gardent un seul élément principal (avenant 5) et ne tronquent aucun texte à 200 %. TalkBack lit une carte en une fois : titre, rattachement, prochain jalon.

### 3.6 Lignes des pièces, sans copie de code
`PiecesJointes` (`evenement/AfficheEtPieces.jsx`) prend deux propriétés neuves :
- `copie(piece)`, qui dit si la pièce est déjà gardée ;
- `route(piece)`, qui donne la route de l'aperçu.

L'événement lui passe ses fonctions actuelles, sans changement visible ; le projet lui passe celles de `projets/fichiers.js`. L'affiche (rang 0) ne concerne pas les projets.

### 3.7 Textes
`projets/textes.js` (neuf, `app.projets.*`, en français et en anglais) est branché dans `i18n.js` comme `applicationsFr` et `applicationsEn`. Aucun nom réel : les exemples des tests sont fictifs.

### 3.8 Tests (neufs, sauf le dernier)
- `projets-lire.test.js` : liste, `suite`, tri des jalons, pièces filtrées, rattachement des deux formes, réponses de forme inattendue.
- `projets-api.test.js` : `404` sur la liste puis sur la fiche, cache écrit et relu hors réseau, URL et pagination.
- `projets-fichiers.test.js` : identifiant de la copie, dossier isolé, `siPlage`, renouvellement, route de l'aperçu.
- `projets-ecrans.test.js` : liste vide, hors réseau, « Voir plus », fiche sans encadrant ni pièce, mode `appui` qui montre « Télécharger (poids) ».
- `feuille-applications.test.js` (mis à jour) : la tuile Projets, son icône, et la tuile cachée sur `404`.
- `evenement-fichiers.test.js` et `evenement.test.js` restent verts sans changement : c'est la preuve que 3.6 ne change rien pour l'événement.

## 4. Périmètre d'écriture

| Fichier | État |
|---|---|
| `mobile/src/projets/lire.js`, `api.js`, `fichiers.js`, `textes.js` | neufs |
| `mobile/src/app/projets/index.jsx`, `mobile/src/app/projet/[id].jsx` | neufs |
| `mobile/src/navigation/rubriques.js`, `FeuilleApplications.jsx`, `textes.js` | modifiés |
| `mobile/src/evenement/AfficheEtPieces.jsx`, `mobile/src/app/evenement/[id].jsx` | modifiés (3.6) |
| `mobile/src/app/apercu.jsx`, `mobile/src/i18n.js` | modifiés |
| `mobile/__tests__/` : les quatre tests neufs, `feuille-applications.test.js` | neufs, modifié |
| `docs/plan/modules/MOB-application.md`, fiche de session | à la fin |

**Jamais :** `backend/`, `shared/icones/`, `docs/plan/suivi.md`, `docs/plan/decisions.md`.

## 5. Questions

Toutes tranchées par le coordinateur le 14 déc. : les six propositions sont retenues.

| N° | Question | Réponse |
|---|---|---|
| 1 | Dans quel groupe de la feuille mettre la tuile Projets ? | **Études**, après Cours : les projets relèvent d'un cours ou de l'année. Ressources garde Stage, Idées et Bibliothèque. |
| 2 | Faut-il cacher la tuile quand la route répond `404` sans code (installation sans VSC-15) ? | **Oui**, comme Absences. Le sondage se fait à l'ouverture de la feuille, une requête `limite=1`. |
| 3 | Hors réseau, garder aussi la fiche d'un projet déjà ouvert ? | **Oui** : la fiche est gardée dans `planner.cache.projet-<id>`, vidée à la déconnexion et effacée sur un `404`. La liste seule ne mène nulle part hors réseau. |
| 4 | Le mobile n'a pas de textes en arabe (fr et en seulement). Que faire pour « arabe » ? | Écrire les textes en **fr et en**, et vérifier que les écrans n'imposent aucun sens de lecture (`gap`, `start` et `end`, pas de `left` ni de `right`). L'arabe vient avec le lot 11 de l'audit, qui attend une personne qui parle arabe. |
| 5 | Un enseignant qui ouvre la feuille voit-il aussi la tuile ? Le serveur lui ouvre la lecture des projets de ses groupes. | La feuille Applications est commune à tous les comptes de la version C ; la tuile s'y montre donc à tous. Côté serveur, rien ne change : un enseignant ne voit que les projets que le serveur lui sert. |
| 6 | La description peut-elle contenir des liens ou une mise en forme ? | **Texte simple**, avec les retours à la ligne gardés, sans liens actifs : le contrat ne dit rien d'un format. |

## 6. Ordre et vérification

Un commit par étape, chacun après une suite verte (coordinateur, 14 déc.) :
1. lecture, appels et pièces (3.2 à 3.4), avec leurs tests ;
2. `PiecesJointes` paramétrée (3.6) : les tests de l'événement restent verts ;
3. écrans, tuile et textes (3.1, 3.5, 3.7), avec leurs tests.

Pour la suite :
- elle tourne à `-w 2`, une suite lourde à la fois ;
- le coordinateur est prévenu avant chaque suite complète ;
- le lint et `verifier-neutre.mjs` passent aussi.

**Émulateur et captures** : au créneau de l'avenant 6, après les tests de Codex et le feu vert du coordinateur. Un projet fictif publié, avec un jalon et une pièce PDF, est posé par SQL dans `planner_mobabc` pour un groupe du compte de démo. On vérifie la liste, la fiche, la pièce en Wi-Fi puis sur données mobiles, une coupure puis la reprise, et la déconnexion. Captures en clair, sombre et 200 % dans `..\travaux-planner\captures\mob-13-avenant-6\`, hors du dépôt.

## 7. Écarté

- **Un second moteur de téléchargement pour les projets** : `documents/fichiers.js` et la reprise sont déjà testés (même raison qu'à l'avenant 6).
- **Copier `PiecesJointes`** dans `projets/` : deux composants à tenir pour le même rendu ; deux propriétés suffisent (3.6).
- **Livrables et équipes** (VSC-15b) : hors du lot, d'après la consigne.
- **Ajouter l'arabe au mobile pour ce seul écran** : l'application entière n'a pas d'arabe ; ce serait une demi-langue (question 4).
- **Un logo `projets`** : il n'existe pas dans `shared/icones/modules`, et ce dossier est hors du périmètre ; l'icône Lucide reste en place, comme pour Idées.
