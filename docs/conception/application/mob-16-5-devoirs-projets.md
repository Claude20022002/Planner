# MOB-16 lots 5a et 5b, MOB-23 lot 4 · Devoirs et projets de l'enseignant sur le téléphone : avenant court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D · feuille de route `mob-cap-finir-application.md`, lot L4 |
| Plans parents | [mob-16-prof-mobile.md](mob-16-prof-mobile.md) (visé le 18 déc.), § 5 lignes 5a et 5b, réponses 3, 4 et 5, textes du § 10 ; [mob-23-applications-enseignant.md](mob-23-applications-enseignant.md) (validé le 23 déc.), § 4.4 lot 4, Q3, Q9, Q13 |
| Branche | `feat/mob-16-5-devoirs-projets`, depuis `origin/main` à `9af441bb` |
| Rédigé par | session Claude (Cursor), le 2026-12-25 |
| Migration | aucune. **Aucun changement du serveur** : toutes les routes existent |
| **Validé** | **oui, par la coordination de Cursor, le 2026-12-25 vers 11 h 35**, avec les huit propositions du § 6. Q1 : rien n'est allumé, la bascule revient au chef après la recette. Q2 : environ 5 lignes dans `app/classes/[classe].jsx` ; L2 fusionne d'abord, cette branche fusionne `main` avant sa PR. Q6 : le reste de MOB-23 lot 4 (commenter) remonte au chef. Interrupteurs mis à `true` dans le dossier de travail seulement, jamais commités |

## 1. Objet et critère de « terminé »

L'enseignant, depuis la fiche d'une de ses classes, donne un devoir avec fichier, voit qui a rendu, ouvre une copie, note sur 20 avec un commentaire, y compris un rendu papier sans fichier. Responsable d'une filière, il crée un projet de filière dans sa portée et voit les livrables rendus jalon par jalon.

**Terminé quand :**

1. **Devoir (5a)** : dans la fiche de classe, une partie « Devoirs » liste les devoirs donnés à ce groupe ; « Donner un devoir » ouvre le formulaire (titre, consigne, date limite, énoncé facultatif) ; avant l'envoi, la phrase « Le groupe {{groupe}} verra ce devoir et sa date limite. » ; « Publier le devoir » crée le devoir (`POST /api/devoirs`, `type: "fichier"`, `id_cours`, `id_groupe`), puis joint l'énoncé s'il y en a un (`PUT /api/devoirs/:id/enonce?nom=`, corps brut, progression et « Arrêter » comme `classes/depot.js`). Reçu : « Devoir publié pour le groupe {{groupe}}. ». Si l'énoncé échoue après la création, le reçu le dit et la fiche du devoir propose « Joindre l'énoncé ».
2. **Copies (5b)** : la fiche du devoir (`GET /api/devoirs/:id/fichier`) montre l'énoncé, puis chaque étudiant avec son état : Rendu, En retard, Rendu papier, Non rendu, et la note s'il y en a une. « Ouvrir la copie » (`GET /api/devoirs/:id/copies/:idUser`, lien signé) affiche le poids avant le téléchargement, comme le dépôt des supports.
3. **Note (5b)** : « Noter la copie » ouvre la saisie : note sur 20 (0 à 20, virgule ou point, deux décimales au plus), commentaire facultatif (2 000 caractères). La phrase « L'étudiant pourra lire sa note et votre commentaire dès la publication. » est affichée **avant** le bouton « Publier la note » (MOB-16, réponse 4). Envoi : `PUT /api/devoirs/:id/copies/:idUser/note`. Un étudiant sans copie se note de la même façon : le serveur enregistre un rendu papier (`mode_rendu: "papier"`). Reçu : « Note publiée. ».
4. **Interrupteur** : la partie « Devoirs » n'existe que si `DEVOIRS_FICHIER_ACTIFS` (de `shared/fonctions.js`) vaut `true`. Tant qu'il vaut `false` (aujourd'hui), la fiche de classe est inchangée. Si le serveur répond 503 `DEVOIRS_FICHIER_FERMES`, la partie affiche « Les devoirs ne sont pas disponibles pour le moment. ». Le devoir quiz (ClassQuiz, `DEVOIRS_ACTIFS`) n'est pas fait ici.
5. **Projets (MOB-23 lot 4)** : une tuile « Projets » dans « Enseigner » ouvre la liste de ses projets (`GET /api/projets-filiere`, paginée par 20) : ceux qu'il gère et ceux qu'il voit. « Créer un projet » n'apparaît que s'il est responsable d'au moins une filière (`user.responsabilites`, comme `filieresDeCreation` du site) ; le serveur tranche chaque écriture.
6. **Créer un projet** : formulaire court : filière (parmi les siennes), année (l'active par défaut), titre, rattachement (un cours de la filière ou un nom de projet annuel), groupes de la filière et de l'année, un jalon au moins (titre, date dans l'année). Enregistrement en **brouillon** (`POST /api/projets-filiere`, `etat: "brouillon"`) ; voir la question 5 pour la publication. Les refus du serveur (400, 403) s'affichent avec la saisie gardée.
7. **Livrables** : la fiche du projet (`GET /api/projets-filiere/:id`) liste les jalons ; pour un jalon, la liste des rendus (`GET …/jalons/:jalon/rendus`, filtre `etat` : rendu, en retard, sans équipe, à rendre ; paginée) ; un rendu fichier s'ouvre (`…/rendus/:rendu/fichier`) après affichage de son poids ; un rendu lien s'ouvre dans le navigateur.
8. Textes en français et en anglais, repris du § 10 de MOB-16 pour les devoirs ; ceux des projets repris du site (`projetsFiliere.*`).
9. Tests Jest verts (§ 5), chacun échouant sans le code ; suite mobile complète verte ; captures à 320 dp et à 200 % sur l'émulateur, sous le verrou, sans donnée réelle.

## 2. Ce qui existe

- **Serveur, devoirs** : `backend/routes/devoirFichierRoutes.js` (création, détail, énoncé, copie d'un étudiant, note), tout derrière la variable d'environnement `DEVOIRS_FICHIER_ACTIFS` (503 sinon). Le détail renvoie `{ devoir, enonce, copies: [{ id_user, nom, prenom, fichier, rendu }] }`. La note sans fichier donne un rendu papier (`rendusFichier.js`, `noterCopie`). Date limite : à venir, un an au plus.
- **Serveur, projets** : `projetsFiliereRoutes.js` et `livrablesProjetsFiliereRoutes.js` (VSC-15). Création réservée à qui gère la filière (`droitsProjetsFiliere.js` : `planning.ecrire` ou `ResponsableFiliere`). Pas d'interrupteur. Pas de route de commentaire sur un livrable.
- **Téléphone, enseignant** : fiche de classe `app/classes/[classe].jsx` (Supports, Annonces, Élèves, Fil) ; dépôt avec progression `classes/depot.js` ; tuiles `navigation/rubriquesEnseignant.js`.
- **Téléphone, étudiant** (lecture seule pour ce lot) : `devoir/` (copie), `projets/lire.js` (lecture nettoyée d'un projet : jalons, rattachement, pièces). Je **réutilise** `projets/lire.js` et `projets/fichiers.js` en import, sans les modifier.
- **Référentiels** : `GET /filieres` et `GET /calendrier/annees` sont déjà lus par le téléphone ; cours et groupes d'une filière se lisent comme sur le site (`GET /cours?id_filiere=`, `GET /groupes?id_filiere=&id_annee=`), routes ouvertes à tout compte connecté (`coursRoutes.js:26`, `groupeRoutes.js:24`). La liste des enseignants (encadrant) demande `enseignants.lire` : l'encadrant reste au site.

## 3. Ce qui manque, et ce qui reste dehors

Fait ici : tout le § 1.

Reste dehors, avec sa raison :

- **Devoir quiz** (ClassQuiz, `DEVOIRS_ACTIFS`) : MOB-16 réponse 3 ne vise que le devoir fichier ; la passation de quiz est le lot L5.
- **Allumer les interrupteurs** : décision du chef (MOB-16 réponse 3 ; MOB-23 Q13 : « au lot 4, avec l'essai complet de COU-02 »). Le code est prêt derrière ; la bascule (`shared/fonctions.js` et la variable du serveur) n'est pas sur cette branche (question 1).
- **Commenter un livrable de projet**, **commenter un support de TP ou de TD** (MOB-23 lot 4) : aucune route du serveur ne les sert. Il faudrait toucher `backend/` : hors périmètre (question 6).
- **Modifier ou retirer un projet, configurer les livrables, les équipes, l'encadrant, les pièces jointes du projet, attester un rendu papier de projet** : restent sur le site, comme la préparation longue (MOB-16 § 1).
- **Hors ligne** : rien ne s'écrit sans réseau (MOB-16 réponse 5).

## 4. Fichiers

| Fichier | Rôle |
|---|---|
| `mobile/src/enseignant/devoirs/api.js` (créé) | liste, détail, création, énoncé, lien d'une copie, note ; lecture nettoyée des réponses |
| `mobile/src/enseignant/devoirs/etats.js` (créé) | état d'une copie (Rendu, En retard, Rendu papier, Non rendu) ; validation de la note et de la date limite |
| `mobile/src/enseignant/devoirs/PartieDevoirs.jsx` (créé) | la partie « Devoirs » de la fiche de classe |
| `mobile/src/enseignant/devoirs/FormulaireDevoir.jsx` (créé) | titre, consigne, date limite, énoncé, confirmation |
| `mobile/src/enseignant/devoirs/Copies.jsx`, `NoterCopie.jsx` (créés) | la liste des copies ; la saisie de la note |
| `mobile/src/enseignant/devoirs/useEnvoiEnonce.js`, `fichiers.js`, `textes.js` (créés) | envoi de l'énoncé avec progression et « Arrêter » ; copie d'un étudiant téléchargée pour l'aperçu ; textes en français et en anglais |
| `mobile/src/formulaire/ChampDate.jsx` (existant, **repris sans changement**) | choix du jour, pour l'échéance d'un devoir et la date d'un jalon ; aucun sélecteur neuf n'est créé (question 4) |
| `mobile/src/enseignant/choixDate.js` (créé) | heures par demi-heure plus 23:59 (le défaut), et `verifierEcheance` : date exigée, à venir, à 365 jours au plus |
| `mobile/src/enseignant/projets/api.js`, `formulaire.js` (créés) | lecture, création, référentiels, rendus d'un jalon ; corps du projet |
| `mobile/src/enseignant/projets/FormulaireProjet.jsx`, `RendusJalon.jsx` (créés) | création ; livrables d'un jalon |
| `mobile/src/enseignant/projets/fichiers.js`, `textes.js` (créés) | livrable d'un étudiant téléchargé pour l'aperçu, puis morceau effacé ; textes en français et en anglais |
| `mobile/src/app/apercu.jsx` | sources `devoir-copie-etudiant` et `projet-rendu` (accord de la coordination du 25 déc.) |
| `mobile/src/app/classe-enseignant/devoir/[id].jsx` (créé) | fiche du devoir : énoncé, copies, note (chemin du plan parent) |
| `mobile/src/app/projets-enseignant/index.jsx`, `nouveau.jsx`, `[id].jsx` (créés) | liste, création, fiche et livrables ; à part de `app/projets/` (écrans de l'étudiant, non modifiés) |
| `mobile/src/app/classes/[classe].jsx` | **une ligne de partie et un rendu conditionnel** : hors de la liste de la fiche de mission (question 2) |
| `mobile/src/navigation/rubriquesEnseignant.js` | la tuile `projets` (ses seules lignes) |
| `mobile/src/i18n.js` | branche les deux `textes.js` ci-dessus (`app.devoirsEnseignant.*` et `app.projetsEnseignant.*`) |
| `mobile/__tests__/devoirs-enseignant.test.js`, `devoirs-enseignant-eteint.test.js`, `devoirs-copies-enseignant.test.js`, `devoirs-copie-apercu.test.js`, `projets-enseignant.test.js`, `projets-rendu-apercu.test.js` (créés) | § 5 |
| `mobile/__tests__/classes-fil.test.js`, `rubriques-enseignant.test.js` | `PartieDevoirs` simulé ; liste des tuiles avec `projets` |
| `docs/plan/modules/MOB-application.md` | sa ligne ; fiche de session |

Chaque fichier reste sous 300 lignes, commentaire de rôle en tête.

## 5. Tests (Jest, `--runInBand`)

- **Devoirs** : interrupteur éteint, pas de partie « Devoirs » ; allumé (module simulé), la partie paraît ; création : corps envoyé (`type: "fichier"`, cours, groupe, date ISO), confirmation affichée avant l'envoi, reçu avec le groupe ; énoncé en échec après création : reçu partiel et « Joindre l'énoncé » ; date passée refusée avant l'envoi ; 503 `DEVOIRS_FICHIER_FERMES` : phrase d'indisponibilité ; états des copies (rendu, en retard, papier, non rendu) ; note : 0 et 20 acceptés, 20,5 et « abc » refusés, virgule acceptée ; phrase de publication visible avant le bouton ; étudiant sans copie noté (rendu papier) ; refus du serveur : saisie gardée.
- **Projets** : tuile présente ; « Créer un projet » caché sans responsabilité, visible avec ; corps de création (brouillon, cours ou projet annuel exclusifs, jalon dans l'année) ; refus 403 et 400 : saisie gardée ; rendus d'un jalon : filtre d'état et page suivante ; ouverture d'un rendu lien et d'un rendu fichier.
- Suite mobile complète verte ; lint selon `mobile/AGENTS.md`.

**Recette** sur l'émulateur, sous le verrou : serveur local avec `DEVOIRS_FICHIER_ACTIFS=true` et le drapeau du téléphone mis à `true` **dans le dossier de travail seulement, jamais commité** ; devoir créé, énoncé joint, une copie fictive rendue, une notée, un rendu papier noté ; un projet créé par un enseignant responsable fictif, rendus d'un jalon lus.

## 6. Questions (chacune avec sa proposition)

1. **Interrupteurs.** MOB-16 réponse 3 (18 déc.) les garde éteints au départ ; MOB-23 Q13 (23 déc.) dit de les allumer « au lot 4, avec l'essai complet de COU-02 ». La fiche de mission interdit de toucher `shared/fonctions.js`. *Proposition* : code derrière `DEVOIRS_FICHIER_ACTIFS`, rien allumé sur cette branche ; le chef décide de la bascule (drapeau et variable du serveur) après la recette, dans un commit à part.
2. **Fiche de classe.** La partie « Devoirs » se branche dans `mobile/src/app/classes/[classe].jsx` (l'écran), pas dans `mobile/src/classes/` que vise la fiche. *Proposition* : m'autoriser ces seules lignes (une partie conditionnelle et son rendu, environ 5 lignes), avec l'accord de la mission L2 qui touche aussi la fiche de classe ; la coordination règle l'ordre de fusion.
3. **Emplacement des écrans de projet.** *Proposition* : `app/projets-enseignant/` (liste, création, fiche), séparé de `app/projets/` et `app/projet/` (étudiant), et une tuile « Projets » dans « Enseigner ».
4. **Choix de la date.** Le téléphone n'a pas de sélecteur de date ; en ajouter un (`@react-native-community/datetimepicker`) est une dépendance native qui demande un nouveau build. *Proposition* : un choix maison sans dépendance : le jour (aujourd'hui à +60 jours en défilement, plus loin par saisie « JJ/MM/AAAA ») et l'heure (liste par demi-heure, 23 h 59 par défaut) ; même composant pour la date d'un jalon (sans heure).
5. **Publier un projet depuis le téléphone ?** Publier le rend visible aux étudiants des groupes. *Proposition* : le téléphone crée en **brouillon** et propose aussi « Publier », avec la phrase « Les étudiants des groupes choisis verront ce projet et ses jalons. » avant l'appui, et seulement s'il a au moins un groupe et un jalon (règle du serveur).
6. **« Commenter » (MOB-23 Q9, lot 4)** pour les livrables de projet et les supports de TP ou de TD : pas de route. *Proposition* : hors de ce lot ; le noter au module comme reste de MOB-23 lot 4, et le remonter au chef comme fonction du serveur à concevoir.
7. **Fichier de la copie.** *Proposition* : « Ouvrir la copie » télécharge après affichage du poids et ouvre avec le lecteur du téléphone (comme les supports de l'étudiant), sans aperçu dans l'application.
8. **Ordre du code.** *Proposition* : 5a, puis 5b, puis les projets, un commit par étape, pour que la coordination puisse relire et pousser les devoirs seuls si l'échéance du jour presse.

## 7. Retour arrière

Les écrans sont nouveaux ; la fiche de classe ne change que derrière le drapeau éteint. Revenir sur le commit suffit ; les données créées restent lisibles sur le site.
