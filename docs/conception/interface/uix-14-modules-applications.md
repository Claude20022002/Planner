# UIX-14 · Une application par métier, façon Odoo : grille de tuiles et espace par application — conception

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) (fonction UIX-14, « écrans de chaque rôle », numéro donné par le coordinateur le 6 déc.) |
| Branche | `feat/uix-14-modules-applications`, depuis `origin/main` (`e3a27aa0`) |
| Dossier | `..\travaux-planner\uix-14-modules-applications` |
| Rédigé par | Claude Code (Sonnet 5.5), le 8 décembre 2026, à la demande du chef |
| Taille | L (interface de quatre rôles, un module de plus à repenser : Planification) |
| **Validé** | en attente. **Plan touchant un choix de produit : il remonte au chef, le coordinateur ne peut pas le valider seul** |
| Dépend de | ADM-01 lot d (navigation par application, plan validé le 6 déc.) : **aucun code avant lui** |

## 1. Ce que veut le chef (8 déc.)

Aujourd'hui, l'administrateur arrive sur un tableau de bord où tout est empilé. Il veut la même organisation qu'Odoo : après la connexion, **une grille de tuiles**, une par domaine de gestion ; un clic ouvre **un espace qui ne contient que ce domaine**, avec son propre menu, comme un « studio » par tâche. Les autres rôles ont aussi leurs tuiles.

Décisions du chef, 8 déc. :
- Les modules vendus aux établissements (Frais et paiements n'est qu'un exemple) sont des applications de la grille, à mesure qu'ils existent.
- **Quiz et jeux** : pas de tuile ; ce sont des **actions** dans l'application de l'enseignant.
- **Bibliothèque** : une tuile, pour les utilisateurs qui s'en servent.
- **Planification** (« Planner ») : l'application qui génère et gère les emplois du temps. Son **studio** prend l'apparence et les fonctions des captures fournies (§ 4.5).
- Le **tableau de bord** devient une **vue de Planification** (voir l'avis, § 4.3).
- Nom des tuiles : le chef demande une étude (§ 4.2).

**Terminé** quand : (1) après la connexion, chaque rôle voit la grille de **ses** applications, jamais le tableau de bord ; (2) une application ouvre un espace qui ne montre que ses rubriques, avec retour à la grille en un geste ; (3) aucun renvoi du site ne ramène un utilisateur connecté au tableau de bord seul ; (4) droits inchangés (le filtre du menu est ergonomique, le serveur reste l'autorité) ; (5) RI-01 à RI-59 respectées, axe-core sans violation, 390 et 1440 px, clair et sombre, français et anglais.

## 2. Ce qui existe

**La grille existe déjà** (UIX-01a, UIX-09, UIX-11-accueil-admin) : `pages/Applications.jsx`, `components/applications/` (catalogue, tuiles, icônes, menu d'application), `Connexion.jsx:52` envoie à `/applications`. Ce qui ne va pas :

| Constat | Preuve |
|---|---|
| Quatre renvois ramènent au tableau de bord : premier changement de mot de passe, page Sécurité, sélecteur d'espaces « Planner », rôle refusé | `ChangerMotDePasse.jsx:25,42` ; `Securite.jsx:132` ; `SelecteurEspaces.jsx:38` ; `PrivateRoute.jsx:50` |
| Le catalogue ne compte que 7 groupes, bâtis en rangeant les entrées du menu ; « Planning » seul en porte 12 | `components/applications/catalogue.js:2-10` |
| Le tableau de bord est une entrée du menu, au même rang que les autres, et un bouton à part dans la barre | `navigation.jsx:53` ; `DashboardLayout.jsx:152` |
| Le visa du 1er déc. (UIX-11-accueil-admin) garde **deux liens** « Applications » et « Tableau de bord » dans la barre : le présent plan le **remplace** pour le tableau (§ 4.3) | `uix-11-accueil-admin.md` |
| **Le découpage en applications est déjà tranché par le chef** : ADM-01, § 4.5, douze applications, un rôle propriétaire chacune (Administration système, Direction, Scolarité, Pédagogie, Planification, Salles, Comptabilité, Espace enseignant, Bibliothèque, Portail étudiant, Vie scolaire, Observation) | `adm-01-roles-habilitations.md:317-336` |
| Le studio de planification est conçu (EDT-09) mais pas validé ni codé ; les écrans du planificateur ont leur étude d'écart | branches `etude/edt-09-studio-planification`, `etude/edt-ecrans-planificateur` |
| Les 17 modules vendables ont un nom, un état et un logo (« disponible » ou « bientôt ») | `vitrine/src/donnees/modules.js` ; `shared/icones/modules` |

**Correction à ma réponse précédente** : j'avais proposé neuf tuiles de mon cru. Elles sont **remplacées** par le § 4.5 d'ADM-01, que le chef a déjà validé ; je ne le refais pas.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Tuiles par application de rôle (ADM-01, § 4.5) ? | oui | proposé |
| 2 | Quiz et jeux en actions chez l'enseignant, sans tuile | oui | **oui (8 déc.)** |
| 3 | Bibliothèque : une tuile, lien externe, tous rôles | oui | **oui (8 déc.)** |
| 4 | Tableau de bord = vue de Planification | oui, avec une porte pour Direction (§ 4.3) | « qu'en penses-tu » : avis donné, **à trancher** |
| 5 | Nom des tuiles | § 4.2 | étude demandée, **à trancher** |
| 6 | Un module vendu (Frais et caisse…) : une tuile, ou une rubrique d'une application de rôle (§ 4.5 range Frais, Paiements, Vacataires sous « Comptabilité ») ? | rubriques de l'application de rôle ; une tuile à part seulement si un module est assez gros ou a un autre propriétaire | **à trancher** |
| 7 | Aucune tuile « bientôt » dans l'application (déjà décidé en UIX-09) ; seul le site vitrine les montre | oui | reprise de UIX-09 |
| 8 | Captures du studio : les mettre dans le dépôt (public) ? | **non** : produit tiers, droits incertains ; référence par chemin local et par description (§ 4.5) | **à trancher** |
| 9 | Les deux liens de YouTube envoyés sont **identiques** (`bpSBgownaoM`) ; je n'ai pas pu regarder de vidéo. Y en a-t-il une seconde ? Et quelle est la branche de l'agent de Whissy portant ses captures ? Je ne l'ai pas trouvée parmi les branches distantes (`vit-29b`, `vit-30` ne semblent pas la contenir) | donner le nom de la branche | **à donner** |

## 4. Solution

### 4.1. Le parcours

```mermaid
flowchart LR
    C[Connexion] --> G[Grille : mes applications]
    G -->|clic sur une tuile| E[Espace de l'application]
    E -->|menu à gauche| R[Rubrique]
    E -->|barre du haut : Applications| G
    R --> E
```

Un espace d'application montre : le nom de l'application, son menu (rubriques regroupées par thème, deux niveaux au plus, RI-12), son contenu. Aucune autre rubrique. Le retour à la grille est un lien nommé, jamais une icône seule (RI-05). Une application sans rôle propriétaire de l'utilisateur n'apparaît pas.

### 4.2. Étude des noms de tuiles

**Deux vocabulaires existent déjà** : les 17 modules vendables du site (« Emploi du temps », « Présences », « Frais et caisse »…) et les 12 applications de rôle d'ADM-01 (« Planification », « Salles », « Comptabilité »…). Une tuile de la grille est une **application de rôle** (ce que le compte gère) ; un module vendu est ce que l'école achète. Les deux doivent se recouper sans se contredire.

| Proposition de tuile | Nom du site vitrine | Remarque |
|---|---|---|
| **Planification** | Emploi du temps | « Planification » (ADM-01, A1) dit « calculer, vérifier, ajuster, publier » ; « Emploi du temps » est ce que l'étudiant lit. **Recommandation : Planification** pour l'espace de gestion, « Emploi du temps » pour la lecture (étudiant, enseignant) |
| **Pédagogie** | — | garder (ADM-01) : filières, groupes, cours, enseignements |
| **Salles** | — | plus précis que « Établissement » : campus, salles, réservations |
| **Scolarité** | Inscriptions (plus tard) | garder |
| **Vie scolaire** | Vie scolaire et familles | garder ; le site ajoute « familles », qui viendra avec l'accès des parents |
| **Comptabilité** | Frais et caisse, Paiements en ligne, Vacataires et heures | l'exemple du chef : ces modules y entrent (question 6) |
| **Direction** | Pilotage | garder « Direction » (le rôle) ; « Pilotage » reste le nom du module vendu |
| **Administration système** | — | garder ; le chef l'appelle « admin système » |
| **Espace enseignant** | Espace de cours (+ Quiz et jeux) | recommandation : tuile « Espace enseignant » chez l'enseignant, « Espace de cours » chez l'étudiant (« Mes cours ») |
| **Bibliothèque** | Bibliothèque | identique |

**À écarter : « Écoles »** pour une tuile. Un compte est dans **une** école ; le mot prête à croire qu'on en choisit une, et il se confond avec le sélecteur d'espaces. « Établissement » reste le mot du socle (identité, campus) : il vit dans **Administration système** (Identité de l'école) et **Salles** (Campus). **À écarter aussi : « Planner »** comme nom de tuile : c'est le nom du produit entier, partout dans la barre.

Règle : le nom d'une tuile vient d'**une seule source de traduction** (clés `applications.<id>.titre`), et le site vitrine garde les siens ; un test vérifie qu'aucune tuile n'a deux noms.

### 4.3. Le tableau de bord, vue de Planification : mon avis

**D'accord**, avec une précision. Le contenu actuel (À traiter, séances de la semaine, suivi, à venir, usage) sert d'abord la personne qui planifie : c'est son point de départ du matin. Il devient donc **la première rubrique de Planification**, nommée « Vue d'ensemble ». Mais ADM-01, § 4.5, place « Tableau de bord » dans **Direction**. Je propose **un seul composant, deux portes** : « Vue d'ensemble » dans Planification, « Tableau de bord » dans Direction (mêmes six blocs, droits de chacun). Le visa du 1er déc. (deux liens permanents) tombe pour le tableau : la barre garde « Applications » seulement.

### 4.4. Ce qui change dans le code

1. **Les quatre renvois** (§ 2) vont à `/applications`, sauf destination explicite.
2. **Le catalogue** est rebâti sur le § 4.5 d'ADM-01 : une application = un identifiant, un rôle propriétaire, des rubriques et des « aussi », au lieu d'un rangement des entrées du menu. L'icône vient de `shared/icones` (les mêmes logos que le site).
3. **Le menu de l'espace** regroupe les rubriques par thème. Pour Planification : *Vue d'ensemble* ; *Préparer* (préparation, calendrier, créneaux) ; *Générer* (génération, conflits, règles) ; *Ajuster* (emplois du temps, reports, imprévus, examens) ; *Suivre* (suivi, statistiques, présences signalées) ; *Studio* (EDT-09).
4. **Les tuiles des autres rôles** : même mécanisme ; l'enseignant a **Espace enseignant** (tableau, emploi du temps, mes classes, **actions Quiz et jeux**, mon service), **Bibliothèque**, **Annonces** ; l'étudiant a **Portail étudiant** et **Bibliothèque**.

### 4.5. Le studio de planification : ce que ce plan fait et ne fait pas

Ce lot fournit **l'espace et le menu** de Planification, avec une entrée « Studio ». Il **ne construit pas le studio** : EDT-09 le conçoit déjà (un seul écran, un lot de changements, « appliquer n'est pas publier »). Les captures du chef (52 images, dossier `studio schedule example.zip`) montrent le studio d'un autre produit ; j'en retiens, pour que l'agent d'EDT-09 les reprenne :

- **un seul écran de travail** à onglets (Problèmes, Faire des changements, Tableau), avec le taux de remplissage en tête ;
- **un panneau « Changements »** : chaque changement avec son avant/après, cases à cocher, « Tout annuler » et « Appliquer N changements » ;
- **une fenêtre « Générer »** : ce qui va être placé, ce que le fichier dit de l'école, **priorités au choix** (cartes), une seule action principale ;
- **« Repartir de l'an dernier »** : ce qui est reporté, ce qui repart à zéro, sélection de ce qui a bien marché ;
- **des réglages en fenêtre** à menu latéral (École, Équipe, Intégrations, Profil, Sécurité…) et interrupteurs expliqués.

Reste à décider (question 8) : ces images ne vont pas dans le dépôt public ; l'agent d'EDT-09 les lit en local. Cette demande **élargit EDT-09** (mêmes fonctions et présentation) : le coordinateur doit la lui transmettre ; je ne modifie ni son plan ni `suivi.md`.

## 5. Fichiers créés ou modifiés (chemins sous `frontend/src/`)

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `components/applications/catalogue.js` | modifié | applications d'ADM-01 § 4.5, par rôle | 120 lignes |
| `components/applications/catalogue.test.js` | modifié | chaque rubrique atteignable, un nom par tuile, droits | — |
| `components/applications/MenuApplication.jsx` | modifié | rubriques groupées par thème | 120 lignes |
| `components/layouts/navigation.jsx` | modifié | « Tableau de bord » devient « Vue d'ensemble » ; retire l'entrée du menu plat | — |
| `components/layouts/DashboardLayout.jsx` | modifié | retire le bouton du tableau ; barre : « Applications » | — |
| `pages/ChangerMotDePasse.jsx`, `pages/Securite.jsx`, `components/espaces/SelecteurEspaces.jsx`, `components/common/PrivateRoute.jsx` | modifiés | renvois vers la grille | — |
| `i18n/applications.fr.js`, `.en.js` | modifiés | noms, thèmes, résumés | — |
| `tests/parcours/applications.spec.cjs` | modifié | un parcours par rôle, 390 et 1440 px, clair et sombre | — |

Les écrans métier (planning, salles…) **ne bougent pas** : seul le chemin pour y arriver change.

## 6. Données et migration

Aucune table, migration ni route nouvelle. Les rôles viennent d'ADM-01 (migration 0108, déjà sur `main`). Les droits restent ceux du serveur.

## 7. Sécurité, isolation et exigences produit

Le filtre de la grille est ergonomique : une route reste protégée par `PrivateRoute` et le serveur. Aucune donnée d'école lue en plus. EP-2 (interface sobre, menu limité), EP-3 (chargement paresseux), EP-11 (contraste, droite à gauche par propriétés logiques), EP-16 (aucun texte en dur), EP-17 (temps d'ouverture d'une application, mesuré avant et après).

## 7 bis. Ce que disent les études

**Je n'ai pas relu le registre `docs/etude-marche/14-reprendre-et-depasser.md` pour ce brouillon** : un plan sans cette section n'est pas validé (règle du modèle). L'agent qui reprend ce plan la remplit avant la validation. Les sources que j'ai lues : ADM-01 § 4.5 (appliqué, § 2), UIX-09 et UIX-11-accueil-admin (appliqués, avec la réserve du § 2 sur les deux liens), EDT-09 et l'étude d'écart des écrans du planificateur (renvoi, § 4.5), `modules.js` du site (nommage, § 4.2). Public d'abord servi : le supérieur (étape 3) ; rien de propre à un pays.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction |
|---|---|
| A. Élève sans appareil | sans objet : écran de gestion ; l'accès de l'élève se limite à ses applications |
| B. Connexion lente ou coupée | la grille est statique (aucune requête propre) ; le poids de l'écran d'accueil est mesuré avant et après et écrit dans la PR (EP-19) |
| C. Ce qu'a l'école | sans objet |

## 8. Tests

Unitaires : chaque rubrique d'ADM-01 § 4.5 atteignable une fois ; une tuile n'a qu'un nom ; aucune tuile « bientôt » ; recherche accentuée. **Un test de régression par renvoi corrigé** (quatre). Parcours par rôle (administrateur système, direction, planificateur, enseignant, étudiant) : connexion → grille → application → retour ; clavier ; 390 et 1440 px ; clair et sombre ; axe-core. `npm run lint`, `test:unit`, `build`, neutralité.

## 9. Étapes de livraison

1. Ce plan, commité seul ; validation du chef (questions 1, 4, 5, 6, 8).
2. Après le lot d d'ADM-01 : les quatre renvois et leurs tests.
3. Catalogue d'après § 4.5, menu par thème, traductions.
4. Vue d'ensemble dans Planification (et porte de Direction), retrait du bouton du tableau.
5. Tuiles de l'enseignant (avec Quiz et jeux en actions) et de l'étudiant.
6. Parcours, mesure du poids, documentation, fiche de session.

## 10. Risques et retour arrière

- **Collisions de fichiers** : `DashboardLayout.jsx` et les pages du tableau ont été tenus par UIX-06c et UIX-11 ; le coordinateur confirme qu'elles sont closes avant l'étape 2 (réponse D du chef : oui).
- **Rubrique mal rangée** : le test de conservation la détecte ; le repli « planning » disparaît, une rubrique non classée fait échouer le test plutôt que de se perdre.
- **Deux sources de noms** (site et application) : couvert par la règle du § 4.2.
- Retour arrière : réversion des commits du lot, sans migration.

## 11. Hors périmètre

Le studio de planification lui-même (EDT-09), les écrans métier, la vente et l'activation par école (VEN-01), les nouveaux modules (Frais, Paiements…), l'application mobile, l'arabe complet.
