# MOB-24 · Mes cours et la page d'un cours, refaits — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), avec COU pour les séances et VSC pour les projets |
| Branche | `etude/mob-24-page-du-cours` (ce plan) ; une branche par lot ensuite |
| Rédigé par | coordination de Cursor (session Claude), le 2026-12-26, après l'essai du chef sur son iPhone |
| Maquette | [maquette.html](mob-24/maquette.html), [image](mob-24/maquette.png) |
| Migration | une, au lot B ; numéro à réserver auprès de la coordination de VS Code (0135 si libre) |
| **Validé** | par le chef (Claude20022002), le 2026-12-26 : « Oui les propositions », les sept questions du § 3 comme proposé, migration comprise |

## 1. Objet et critère de « terminé »

Demande du chef du 26 décembre : retirer les points devant les cours et les boutons « Flux, Supports, À propos » ; écrire Pr, Dr, Mme devant le nom des enseignants ; montrer l'enseignant dans le cours (photo, biographie) ; puis les séances et leurs objectifs ; puis les supports rangés en CM, TD, TP et projet ; puis les dépôts. Même jour : distinguer les projets, ou les mettre tous dans l'application Projets.

C'est terminé quand :

- « Mes cours » montre la date de la prochaine séance à la place du point, et n'écrit plus « 0 support » ;
- la page d'un cours se lit en défilant, sans onglet : prochaine séance, enseignant, séances, supports, à rendre, annonces ;
- la photo que l'enseignant a choisi de montrer s'affiche ;
- le titre choisi par l'enseignant précède son nom dans les écrans du cours ;
- chaque séance écrite par l'enseignant montre son titre, son objectif et sa nature ;
- les supports se lisent par nature, puis par séance ;
- un projet se dépose à un seul endroit, sa fiche, ouverte depuis « Projets » ou depuis le cours ;
- une partie vide ne s'affiche pas ;
- les tests du § 8 passent, et le chef a vu les écrans sur son iPhone.

## 2. Ce qui existe

- **Photo.** Le serveur envoie `avatar_url` quand l'enseignant a coché la case (`backend/services/enseignants/fiche.js`, `photoPublique`). `mobile/src/cours/CarteEnseignant.jsx` n'affiche que les initiales. C'est un oubli de MOB-22.
- **Biographie.** Le champ `presentation` (600 caractères) existe. Il est caché dans l'onglet « À propos ».
- **Titre.** `Enseignants.grade` est un texte libre rempli par l'administration (« Professeur », « Vacataire »). Il ne convient pas devant un nom. Aucune civilité n'est enregistrée.
- **Séances d'un module.** `SectionsCours` range déjà les supports d'une classe par section, avec un titre et un ordre. Il lui manque un objectif et une nature. Le serveur cache à l'étudiant une section sans support (`backend/services/cours/sections.js`, `lireEspace`).
- **Nature.** `TYPES_COMPOSANTE` vaut déjà `CM`, `TD`, `TP`, `Projet` (`backend/config/referentiel.js`). Les supports sont rangés aujourd'hui par format : documents, liens, vidéos.
- **Devoirs avec fichier.** Le dépôt d'une copie existe des deux côtés (COU-02, `mobile/src/devoir/`, MOB-16 lots 5a et 5b). Il est éteint par `DEVOIRS_FICHIER_ACTIFS`.
- **Projets.** `ProjetsFiliere` porte soit `id_cours`, soit `nom_projet_annuel`. La liste du téléphone les mélange, et la page du cours n'en parle pas.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Où vont les projets ? | Tous dans « Projets », en deux groupes : « Projets de vos cours » et « Projets de l'année ». Le cours garde une ligne qui ouvre la même fiche. | oui, comme proposé (26 déc.) | A |
| 2 | La disposition de la maquette convient-elle ? | Oui, sans onglet, dans l'ordre demandé. | oui, comme proposé (26 déc.) | A |
| 3 | Quels titres, et qui les choisit ? | M., Mme, Dr, Pr, PhD, un seul à la fois. L'enseignant le choisit dans sa fiche. Sans choix, le nom s'affiche seul. Le titre n'est jamais deviné. | oui, comme proposé (26 déc.) | B |
| 4 | Qui écrit les séances et leurs objectifs ? | L'enseignant, une fois par module, sur le site ou le téléphone, avec une copie vers ses autres groupes. Une phrase par objectif, 300 caractères au plus. | oui, comme proposé (26 déc.) | B |
| 5 | La migration du § 6 ? | D'accord : quatre colonnes facultatives, aucune donnée modifiée. | oui, comme proposé (26 déc.) | B |
| 6 | Quand ouvrir le dépôt des comptes rendus de TP et de TD ? | Après la recette R2, par l'interrupteur `DEVOIRS_FICHIER_ACTIFS`. | oui, comme proposé (26 déc.) | D |
| 7 | Une bibliothèque de composants ? | Aucune nouvelle. Voir § 4.4. | oui, comme proposé (26 déc.) | A |

## 4. Solution

### 4.1 Mes cours

- Les cours sont triés par prochaine séance. Un cours sans séance va sous « Sans séance prévue ».
- La date remplace le point. Elle dit quand on revoit ce cours.
- Une ligne : nom du cours, enseignant avec son titre, heure et salle, puis au plus une nouveauté (« 2 nouveaux supports » ou « Compte rendu à rendre le 4 janv. »). L'échéance passe avant les supports.

### 4.2 Page d'un cours

| Partie | Contenu | Au toucher |
|---|---|---|
| Prochaine séance | jour, heure, salle | la fiche de la séance |
| Votre prof | photo ou initiales, titre et nom, trois lignes de biographie ; une ligne par enseignant s'ils sont plusieurs | la fiche complète : biographie, Écrire, LinkedIn, Site, CV, bureau, réception |
| Séances | numéro, titre, objectif, nature ; trois lignes, puis « Voir les 12 séances » | les supports de cette séance, s'il y en a |
| Supports | une ligne par nature qui contient un document, avec le nombre | la liste de cette nature, par séance |
| À rendre | comptes rendus de TP et de TD, puis le projet du cours | la fiche du devoir ou celle du projet |
| Annonces | les deux dernières du cours | l'annonce |

- Les questions et les sondages ouverts gardent leur place, sous la prochaine séance, seulement quand il y en a.
- Le Flux disparaît : ses supports sont marqués « Nouveau » dans Supports, ses annonces ont leur partie. Un lien de notification avec `partie=flux`, `supports`, `questions` ou `aPropos` ouvre la page à la bonne hauteur.
- « Votre prof » et « Bureau et réception » évitent d'accorder un mot au genre d'une personne que l'application ne connaît pas.

### 4.3 Projets et devoirs

```mermaid
flowchart LR
    PC[Projet rattaché à un cours] --> A[Application Projets : Projets de vos cours]
    PA[Projet annuel] --> B[Application Projets : Projets de l'année]
    A --> F[Fiche du projet, seul lieu de dépôt]
    B --> F
    C[Page du cours : une ligne] --> F
    T[Compte rendu de TP ou de TD] --> D[Page du cours, À rendre] --> G[Fiche du devoir]
```

Les documents d'un projet restent dans la fiche du projet. La partie Supports montre donc CM, TD, TP, et « Autres documents » pour ce que l'enseignant n'a pas classé. Une ligne « Projet » n'y paraît que si l'enseignant a donné cette nature à une séance.

### 4.4 Composants

Le téléphone a déjà NativeWind, Reanimated, Gesture Handler, Paper et Lucide. Ils suffisent pour ces écrans.

- **HeroUI Native** demande Uniwind et Tailwind 4 : il faudrait remplacer NativeWind dans toute l'application. Écarté.
- **React Native Reusables** suit NativeWind 4 et se copie dans le dépôt. À reprendre plus tard pour un composant précis, sous l'accord du chef si une dépendance s'ajoute.

Mouvement : appui à 97 %, ouverture de « Voir les 12 séances » en fondu de 200 ms, rien quand le mouvement réduit est demandé. L'image de l'enseignant ne bouge pas.

### 4.5 Textes (passés au skill unslop)

« Mes cours », « Sans séance prévue », « Prochaine séance », « Votre prof », « Voir sa fiche », « Séances », « Voir les {{nombre}} séances », « Supports », « Cours magistraux (CM) », « Travaux dirigés (TD) », « Travaux pratiques (TP) », « Autres documents », « À rendre », « Déposer », « Annonces », « Biographie », « Bureau et réception », « Projets de vos cours », « Projets de l'année ».

Cours encore vide : « Votre enseignant n'a encore rien partagé dans ce cours. » Une seule phrase remplace les messages vides de chaque onglet.

## 5. Lots et fichiers

| Lot | Contenu | Serveur | Dépend de |
|---|---|---|---|
| **A** | Mes cours, page du cours, fiche de l'enseignant avec photo, deux groupes dans Projets, projet du cours | aucun changement | visa des questions 1, 2, 7 |
| **B** | migration, titre, objectif et nature lus et écrits, filtre `cours` de la liste des projets | oui | visa des questions 3, 4, 5 |
| **C** | saisie par l'enseignant : titre dans sa fiche, séances et natures dans sa classe, copie vers ses groupes ; site et téléphone | non | B |
| **D** | natures et séances sur la page de l'étudiant ; comptes rendus dans « À rendre » | non | B, puis question 6 pour l'interrupteur |

Avant le lot B, les supports restent rangés par section, sans nature inventée d'après leur titre.

| Fichier | Lot | Rôle |
|---|---|---|
| `mobile/src/app/cours/index.jsx`, `mobile/src/cours/CarteCours.jsx` | A | liste triée, date, nouveauté |
| `mobile/src/app/cours/[classe].jsx` | A | assemble les parties |
| `mobile/src/app/cours/enseignant/[id].jsx` (créé) | A | fiche complète |
| `mobile/src/app/cours/supports/[nature].jsx` (créé) | A, D | liste d'une nature |
| `mobile/src/cours/BlocProchaine.jsx`, `BlocEnseignant.jsx`, `BlocSeances.jsx`, `BlocSupports.jsx`, `BlocARendre.jsx`, `BlocAnnonces.jsx` (créés) | A, D | une partie par fichier |
| `mobile/src/cours/Parties.jsx`, `PartieFlux.jsx`, `PartieAPropos.jsx`, `EnteteCours.jsx` | A | retirés s'ils n'ont plus d'usage ; `LigneFlux.jsx` reste au Fil de l'enseignant |
| `mobile/src/app/projets/index.jsx`, `mobile/src/projets/lire.js`, `textes.js` | A | deux groupes |
| `backend/services/cours/sections.js`, `backend/services/enseignants/fiche.js`, `backend/services/cours/supports.js`, services des devoirs et des projets | B | lecture et écriture des colonnes |
| `frontend/src/components/espaceCours/SectionCours.jsx`, `SaisieDialog.jsx`, `frontend/src/components/parametres/FicheEnseignant.jsx` | C | saisie sur le site |
| `mobile/src/app/compte/fiche-enseignant.jsx`, `mobile/src/classes/PartieSupportsEnseignant.jsx` | C | saisie sur le téléphone |

COU-15 (envois programmés) touche aussi `SupportsCours` et la classe de l'enseignant : le lot C et COU-15 ne se codent pas en même temps.

## 6. Données et migration

| Table | Colonne | Type |
|---|---|---|
| `FicheEnseignant` | `titre` | VARCHAR(10), nul permis ; `M.`, `Mme`, `Dr`, `Pr`, `PhD` |
| `SectionsCours` | `nature` | VARCHAR(10), nul permis ; valeurs de `TYPES_COMPOSANTE` |
| `SectionsCours` | `objectif` | VARCHAR(300), nul permis |
| `Devoirs` | `nature` | VARCHAR(10), nul permis ; `TD` ou `TP` |

La migration ajoute des colonnes vides, ne modifie aucune ligne et a son `down`. Les anciennes versions de l'application ignorent ces champs. Une section avec un objectif devient visible à l'étudiant même sans support ; les dates d'ouverture restent respectées.

COU-13 (cahier de textes) dira plus tard ce qui a été fait à chaque date. Il pourra se rattacher à ces séances. Ce plan n'affiche donc pas « séance faite ».

## 7. Sécurité, isolation et exigences produit

- **Droits.** Écrire une séance passe par `sectionGeree`, comme aujourd'hui. La copie vers d'autres groupes vérifie chaque groupe avec `classeAutorisee` et `gerer`. Le titre s'écrit par `PUT /moi/fiche-enseignant`, sur son propre compte.
- **Photo.** Elle reste soumise à la case « Montrer ma photo à mes étudiants », décochée par défaut (MOB-22, Q9).
- **Données personnelles.** Le titre complète le traitement T-25 du registre et s'efface avec la fiche. « Mme » et « M. » disent un genre : le champ est facultatif.
- **Textes libres.** L'objectif s'affiche brut et refuse le HTML, comme la présentation.

## 7 bis. Ce que disent les études

| Ligne | Appliquée ou écartée | Comment |
|---|---|---|
| N3, R10 (poids avant un téléchargement) | appliquée | le poids reste sur chaque support |
| M10 (menus qui submergent) | appliquée | quatre onglets en moins, une partie vide ne s'affiche pas |

Public : le supérieur d'abord. CM, TD et TP viennent du référentiel ; une école qui ne les emploie pas laisse la nature vide.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | la même information se lit sur le site ; un rendu papier se note sans fichier (COU-02) | parcours existants |
| **B. Connexion lente ou coupée** | la page se lit depuis la copie, avec son heure ; un dépôt demande le réseau ; la photo pèse 40 Ko au plus | test hors ligne |
| **C. Ordinateur et projecteur, ou rien** | sans objet : écran personnel de l'étudiant | |

## 8. Tests

- Mes cours : tri par prochaine séance, cours sans séance, échéance avant supports, aucun « 0 support ».
- Page : ordre des parties, partie vide absente, deux enseignants, copie hors ligne, chaque ancienne valeur de `partie`.
- Régression : la photo reçue s'affiche ; sans photo, les initiales.
- Projets : un projet de cours et un projet annuel vont chacun dans leur groupe ; la ligne du cours ouvre la même fiche.
- Serveur : titre hors liste refusé ; nature hors liste refusée ; objectif de 301 caractères refusé ; copie vers un groupe étranger refusée ; section avec objectif et sans support visible ; section fermée invisible ; migration aller et retour.
- Accessibilité : 320 dp, texte à 200 %, droite à gauche, contraste AA en clair et en sombre, ordre de lecture TalkBack et VoiceOver.
- Les sept suites de règles d'interface et la grille du § 9 de `regles-interface.md`.

## 9. Retour arrière

Le lot A se retire en revenant sur son commit. Les colonnes du lot B sont facultatives : l'ancien code continue de marcher avec elles.

## Avenant du 27 déc. : les devoirs dans « À rendre » (lot D1)

Demande du chef (27 déc.) : dans « Mes cours », l'étudiant accède aux supports du prof et rend ses comptes rendus. Le lot D est coupé en deux : **D1** (ici) montre les devoirs avec fichier sans leur nature ; **D2** ajoutera TD et TP après le lot B. Taille S, sans migration, sans droit nouveau.

**Constat.** « À rendre » ne montre que les projets. Et un cours n'entre dans « Mes cours » que par une séance publiée, un support ou des questions : un devoir donné dans une classe sans emploi du temps publié reste introuvable.

| Où | Ce qui change |
|---|---|
| Page du cours, « À rendre » | les devoirs du cours avant les projets : d'abord ceux à rendre, du plus proche au plus lointain, puis ceux déjà rendus. Au toucher : la fiche du devoir, seul lieu de dépôt. |
| Ligne d'un devoir | « À rendre le lun. 4 janv., 23 h 59 » ; date passée : « En retard, à rendre depuis le … » (le serveur accepte encore la copie) ; « Rendu », « Rendu en retard », puis « Rendu, note : 15/20 ». |
| Liste Mes cours | « À rendre le 4 janv. » pour le devoir le plus proche ; il passe avant les supports nouveaux (règle déjà validée). |
| `GET /etudiant/cours` | un devoir visible par l'étudiant ajoute son cours à la liste, avec l'enseignant qui l'a donné. Même règle de visibilité que `GET /devoirs/fichiers`. |

- **Interrupteur.** Rien ne change tant que `DEVOIRS_FICHIER_ACTIFS` est éteint, sur le téléphone comme sur le serveur : ni lecture, ni ligne.
- **Hors ligne ou lecture en échec.** Les devoirs de la dernière copie restent affichés : une échéance ne disparaît pas sur une coupure.
- **Hors du lot.** La fiche et le CV de l'enseignant gardent leur règle d'accès.
- **Tests.** Serveur : cours ajouté par un devoir, une seule carte, interrupteur éteint, devoir d'une autre classe. Téléphone : ordre, phrases, ouverture, priorité de l'échéance, copie gardée, interrupteur éteint.

## Avenant du 28 déc. : plan court des lots B et C, sur `main` à c003fa528

`main` a beaucoup changé depuis le 26 décembre : #723 (COU-16, lot 1) a pris une partie du lot B. Cet avenant dit ce qui existe, ce qui reste et dans quels fichiers.

| | |
|---|---|
| Branches | `feat/mob-24-b-titre`, `feat/mob-24-c-saisie`, puis `feat/mob-24-d-copie-sections` (copie et mot « Section ») |
| Taille | B : S ; C : M |
| Migration | aucune |
| **Visa du lot B** | titre et filtre `cours` : visés par la coordination de Cursor le 28 déc. 2026, code à son signal. Copie : route acceptée, sortie de ce lot sur sa propre branche |
| **Visa du lot C** | saisie du titre, de la nature et de l'objectif : autorisée par la coordination de Cursor le 28 déc. 2026, après la fusion du lot 3 de COU-16 (#725), avec les mots actuels de chaque écran |
| **Visa de la copie** | demandée par la coordination le 28 déc. 2026, après les réponses aux questions 8 à 10 ; question 11 répondue le soir même |

### Ce qui existe

| Élément | État sur `main` | Où |
|---|---|---|
| Colonne `FicheEnseignant.titre` | créée, ni lue ni écrite | `backend/migrations/0135-themes-devoirs-seances.js:6`, `backend/models/FicheEnseignant.js:8` |
| Nature et objectif d'une section | lus, écrits et contrôlés par le serveur | `backend/services/cours/sections.js:27-42`, `:81`, `:85`, `:99` |
| Section avec un objectif et sans support, visible à l'étudiant | fait | `backend/services/cours/sections.js:80` |
| Affichage du titre sur le téléphone | prêt : `nomDe` écrit le titre dès que le serveur l'envoie | `mobile/src/cours/ficheCours.js:8` |
| Affichage de la nature et de l'objectif sur le téléphone | dans COU-16, lot 2 (#724) | `mobile/src/cours/OngletTravaux.jsx` de sa branche |
| Filtre `cours` de la liste des projets | **manque** : la page du cours lit 100 projets et trie elle-même | `backend/routes/projetsFiliereRoutes.js:61-65`, `mobile/src/cours/chargerCours.js:21-22` |
| Copie vers les autres groupes | **manque** : aucune route | |
| Saisie du titre, de la nature et de l'objectif | **manque** sur le site et sur le téléphone | |

### Différences avec le plan du 26 décembre

| Différence | Qui décide |
|---|---|
| `Devoirs.nature` est retirée : le thème la remplace | déjà validé par le chef (COU-16, § 6) |
| La copie demande une route du serveur, absente du tableau du § 5. Elle entre dans le lot B, le lot C reste sans serveur | coordination |
| Les règles de la copie ne sont pas écrites au § 3 | **chef**, questions 8 et 9 |
| Le plan dit « séance », le site et le téléphone disent « section », le formulaire du devoir dit « Thème » | **chef**, question 10 |

### Questions au chef

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 8 | Un autre groupe a déjà une section du même titre. Que fait la copie ? | Elle remplit sa nature et son objectif s'ils sont vides, et ne remplace jamais un texte déjà écrit. Une section absente est créée à la fin. | oui, comme proposé (« Je valide tes propositions », 28 déc., transmis par la coordination) | copie |
| 9 | Que copie-t-on ? | Toutes les sections de la classe en une fois : titre, nature, objectif, état masqué et dates d'ouverture. Ni support ni devoir. Sans l'état et les dates, une section cachée ici s'ouvrirait ailleurs. | oui, comme proposé (« Je valide tes propositions », 28 déc., transmis par la coordination) | copie |
| 10 | Quel mot lit le prof ? | « Section », partout, y compris dans le formulaire du devoir. « Séance » reste le mot de l'emploi du temps. | oui, comme proposé (« Je valide tes propositions », 28 déc., transmis par la coordination) | copie |
| 11 | Une section masquée ou pas encore ouverte ici a le même titre qu'une section que les étudiants de l'autre groupe voient déjà. La copie remplit-elle son objectif ? | Non : elle la laisse telle quelle, et la phrase de fin le dit. | oui, comme proposé (« Oui à tout », 28 déc. au soir, transmis par la coordination) | copie |

### Lot B, serveur

- **Titre.** `PUT /moi/fiche-enseignant` accepte `titre` : `M.`, `Mme`, `Dr`, `Pr`, `PhD` ; vide ou `null` le retire ; toute autre valeur est refusée (400). Un ancien téléphone qui n'envoie pas `titre` ne l'efface pas. `Enseignants.grade` n'est jamais lu.
- **Lecture.** Le titre accompagne le nom du prof dans les réponses que l'étudiant lit pour un cours : liste des cours, fiche, auteur d'un support, d'un devoir ou d'une annonce, réponse à une question. Sans titre, la réponse ne change pas. Il vient par jointure, dans la requête qui charge déjà le nom : aucune requête de plus. Un compte désactivé garde son nom là où il s'affichait déjà, sans titre. La liste des annonces envoyées, lue par l'administration, ne montre pas le titre.
- **Copie.** `POST /classes/:idCours/:idGroupe/sections/copie`, corps `{ groupes: [id] }`, 10 groupes au plus, comme COU-15. `classeAutorisee` avec `gerer` pour la classe de départ et pour chaque groupe. Tout ou rien : un groupe refusé (404) n'écrit rien. Les titres se comparent sans tenir compte des majuscules ni des espaces de bord. Copier deux fois ne crée aucun doublon. Une section que les étudiants ne voient pas ici (masquée, pas encore ouverte ou déjà fermée) ne complète pas une section du même titre qu'ils voient dans l'autre groupe : la réponse la compte dans `laissees` (question 11). La règle tient dans `champsACompleter`.
- **Projets.** `GET /projets-filiere?cours=<id>` ajoute une condition à la règle de visibilité et ne la remplace pas. Une valeur invalide est refusée (400).
- **Entrées strictes** (règle du chef du 28 déc.). Titre et `cours` : type et valeur contrôlés avant toute lecture en base. Un champ inconnu de la fiche reste ignoré, comme avant, pour les applications installées. La route de copie, neuve, refusera tout champ inconnu.

| Fichier | Rôle | Taille |
|---|---|---|
| `shared/titresEnseignant.js` (créé) | les cinq valeurs admises, communes au serveur, au site et au téléphone | 5 l. |
| `backend/services/enseignants/titres.js` (créé) | jointure et vue d'un compte avec son titre | 25 l. |
| `backend/services/enseignants/fiche.js` | titre écrit, relu et montré à l'étudiant | 136 → 150 l. |
| `backend/services/cours/supports.js` | titre dans « Mes cours » | 297 l. : reste sous 300 |
| `backend/services/cours/sections.js` | titre de l'auteur d'un support | 143 → 150 l. |
| `backend/services/devoirs/listeFichier.js`, `backend/services/annonces/lecture.js`, `backend/services/cours/questions/lecture.js` | titre de l'auteur | quelques lignes |
| `backend/services/cours/copieSections.js` (créé) | copie vers les autres groupes | 90 l. |
| `backend/routes/espaceCoursRoutes.js` | route de la copie | 174 → 180 l. |
| `backend/routes/projetsFiliereRoutes.js`, `backend/services/vieScolaire/projetsFiliere.js` | filtre `cours` | quelques lignes |
| `docs/conformite/registre-traitements.md` | titre ajouté aux données de T-25 | 1 l. |

**Conflits.** Aucun de ces fichiers n'est touché par #724, #710 ou #709, lus le 28 décembre. COU-16, lot 3, n'a pas encore de commit ; son prompt lui interdit le serveur. COU-15 touchera `supports.js`, `sections.js`, `annonces/lecture.js` et `espaceCoursRoutes.js` : pas en même temps que le lot B non plus. Si un test des habilitations oblige à déclarer la nouvelle route dans `backend/tests/habilitations/routesDeclarees/adaptateurs.js`, que #709 modifie aussi, la coordination est prévenue avant.

**Tests.**

- Titre : chaque valeur admise, valeur hors liste, retrait, champ absent qui ne l'efface pas, compte qui n'est pas enseignant refusé. Il est absent des réponses quand le prof n'a rien choisi, même si `grade` est rempli. Il disparaît avec la fiche à l'anonymisation.
- Confidentialité et coût : l'étudiant ne reçoit aucun nom ni titre d'un prof en plus de ceux qu'il lit déjà ; les titres d'une liste se lisent en une seule requête, quel que soit le nombre de profs.
- Copie : groupe étranger refusé et rien d'écrit, y compris dans les groupes permis ; section créée, complétée, laissée telle quelle ; section masquée, pas encore ouverte ou déjà fermée ici, face à une section visible ou cachée ailleurs ; seconde copie sans doublon ; section masquée ou à venir toujours cachée à l'étudiant de l'autre groupe ; onze groupes refusés.
- Projets : filtre exact, projet d'un autre étudiant toujours invisible, valeur invalide.
- Suites à relancer : `ficheEnseignant`, `devoirsThemes`, `desactivation`, `routes.cours`, `espaceCoursNatif`, `mesCoursEmploiDuTemps`, `annoncesDuCours` et celles des projets de filière.

### Lot C, saisie par le prof

Commence après la fusion du lot 3 de COU-16, jamais en même temps que COU-15. La liste des fichiers ci-dessous a été refaite sur le code du 28 décembre, après #725. La copie vers les autres groupes a sa propre branche, posée sur ce lot.

| Action | Site | Téléphone |
|---|---|---|
| Choisir son titre | Paramètres, carte de la fiche, premier champ ; l'aperçu montre « Dr » devant le nom | Compte, fiche, premier champ |
| Écrire titre, nature et objectif | menu de la section : « Modifier » **remplace** « Renommer » ; mêmes champs dans « Nouvelle section » | le crayon « Modifier la section », dans l'en-tête, ouvre une feuille |
| Créer une section | bouton actuel, inchangé | « Section » dans le menu du bouton « Ajouter », à côté de « Fichier » et « Lien » |
| Copier vers ses autres groupes | sous la dernière section, à côté de « Nouvelle section » ; caché si le prof n'a pas d'autre groupe dans ce module | sous la liste des sections, même règle |

Les groupes proposés viennent de `GET /enseignants/mes-classes`, filtrés sur le module. Le prof en coche dix au plus. Après la copie, une phrase dit combien de sections ont été créées et complétées, et combien sont laissées telles quelles, s'il y en a. Un refus garde la saisie. Les titres (« Dr », « Mme ») s'écrivent de la même façon dans les trois langues.

| Fichier | Rôle |
|---|---|
| `shared/cours/section.js` (créé) | natures, longueurs et corps envoyé, communs au site et au téléphone |
| `frontend/src/components/parametres/ficheEnseignant.js`, `FicheEnseignant.jsx`, `ApercuFiche.jsx` | titre |
| `frontend/src/components/espaceCours/champsSection.js` (créé) | les trois champs d'une section |
| `frontend/src/components/espaceCours/SaisieDialog.jsx` | champ à choix, champ sur plusieurs lignes, compteur |
| `frontend/src/components/espaceCours/SectionCours.jsx` | nature et objectif affichés, « Modifier » |
| `frontend/src/hooks/useEspaceCours.js` (168 l.), `frontend/src/services/espaceCours.js` | actions |
| `frontend/src/i18n/` : `fr.js`, `en.js`, `ficheEnseignant.*.js` | textes, là où sont déjà ceux de ces écrans |
| `mobile/src/compte/ficheEnseignant.js`, `ficheTextes.js`, `mobile/src/app/compte/fiche-enseignant.jsx` | titre, avec `formulaire/Choix.jsx` |
| `mobile/src/enseignant/supports/FeuilleSection.jsx` (créé) | saisie d'une section |
| `mobile/src/enseignant/supports/ListeSupports.jsx`, `mobile/src/classes/PartieSupportsEnseignant.jsx` (198 l.), `api.js`, `textes.js` | ouverture de la feuille, appels, textes ; le bouton « Ajouter un support » devient « Ajouter » |
| `mobile/src/cours/chargerCours.js`, `mobile/src/projets/api.js` | projets lus avec le filtre `cours` |
| copie, serveur : `backend/services/cours/copieSections.js` (créé), `backend/routes/espaceCoursRoutes.js` | règles et route |
| copie, site : `frontend/src/components/espaceCours/CopieSections.jsx` (créé), `frontend/src/pages/EspaceClasse.jsx`, `frontend/src/services/espaceCours.js` | bouton et choix des groupes |
| copie, téléphone : `mobile/src/enseignant/supports/CopieSections.jsx` (créé), `PartieSupportsEnseignant.jsx`, `api.js`, `textes.js` | bouton et feuille |
| mot « Section » : `frontend/src/i18n/devoirsFichier.*.js`, aide de `fr.js` et `en.js`, `mobile/src/enseignant/devoirs/textes.js`, `backend/services/devoirs/themes.js` | « Thème » devient « Section » pour le prof et l'étudiant |

**Tests.** Site : fiche avec et sans titre, section modifiée puis relue, copie, clavier, axe-core, 320 px, texte à 200 % ; parcours `espaceCours`. Téléphone : fiche, feuille d'une section, « Ajouter » reste le seul bouton d'ajout, copie, hors ligne. Partout : français, anglais, arabe de droite à gauche, clair et sombre.

**Retour arrière.** Chaque lot se retire en revenant sur son commit. Un titre déjà écrit reste en base et n'est plus lu.
