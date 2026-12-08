# UIX-14 · Une grille d'applications façon Odoo, un petit tableau de bord par application — conception

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) (fonction UIX-14, « écrans de chaque rôle », numéro donné par le coordinateur le 6 déc.) |
| Branche | `feat/uix-14-modules-applications`, depuis `origin/main` (`e3a27aa0`) |
| Dossier | `..\travaux-planner\uix-14-modules-applications` |
| Rédigé par | Claude Code (Sonnet 5.5), le 8 décembre 2026, **refait le même jour après correction du chef** (les tuiles sont des applications, pas des rôles) |
| Taille | L |
| **Validé** | **partiellement** : l'étude des noms (§ 4.2) et l'avis sur le tableau de bord sont **validés par le chef le 8 déc.** Le plan refait **reste à valider** : choix de produit, il remonte au chef |
| Dépend de | ADM-01 lot d (rôles et navigation) et, pour « ce que l'école possède », VEN-01 (registre des modules). **Aucun code avant eux**, sauf les quatre renvois (§ 4.5, étape 2) |

## 1. Ce que veut le chef (8 déc.)

Le modèle est celui d'Odoo : après la connexion, **une grille d'applications** ; un clic ouvre **l'espace de cette application seule**, avec son menu et **son propre petit tableau de bord**, qui ne concerne qu'elle.

- **Les tuiles sont les applications (modules) de l'école**, celles que le [site vitrine](../../../vitrine/src/donnees/modules.js) a déjà conçues. Les **rôles** (administration système, direction, scolarité…) ne sont **pas** des applications : ils décident **qui voit quoi**.
- **Administrateur système** : voit **toutes** les applications que l'école possède.
- **Tout autre rôle** (enseignant, planification…) : voit seulement celles **mises à sa disposition** et avec lesquelles il travaille. Exemple de l'enseignant : un accueil avec ses classes et groupes (ceux où il donne cours), une tuile pour ses disponibilités, un espace pour saisir les notes, etc.
- **Quiz et jeux** : des **actions** dans l'application de l'enseignant, pas une tuile pour lui. **Bibliothèque** : une tuile pour ceux qui s'en servent.
- **Emploi du temps** (« Planner ») : l'application qui génère et gère les emplois du temps ; son **studio** prend l'apparence et les fonctions des captures du chef (§ 4.6).

**Terminé** quand : (1) après la connexion, chaque compte voit la grille de **ses** applications, jamais un tableau de bord seul ; (2) l'administrateur système voit toutes les applications de l'école, les autres rôles celles qui leur sont données ; (3) une application ouvre un espace qui ne montre que ses rubriques, d'abord son petit tableau de bord, avec retour à la grille en un geste ; (4) aucun renvoi ne ramène un utilisateur connecté au tableau de bord ; (5) droits inchangés : le filtre est ergonomique, le serveur reste l'autorité ; (6) RI-01 à RI-59 respectées, axe-core sans violation, 390 et 1440 px, clair et sombre, français et anglais.

## 2. Ce qui existe

**La grille existe déjà** (UIX-01a, UIX-09, UIX-11-accueil-admin) : `pages/Applications.jsx`, `components/applications/`, et `Connexion.jsx:52` envoie à `/applications`. Ce qui ne va pas :

| Constat | Preuve |
|---|---|
| Quatre renvois ramènent au tableau de bord : premier mot de passe, page Sécurité, sélecteur d'espaces « Planner », rôle refusé | `ChangerMotDePasse.jsx:25,42` ; `Securite.jsx:132` ; `SelecteurEspaces.jsx:38` ; `PrivateRoute.jsx:50` |
| Les 7 tuiles actuelles **ne sont pas** les applications du site : elles rangent les entrées du menu par thème (« Planning » en porte 12) | `components/applications/catalogue.js:2-10` |
| Le tableau de bord est une entrée du menu et un bouton de la barre, au lieu d'être la première page d'une application | `navigation.jsx:53` ; `DashboardLayout.jsx:152` |
| Le visa du 1er déc. garde deux liens permanents « Applications » et « Tableau de bord » : **remplacé** par ce plan | `uix-11-accueil-admin.md` |
| Le site vitrine a **17 modules vendables** (nom, catégorie, état « disponible » ou « bientôt », logo) et un socle inclus partout : établissement, personnes, web et mobile, sécurité | `vitrine/src/donnees/modules.js` ; `shared/icones/modules` |
| Cinq modules sont « disponibles » : emploi du temps, présences, espace de cours, quiz et jeux, annonces et messages. Les douze autres (frais et caisse, notes et évaluations…) sont « bientôt » | idem |
| ADM-01, § 4.5, a découpé des « applications » **par rôle** (Administration système, Direction, Scolarité…). **Le chef dit que ce sont des rôles.** Ce tableau est à reprendre comme **table des rôles → applications autorisées** ; il ne définit plus les tuiles | `adm-01-roles-habilitations.md:317-336` |
| Le studio de planification est conçu (EDT-09), ni validé ni codé | branches `etude/edt-09-studio-planification`, `etude/edt-ecrans-planificateur` |

**Corrections à mes deux réponses précédentes** : mes neuf tuiles, puis les douze « applications » d'ADM-01 présentées comme tuiles, étaient fausses.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Les tuiles sont les applications du site vitrine ; les rôles filtrent | oui | **oui (8 déc.)** |
| 2 | Quiz et jeux : actions dans l'application de l'enseignant, sans tuile pour lui | oui | **oui (8 déc.)** |
| 3 | Bibliothèque : une tuile, tous rôles qui s'en servent | oui | **oui (8 déc.)** |
| 4 | Tableau de bord : petit tableau **par application** ; l'ancien devient celui de l'emploi du temps | oui | **avis validé (8 déc.)** |
| 5 | Noms des tuiles : ceux du site vitrine | § 4.2 | **étude validée (8 déc.)** |
| 6 | Qui voit quoi : administrateur système = tout ce que l'école possède ; autre rôle = ce qui lui est donné | oui | **oui (8 déc.)** |
| 7 | Aucune tuile « bientôt » dans l'application ; seul le site la montre (UIX-09) | oui | reprise de UIX-09 |
| 8 | Captures du studio : pas dans le dépôt public | oui | **oui (8 déc.)** |
| 9 | Captures et vidéo de Whissy | Whissy les a mises sur sa branche `etude/analyse-ux-nos` (PR #447) : **une analyse écrite** de la démo vidéo (`docs/etude-marche/20-analyse-ux-nos.md`, faite d'après les miniatures de YouTube, sans la transcription), **aucun fichier vidéo ni capture** dans le dépôt. Les 52 captures du chef restent dans leur archive locale | **fait (chef, 8 déc.)** : à lire par l'agent du studio (§ 4.6) |
| 10 | Où vit « Mes classes et groupes » de l'enseignant : sur la grille, ou dans la première page de son application « Espace de cours » ? | dans la première page de l'application | **oui, comme proposé (chef, 8 déc.)** |
| 11 | Où vont filières, groupes, cours, enseignements, campus, salles, utilisateurs ? | dans le socle (« Établissement », « Personnes ») | **dans « Établissement » (chef, 8 déc.)**, avec une **étude de chaque terme important** : § 4.2 bis |
| 12 | Le tableau de ADM-01 (§ 4.5) est à réécrire en « rôle → applications autorisées » : plan du lot d, validé par le chef ; **le coordinateur le reprend**, je ne le modifie pas | transmettre au coordinateur | **transmettre (chef, 8 déc.)** : message prêt, § 12 |

## 4. Solution

### 4.1. Le parcours

```mermaid
flowchart LR
    C[Connexion] --> G[Grille : applications de l'école permises à mon rôle]
    G -->|clic sur une tuile| T[Petit tableau de bord de l'application]
    T --> R[Rubrique de l'application]
    R -->|menu à gauche| R
    T -->|Applications| G
    R -->|Applications| G
```

Un espace d'application montre : son nom, son menu (rubriques regroupées par thème, deux niveaux au plus, RI-12), **son petit tableau de bord en première page**, son contenu. Aucune rubrique d'une autre application. Le retour à la grille est un lien nommé, jamais une icône seule (RI-05).

### 4.2. Étude des noms (validée par le chef le 8 déc.)

La grille reprend **les noms du site vitrine** : une seule source (`i18n/<langue>/modules.json`), donc une seule orthographe pour la vente et pour l'application. Elle écarte les deux autres sources que j'avais proposées.

- **« Écoles » : écarté.** Un compte est dans une seule école ; le mot ferait croire qu'on en choisit une, et il se confond avec le sélecteur d'espaces.
- **« Planner » : écarté** comme nom de tuile : c'est le nom du produit, déjà dans la barre.
- **Les noms de rôle** (Administration système, Direction, Scolarité…) ne sont **jamais** des noms de tuile.
- **« Planification »** reste le mot du métier (générer, vérifier, ajuster, publier), utilisé dans le menu de l'application ; la **tuile** s'appelle **Emploi du temps**, comme sur le site.

| Tuile (nom du site) | État | Qui la voit (proposition, à confirmer au lot d d'ADM-01) |
|---|---|---|
| Emploi du temps | disponible | administrateur système, planification, direction, scolarité (reports), enseignant et étudiant (leur emploi du temps) |
| Présences | disponible | enseignant (l'appel), vie scolaire, administrateur système |
| Espace de cours | disponible | enseignant, étudiant, administrateur système ; **les actions Quiz et jeux sont ici** |
| Quiz et jeux | disponible | administrateur système seulement ; pour l'enseignant, ce sont des actions de l'Espace de cours (réponse 2) |
| Annonces et messages | disponible | tous les rôles qui écrivent ou lisent |
| Bibliothèque | externe (StudyLib) | tous les rôles qui s'en servent (réponse 3) |
| Vacataires et heures, Notes et évaluations, Inscriptions, Documents vérifiables, Stages, Frais et caisse, Formation et financeurs, Vie scolaire et familles, Paiements en ligne, Échanges avec l'État, Pilotage | bientôt | **rien n'est affiché** tant qu'ils n'existent pas (réponse 7) ; ils apparaissent dès qu'ils sont livrés **et** que l'école les possède |

### 4.2 bis. Étude des termes importants (demande du chef, 8 déc. ; à valider)

Un mot de l'interface est un engagement : il doit désigner **une chose**, partout, dans les deux langues. Voici ce que j'ai relevé dans le code (`i18n/fr.js`, `en.js`), le site (`vitrine/src/i18n`) et ADM-01.

| Terme | Ce que j'ai trouvé | Recommandation |
|---|---|---|
| **Établissement** (tuile du socle) | Même mot sur le site (`commun.json:74`) et dans le menu actuel (`fr.js:1184`). **En anglais, l'application dit « School »**, ce qui évoque le secondaire alors que le pilote est le supérieur | garder « Établissement » ; en anglais, **« Institution »** plutôt que « School » (à confirmer par le chef ; le site anglais est à relire) |
| **Personnes** | Idem site et application ; en anglais « People » | garder |
| **Scolarité** | **Deux sens.** Le menu actuel l'emploie pour filières, groupes, cours (`nav.academic`) ; ADM-01 en fait un **rôle** (inscriptions, étudiants) | le **réserver** au rôle et à l'application des inscriptions ; le groupe filières, groupes, cours devient **« Enseignements »**, mot déjà employé par le site (`fonctionnalites.json:10`), dans la tuile Établissement |
| **Emploi du temps / Planning / Planification** | **Trois mots** pour une même chose : « Emploi du temps » (site), « Planning » (menu), « Planification » (ADM-01, EDT) | **tuile et titre : « Emploi du temps »** ; « Planification » nomme le métier dans les textes d'aide ; **« Planning » disparaît** des intitulés au fil des écrans touchés |
| **Vue d'ensemble** (première page) | Remplace « Tableau de bord » et « Accueil ». Pour l'enseignant et l'étudiant, le menu dit déjà « Tableau » (`nav.board`) | **« Vue d'ensemble »** pour toutes les applications ; « Tableau de bord » reste le nom de Pilotage, quand il existera |
| **Studio** | **Collision** : « Studio quiz » existe déjà dans le produit | toujours **« Studio de planification »** en entier dans le menu ; « Studio » seul n'est permis qu'à l'intérieur de l'application, jamais comme titre de tuile. En anglais : « Scheduling studio » |
| **Préparer, Générer, Ajuster, Suivre** (thèmes du menu) | Les rubriques s'appellent déjà « Préparation », « Génération », « Suivi » : le thème et la rubrique se répéteraient | thèmes en **verbes** (ce que fait la personne), rubriques en noms ; on ne garde pas deux entrées de même nom l'une sous l'autre : une rubrique égale à son thème prend le nom du thème et disparaît |
| **Application / Module** | « Applications » dans le site (menu) et l'interface ; « modules » dans les documents de vente et le registre | **« Application »** pour tout ce que voit l'utilisateur ; « module » réservé à la vente et aux documents internes |
| **Espace de cours** | Même nom pour l'enseignant et l'étudiant sur le site ; j'avais écrit « Espace enseignant » | **« Espace de cours »** pour les deux (« Espace enseignant » est abandonné) |
| **Classes / Groupes** | Le code dit « groupes » (`nav.groups`) et « Mes classes » (`nav.myClasses`) ; le chef dit « classes et groupes » | **à trancher** : un seul mot pour l'enseignant. Ma proposition : « **Mes groupes** », car « classe » ne désigne pas une cohorte de l'enseignement supérieur |
| **Disponibilités**, **Service** | « Mon service » (`nav.myService`) et « Disponibilités » existent | garder |

Règle de mise en œuvre : chaque terme du tableau est une clé de traduction **unique**, et un test échoue si deux clés de la grille ou du menu ont le même texte.

### 4.3. Le socle : « Établissement », « Personnes »

Le site vitrine annonce un socle inclus dans tout abonnement : établissement, personnes, web et mobile, sécurité. Les écrans qui n'appartiennent à aucun module vendu y vont, pour qu'aucune rubrique d'aujourd'hui ne se perde :

| Tuile du socle | Rubriques d'aujourd'hui | Qui la voit |
|---|---|---|
| **Établissement** (choix du chef, 8 déc.) | identité de l'école, campus, salles, calendrier de l'année, créneaux, configuration ; groupe **Enseignements** : filières, groupes, cours, enseignements | administrateur système ; planification et pédagogie pour leur part |
| **Personnes** | utilisateurs, enseignants, étudiants, rôles et portées, journal de sécurité | administrateur système ; scolarité pour les étudiants |

Le chef a choisi **Établissement** (réponse 11) : filières, groupes, cours et enseignements y forment le groupe « Enseignements » (§ 4.2 bis).

### 4.4. Un petit tableau de bord par application

Chaque application a une première page, **courte et propre à elle** (RI-01 : une action principale) : deux ou trois chiffres, ce qui attend une décision, un accès direct à ses rubriques principales.

| Application | Première page (proposition) |
|---|---|
| Emploi du temps | **l'ancien tableau de bord** (À traiter, séances de la semaine, à venir, suivi, usage), sous le nom « Vue d'ensemble » ; pour l'enseignant, son emploi du temps de la semaine, ses disponibilités à renseigner, ses demandes de report |
| Espace de cours | pour l'enseignant, **ses classes et groupes** (ceux où il donne cours) et les actions Quiz et jeux ; pour l'étudiant, ses cours |
| Présences | séances à appeler, signalements à traiter |
| Annonces et messages | brouillons, dernières annonces envoyées ou reçues |
| Établissement, Personnes | ce qui reste à configurer, comptes à valider |
| Applications « bientôt » | leur première page naît avec elles ; l'agent qui livre le module écrit la sienne |

L'ancien `AdminDashboard` est **déplacé** comme page d'accueil de l'application Emploi du temps, pas réécrit ; il n'y a plus de « Tableau de bord » ailleurs dans le menu. Pilotage (module « bientôt ») pourra reprendre ces blocs plus tard.

### 4.5. Ce qui change dans le code

1. **Étape 2, possible tout de suite : les quatre renvois** (§ 2) vont à `/applications`, sauf destination explicite.
2. **Le catalogue** (`catalogue.js`) est rebâti sur les modules du site : une application = un identifiant (celui de `modules.js`), son état, ses rubriques et ses rôles autorisés. Il lit le registre de ce que l'école possède (VEN-01) ; **en attendant VEN-01, l'école possède tous les modules « disponibles »**. Les logos viennent de `shared/icones`.
3. **Le filtre par rôle** : l'administrateur système voit toutes les applications possédées ; un autre rôle voit celles de sa liste (ADM-01, lot d). Le serveur reste l'autorité.
4. **Le menu de l'espace** regroupe les rubriques par thème. Pour l'Emploi du temps : *Vue d'ensemble* ; *Préparer* (préparation, volumes) ; *Générer* (génération, conflits, règles) ; *Ajuster* (emplois du temps, reports, imprévus, examens) ; *Suivre* (suivi, statistiques) ; *Studio* (EDT-09).
5. **Tuile de l'enseignant** : Emploi du temps (avec ses disponibilités et son service), Espace de cours (ses classes, l'appel, Quiz et jeux), Annonces, Bibliothèque ; plus tard, Notes et évaluations (saisie) dès que le module existe.

### 4.6. Le studio de planification : ce que ce plan fait et ne fait pas

Ce lot fournit **l'espace et le menu** de l'application Emploi du temps, avec une entrée « Studio ». Il **ne construit pas le studio** : EDT-09 le conçoit déjà. Les captures du chef (52 images, `studio schedule example.zip`) montrent le studio d'un autre produit ; l'agent d'EDT-09 doit en reprendre :

- **un seul écran de travail** à onglets (Problèmes, Faire des changements, Tableau), taux de remplissage en tête ;
- **un panneau « Changements »** : avant/après de chaque changement, cases à cocher, « Tout annuler », « Appliquer N changements » ;
- **une fenêtre « Générer »** : ce qui va être placé, ce que le fichier dit de l'école, priorités en cartes, une seule action principale ;
- **« Repartir de l'an dernier »** : ce qui est reporté, ce qui repart à zéro, sélection de ce qui a bien marché ;
- **des réglages en fenêtre** à menu latéral et interrupteurs expliqués.

Whissy a ajouté sur `etude/analyse-ux-nos` (PR #447) une **analyse de la démo vidéo** du même produit : à lire avec les captures. Elle en tire des idées utiles à l'application Emploi du temps : l'accueil en **quelques grandes tuiles dans l'ordre du travail** (demandes, construction, résultats, retouches) ; un **contrôle avant génération** dont le titre dit le nombre de problèmes bloquants (« Corriger 2 problèmes avant de générer »), avec l'action sur la ligne ; **chaque chiffre expliqué** (pourquoi 41 demandes n'ont pas trouvé de place) ; une IA qui **propose sans décider**. Ses limites sont dites dans l'étude (miniatures seulement, textes illisibles) et ses propres réserves à reprendre : l'accueil ne montre pas l'avancement, un conflit signalé par la seule couleur rouge exclut les daltoniens (RI-20).

**Les images ne vont pas dans le dépôt public** (réponse 8). L'agent du studio lit en local l'archive du chef (`C:\Users\clusa\Desktop\Github Project\plan_B_projet_PACTE\docs\studio schedule example.zip`) et l'analyse de Whissy. Cette demande **élargit EDT-09** : le coordinateur la transmet ; je ne modifie ni son plan ni `suivi.md`.

## 5. Fichiers créés ou modifiés (chemins sous `frontend/src/`)

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `components/applications/catalogue.js` | modifié | applications = modules du site + socle, filtrées par possession et par rôle | 150 lignes |
| `components/applications/catalogue.test.js` | modifié | chaque rubrique atteignable, un nom par tuile, droits, possession | — |
| `components/applications/MenuApplication.jsx` | modifié | rubriques groupées par thème, tableau de bord en tête | 120 lignes |
| `components/applications/PremierePage.jsx` | créé | gabarit commun de la première page d'une application | 100 lignes |
| `components/layouts/navigation.jsx` | modifié | « Tableau de bord » devient « Vue d'ensemble » de l'emploi du temps | — |
| `components/layouts/DashboardLayout.jsx` | modifié | retire le bouton du tableau ; barre : « Applications » | — |
| `pages/ChangerMotDePasse.jsx`, `pages/Securite.jsx`, `components/espaces/SelecteurEspaces.jsx`, `components/common/PrivateRoute.jsx` | modifiés | renvois vers la grille | — |
| `i18n/applications.fr.js`, `.en.js` | modifiés | noms (ceux du site), thèmes, résumés | — |
| `tests/parcours/applications.spec.cjs` | modifié | un parcours par rôle, 390 et 1440 px, clair et sombre | — |

Les écrans métier ne bougent pas : seul le chemin pour y arriver change.

## 6. Données et migration

Aucune table, migration ni route nouvelle **dans ce lot**. Il lit les rôles d'ADM-01 (migration 0108, sur `main`) et, plus tard, le registre des modules de l'école (VEN-01, hors de ce lot). Droits : ceux du serveur.

## 7. Sécurité, isolation et exigences produit

Le filtre de la grille est ergonomique : une route reste protégée par `PrivateRoute` et le serveur. Aucune donnée d'école lue en plus. EP-2 (interface sobre, menu limité aux modules actifs), EP-3, EP-11 (contraste, droite à gauche par propriétés logiques), EP-16 (aucun texte en dur), EP-17 (temps d'ouverture d'une application, mesuré avant et après).

## 7 bis. Ce que disent les études

**Je n'ai pas relu le registre `docs/etude-marche/14-reprendre-et-depasser.md`** : un plan sans cette section n'est pas validé (règle du modèle). L'agent qui reprend ce plan la remplit avant la validation. Sources lues : le site vitrine (`modules.js`, noms et état des 17 modules) ; ADM-01, § 4.5 (à reprendre, § 2) ; UIX-09 et UIX-11-accueil-admin (appliqués, sauf les deux liens) ; EDT-09 et l'étude d'écart des écrans du planificateur (renvoi, § 4.6). Public d'abord servi : le supérieur (étape 3) ; rien de propre à un pays.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction |
|---|---|
| A. Élève sans appareil | sans objet : navigation de l'interface ; l'élève ne voit que ses applications |
| B. Connexion lente ou coupée | la grille et les premières pages n'ajoutent aucune requête propre au catalogue ; poids de l'accueil mesuré avant et après et écrit dans la PR (EP-19) |
| C. Ce qu'a l'école | sans objet |

## 8. Tests

Unitaires : chaque rubrique d'aujourd'hui atteignable **une fois** ; une tuile n'a qu'un nom (celui du site) ; aucune tuile « bientôt » ; l'administrateur système voit toutes les applications possédées, un autre rôle seulement les siennes ; recherche accentuée. **Un test de régression par renvoi corrigé** (quatre). Parcours par rôle (administrateur système, planification, enseignant, étudiant) : connexion, grille, application, première page, retour ; clavier ; 390 et 1440 px ; clair et sombre ; axe-core. `npm run lint`, `test:unit`, `build`, neutralité.

## 9. Étapes de livraison

1. Ce plan, commité seul ; validation du chef du plan complet, **dont l'étude des termes du § 4.2 bis** (réponses 10 et 11 reçues le 8 déc. ; message du § 12 à transmettre).
2. Les quatre renvois et leurs tests (sans attendre ADM-01).
3. Après le lot d d'ADM-01 : catalogue = modules du site + socle, filtre par rôle, traductions.
4. Gabarit de première page ; ancien tableau de bord devenu « Vue d'ensemble » de l'emploi du temps.
5. Premières pages de l'Espace de cours (classes et groupes de l'enseignant), des Présences, des Annonces.
6. Parcours, mesure du poids, documentation, fiche de session.

## 10. Risques et retour arrière

- **ADM-01, § 4.5** contredit ce modèle (applications par rôle) : le coordinateur le reprend avant le lot d, sinon le catalogue et le filtre seront bâtis deux fois (réponse 12).
- **Possession** : tant que VEN-01 n'existe pas, tous les modules « disponibles » sont réputés possédés ; un module non acheté serait donc visible. Acceptable aujourd'hui (aucune vente), à corriger avec VEN-01.
- **Collisions de fichiers** : `DashboardLayout.jsx` et les pages du tableau ont été tenus par UIX-06c et UIX-11 ; le coordinateur confirme qu'elles sont closes avant l'étape 2 (réponse D du chef : oui).
- **Rubrique non classée** : le test de conservation échoue plutôt que de la perdre ; le repli « planning » disparaît.
- Retour arrière : réversion des commits du lot, sans migration.

## 11. Hors périmètre

Le studio de planification (EDT-09), les écrans métier, la vente et le registre des modules (VEN-01), les modules « bientôt », l'application mobile, l'arabe complet.

## 12. Message au coordinateur (demandé par le chef le 8 déc., réponse 12)

> **Objet : UIX-14, le modèle « grille d'applications » contredit ADM-01, § 4.5.**
> Le chef a précisé le 8 déc. que Administration système, Direction, Scolarité, etc. sont des **rôles**, pas des applications. Les tuiles sont les **applications du site vitrine** (`vitrine/src/donnees/modules.js`, 17 modules, cinq disponibles) plus un socle (Établissement, Personnes). Le rôle décide seulement ce que chacun voit : l'administrateur système voit toutes les applications que l'école possède ; un autre rôle voit celles qui lui sont données. Chaque application a son petit tableau de bord en première page.
> **À faire de votre côté** : (1) reprendre le § 4.5 d'ADM-01 (`adm-01-roles-habilitations.md:317-336`) en table **rôle → applications autorisées** avant le lot d, sinon le catalogue et le filtre seront écrits deux fois ; (2) transmettre à l'agent d'EDT-09 que le chef veut le studio de planification **avec les mêmes fonctions et la même présentation** que les captures (`studio schedule example.zip`) et l'analyse de Whissy (`etude/analyse-ux-nos`, PR #447), voir § 4.6 ; (3) confirmer que UIX-06c et UIX-11 sont closes avant l'étape 2 ; (4) reporter dans `suivi.md` la fonction UIX-14 (plan en attente de validation, branche `feat/uix-14-modules-applications`).
> Le plan : `docs/conception/interface/uix-14-modules-applications.md`. Je n'ai modifié ni ADM-01, ni EDT-09, ni `suivi.md`. Ce message est une demande de travail, pas une décision.
