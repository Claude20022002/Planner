# Session du 2026-12-24 · ADM-01 lot d, navigation par application · `feat/adm-01d-navigation`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 5 « Portails par rôle » de la nuit du 24 déc. (la session tenait aussi le correctif `fix/recherche-comptes`, PR #645) |
| Chantier | B, l'école se configure seule (ADM-01) |
| Mission | `docs/plan/missions/equipe-nuit-2026-12-24.md` (branche `doc/coordination-2026-12-14-soir`), § 7, équipe 5 ; demande du chef, 24 déc., 0 h 06 |
| Dossier de travail | `..\travaux-planner\adm-01d-navigation`, parti de `fa50a4e4`, `origin/main` fusionnée en avance rapide (`9a646b43`) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Le lot d d'ADM-01 : le site lit les droits nommés au lieu de l'ancienne valeur `role`. Il range ses rubriques dans les douze applications par rôle et garde chaque page par un droit. D'abord le plan de travail, au visa du chef parce qu'il touche les droits. En attendant le visa, l'inventaire des écrans par rôle, avec l'équipe 7. Après le visa (24 déc., 10 h 03), le code, étape par étape.

## Plan

[adm-01d-navigation.md](../conception/administration/adm-01d-navigation.md) : **visé par le chef le 24 déc. à 10 h 03** (Q1 à Q12 selon les propositions ; Q-U1 acceptée aussi) ; C1 à C3 tranchés comme proposé par le coordinateur de Cursor. Il s'appuie sur le plan d'ADM-01 (§ 4.5, visé le 6 déc.) et sur UIX-14 (visé le 20 déc.).

## Fait

- `d6292f93` : le plan de travail du lot d, seul. Il contient la table page → droit (§ 4.3), les douze applications (§ 4.2), trois étapes (d1 la garde, d2 le catalogue et le menu, d3 les parcours et la mesure du poids) et les questions Q1 à Q10.
- `0f95a86d` : deux chiffres recomptés dans le plan. Le menu de l'administration a 29 entrées (30 avec les surveillances). Un compte administrateur système seul voit tout ce menu.
- `7f5cc45b` : [inventaire des écrans par rôle](../conception/administration/adm-01d/inventaire-ecrans.md). Il dit ce que chaque rôle seul voit aujourd'hui. Il donne la matrice page × rôle après le lot d, calculée depuis `matrice.js` par un script de mon dossier temporaire, hors du dépôt. Il donne aussi la tâche la plus fréquente de chaque rôle et ce qui lui manque.
- `66e73ec1` : plan, **Q11** (porte d'une rubrique « Corrections d'appel » dans Vie scolaire, si le chef accepte Q-U1 d'UIX-14) et **Q12** (la direction lit groupes et cours par `enseignants.fiche`) ; UIX-14 noté sur `main` (#577).
- `9b468f1d` : le visa du chef inscrit dans le plan, seul.
- `1995b56e` : le plan reçoit C1 à C3 et trois précisions de d1 (les jeux d'un seul côté gardés par le rôle, les fichiers de routes, les aides de préparation renvoyées en d2).
- `c1eb0f22` : **d1, la garde par droit**. `droitsPages.js` (table page → droits), `PrivateRoute` qui la lit, `AccesRefuse` (Q4, trois langues), `App.jsx` passé de 569 à 68 lignes avec les routes rangées par application dans `routes/`. Plus aucune garde ne lit `user.role`. Tests : `droits.test.js` et Jest `droitsDuSite.test.js` ; `fiches.test.js` et `lignesDuVolet.test.js` lisent aussi les routes de `routes/`.
- `34305d00` : correctif de d1. La page fermée renvoie par `adresseArrivee` : `PrivateRoute` garde cet appel, comme le dit C2, et `arrivee.test.js` repasse.
- `96979ad3` : le plan reçoit les précisions de d2.
- `4277ef9a` : **d2, le catalogue et la navigation**. Douze applications, la sienne en tête (l'intervenant avec l'enseignant), une adresse une seule fois dans la grille. `layouts/navigation/` : `rubriques.js` (données lues aussi par le test du serveur), `icones.jsx`, `titres.js`, `index.js` ; `navigation.jsx` retiré. Menu de l'application ouverte (Q6). `DashboardLayout` lit droits et rôles. Les aides de préparation lisent les droits et les portées. Noms des douze applications en trois langues, dessins de `shared/icones`.
- `fca48133` : inventaire, § 5 : croisement avec la colonne de l'équipe 7 (`15111a01`, `doc/uix-14-inventaire-roles`). Les points 1 et 2 sont déjà tranchés par UIX-14 (Q8, Q16) ; le point 3 devient Q11 ; aucun des écarts E1 à E6 des maquettes ne touche la porte.

**d3 (24 déc., soir, feu vert du coordinateur de Cursor à 18 h 44)** : base `planner_jetable_adm01d` (port 3316) créée.
- `b0a375e4` : les cinq clés arabes d'`applications.ar.js` (`intro`, `description`, `ouvrir`, `externe`, `nombreRubriques_*` aux six formes du pluriel arabe), seules.
- `25fa8b16` : **`navigationRoles.spec.cjs`** (Q10) et `comptesFictifs.mjs`. Les droits de chaque rôle sont calculés par la matrice du serveur, importée sans base : aucune copie qui pourrait diverger. Douze rôles seuls : la grille (tuiles et ordre), la première tuile ouverte et nommée par le fil d'Ariane, une page d'un autre rôle qui montre le message de Q4 sans aucune requête `/api/users` ni `/api/etudiants`, axe-core sur la grille et sur le message. Puis le compte `admin` réel : neuf tuiles, et les 29 entrées du menu d'avant atteintes.
- `77946dba`, `92ec6914` : `applications.spec` et `applicationsClavier.spec` pour les douze applications. La grille vide se teste avec un compte sans rôle ni droit : plus besoin de remplacer un module du site.
- `bea9b9a5`, `2dfc200c` : `configuration.spec` et `configurationRegles.spec` ouvrent la Configuration par la tuile Direction (l'ancienne tuile « Établissement » n'existe plus).
- `dea88581` : **fusion d'`origin/main` (`f6ecfc11`)**, en conflit avec `App.jsx`, `navigation.jsx` et `RoutesDocuments.jsx`. Résolution acceptée par le coordinateur (Q-F1 à Q-F3) : la route du studio (`/planification/studio`, `planning.lire`) dans `routes/gestion.jsx` et `droitsPages`, et son titre ; deux rubriques Studio (Planification, Observation) montrées par `voitLEntreeStudio` ; une rubrique Documents dans l'Espace enseignant ; la rubrique Documents de Scolarité ouverte aussi par `documents.enseignants.demandes.lire` et `.traiter` ; `/demandes/:id` passée « connecté », comme sur main.
- `2a3a8718` : **`Documents.jsx` gardé par la table** (`PrivateRoute page="/documents"`), une régression du lot d. Cette page passait encore `requiredDroit`, que le `PrivateRoute` du lot d ignore. `regleSatisfaite` accepte une liste de règles (« une parmi »). `peutEntrerDocuments`, qui lisait `user.role`, est retirée. `droits.test.js` lit aussi les pages qui appellent `PrivateRoute`.
- `a5f9d36e`, `9779df7c`, `48f65b57`, `c18619ec`, `cdb6fa75` : `ressources-calendrier`, `-campus`, `-creneaux`, `-salles` et `referentiel-filieres`. La page refusée garde son adresse et montre le message de Q4, au lieu du renvoi à la grille.
- `01bbbfe0` : **Filières reste fermée au responsable de filière** (Q-F4) : `'/gestion/filieres'` devient une liste de règles.
- `e46e56c0` : `demandes-documents.spec`, les comptes simulés portent leurs rôles ; l'ancien admin, son droit de délivrance.
- `78a941aa`, `4c1b7489` : `creerQuiz.spec` et `studioQuiz.spec` ouvrent Mes quiz depuis l'Espace enseignant (l'ancienne tuile « Quiz et jeux » n'existe plus).
- La ligne du module ADM, puis cette fiche.

**Relecture de sécurité (25 déc., nuit)** : demande déposée dans la boîte de l'équipe 6 (24 déc., 22 h 46) ; verdict conforme (23 h 53).
- `64b78fdf` : **R1**, un test de `droits.test.js` refuse toute entrée vide de `DROITS_PAGES`.
- `32c33544` : cette fiche, le verdict et R1.

## Constat principal

Aujourd'hui, seuls l'enseignant, l'étudiant et le compte `admin` repris peuvent travailler dans le site. Les neuf autres rôles attribuables, donnés seuls, ont la valeur de compatibilité `personnel` : ils reçoivent **le menu de l'étudiant**, et chaque page de leur métier les renvoie à la grille. Le serveur, lui, leur ouvre leurs routes depuis les lots a à c. Le lot d corrige ce décalage.

## Vérifié

- `node scripts/verifier-neutre.mjs` et le contrôle des données sensibles avant chaque commit : ils passent.
- Les chiffres du plan ont été recomptés dans le code : 47 gardes par rôle dans `App.jsx` et 5 dans `routes/`, 6 gardes par droit, 104 droits dans la matrice, 29 entrées dans le menu de l'administration.
- d1 : tests unitaires du site. **Correction** : j'ai écrit « 419 verts » au premier rapport, à tort. Huit échecs venaient de deux tests qui lisaient `App.jsx` comme texte, corrigés dans `c1eb0f22`. Le neuvième, `arrivee.test.js`, n'a été vu qu'en d2 et est corrigé par `34305d00` ; Jest `droitsDuSite` et `tests/habilitations` (80 tests, verts) ; ESLint sans erreur sur les fichiers touchés ; `vite build` réussi (fichier `index` de 219,38 Ko compressés, à comparer en d3 avec `main`) ; les 100 adresses de routes d'avant et d'après sont les mêmes.
- d2 : les 421 tests unitaires du site passent. Jest `droitsDuSite` passe (14 tests), avec la grille de chaque rôle calculée par la matrice. ESLint ne trouve aucune erreur. Compilation en mémoire par esbuild sans erreur ; pas de `vite build` refait, à la demande du coordinateur (disque à 6,3 Go).
- Le calcul de la grille par rôle a révélé un défaut, corrigé avant le commit : les entrées des évaluations ne trouvaient pas leur page (routes à paramètres) et s'ouvraient à tout compte. `regleDeLaPage` les relie à leur route, et un test vérifie qu'aucune rubrique ne s'ouvre à tous par oubli.
- En d1 et d2, aucun parcours n'avait été lancé ; ils l'ont été en d3 (ci-dessous).
- Historique : la suppression de `navigation.jsx` était partie par erreur dans le commit du correctif de d1. Ces deux commits locaux ont été refaits (`34305d00`, `96979ad3`, `4277ef9a`), rien n'étant poussé après `d13b68b1`.

**d3**, un passage à la fois sous le verrou du poste, sans trace ni rapport HTML :

| Parcours | Résultat |
|---|---|
| `navigationRoles` | vert, 13/13, avant et après la fusion |
| `applications` | vert, 7/7 |
| `applicationsClavier` | vert, 3/3 |
| `entreRoles` | vert, 3/3, sans retouche |
| `identiteApplications` | vert, sans retouche |
| `configuration`, `configurationRegles` | verts, 7/7 et 5/5 |
| `personnes` | vert, 6/6, **lent, pas en faute** : 25 à 28 s par test pour une limite de 30 s, avec 1 à 2 Go de mémoire libre sur le poste |
| `appelClasse` | vert, 2/2 |
| `ressources-calendrier`, `-campus`, `-creneaux`, `-salles` | verts, 27/27 |
| `referentiel-filieres` | vert après Q-F4 |
| `demandes-documents` | vert, 10/10 |
| `evaluations` | vert |
| `studioQuiz`, `creerQuiz` | verts, 3/3 |

- Deux démarrages ont échoué (le `webServer` a dépassé 90 s) quand le poste n'avait que 0,9 à 1,7 Go de mémoire libre. Le serveur des parcours, lancé seul, met 70 s à préparer sa base. Rien ne vient du code.
- Tests unitaires du site : 556 verts. Jest `droitsDuSite` : 16 verts. ESLint ne trouve aucune erreur sur les fichiers touchés.
- **Poids (Q8)**, premier chargement (fichiers que charge `index.html`, gzip niveau 9), trois `vite build` vers un dossier temporaire, effacé ensuite :

| Version | Premier chargement | Écart |
|---|---|---|
| `f00c7987` (base du lot) | 425,71 Ko | — |
| `origin/main` `f6ecfc11` | 437,99 Ko | +12,28 Ko (studio, documents de l'enseignant, fusionnés entre-temps) |
| branche, après fusion | 439,59 Ko | **+1,60 Ko par rapport à main** : sous le seuil de +5 Ko |

- **R1 (`64b78fdf`)** : tests unitaires du frontend, 557 passés, 0 échec ; lint, 0 erreur (17 avertissements d'autres fichiers, aucun dans `droits.test.js`) ; `verifier-neutre` propre. Aucun parcours relancé : seul un test unitaire change.

  Le fichier `index` seul, d'après Vite : 218,62 Ko compressés sur la base, 232,39 Ko sur la branche, dont l'essentiel vient de main.

## Écarts avec le plan

Trois précisions, reportées dans le plan (`1995b56e`) : les pages de jeux d'un seul côté restent gardées par le rôle ; `routes/enveloppes.jsx` et `routes/gardes.jsx` créés en plus ; `estResponsable`, `peutPreparer` et `filieresGerables` passent aux droits en d2, avec le menu qui s'en sert.

Écarts de d3, tous acceptés par le coordinateur de Cursor :
- **`/demandes/:id`** : le plan (§ 4.3) disait « rôle etudiant ». La page passe « connecté », comme sur main : `AlerteDemande` sert aussi l'enseignant (MOB-23). Le serveur garde ses contrôles. Le plan est dépassé par main.
- **Règle en liste** : la table n'exprimait pas « un rôle OU un droit ». `regleSatisfaite` accepte maintenant une liste de règles, dont une suffit. Elle sert à `/documents` et à `/gestion/filieres`.
- **`/gestion/filieres`** (Q-F4) : le plan l'ouvrait par `filieres.ecrire` ou `enseignants.fiche`, ce qui ouvrait Filières au responsable de filière. On garde la décision d'avant le lot d : il reste dehors.
- **`Documents.jsx`** : ce fichier n'était pas dans la liste du plan (§ 5). Il est corrigé dans ce lot, parce que le trou venait du lot d.
- Le compte `admin` repris voit **neuf tuiles**, et non « environ huit » comme le disait la fiche. La neuvième est l'Espace enseignant (Mes classes), ouverte par `presences.saisir` de la vie scolaire, ce qui est conforme au § 4.3. Un compte `vie_scolaire` seul voit aussi cette tuile. UIX-14 (#652) en tient compte.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| Q1 à Q12 | voir le plan, § 3 | chacune avec sa proposition | **acceptées** (visa du 24 déc.) |
| I-1 | Observateur et supports de cours : aucune page | une rubrique dans Observation, avec UIX-14b | au chef, par le coordinateur |
| I-2 | La direction ne lit ni les groupes ni les cours | repris en Q12 du plan | acceptée (Q12), codée en d1 |
| I-3 | Fonctions de l'école (T2) : aucun écran | un lot d'ADM à part | au chef, par le coordinateur |
| C1 à C3 | ordre avec #269 ; `routes/arrivee.js` ; `components/comptes/` | le lot d d'abord ; ces deux fichiers ne sont pas touchés | **tranchées ainsi** par le coordinateur de Cursor |
| Q-F1 | Menu du studio de planification après la fusion | une rubrique dans Planification et une dans Observation, montrées par `voitLEntreeStudio` (chef, 22 déc.) | **acceptée** (coordinateur) |
| Q-F2 | Documents de l'enseignant (MOB-23) | une rubrique dans l'Espace enseignant ; la rubrique de Scolarité ouverte aussi par les deux droits des demandes des enseignants | **acceptée** (coordinateur) |
| Q-F3 | `/demandes/:id` | « connecté », comme sur main | **acceptée** (coordinateur) |
| Q-F4 | Le responsable de filière entre-t-il dans Filières ? | **non**, comme avant le lot d : `filieres.ecrire`, ou `enseignants.fiche` avec le rôle direction ou scolarité | **tranchée : reste dehors (chef, 24 déc.)**, codée par `01bbbfe0` |

## Pour la relecture de sécurité (équipe 6)

1. **Le moteur des gardes change** (`2a3a8718`, `frontend/src/utils/droits.js`). `regleSatisfaite` accepte une **liste de règles, dont une suffit**. Une règle seule reste : un droit parmi ses droits ET un rôle parmi ses rôles. Exemples, `/documents` = `[roles(etudiant, enseignant), droits(documents.demandes.delivrer, documents.enseignants.demandes.lire, documents.enseignants.demandes.traiter)]` :
   - **ouvert** : un compte `{ roles: ['direction'], droits: ['documents.enseignants.demandes.lire'] }` (deuxième règle) ;
   - **fermé** : un compte `{ roles: ['resp_salles'], droits: ['salles.ecrire'] }`, ou `{ role: 'admin', roles: [], droits: [] }` (la valeur d'ancien modèle n'ouvre plus rien).
   Les tests sont dans `droits.test.js` et `droitsDuSite.test.js` (par la matrice).
2. **Pages dont la garde a changé dans d3** (pour d1, toute la table du plan, § 4.3, vaut liste avant et après) :

| Page | Avant | Après |
|---|---|---|
| `/documents` | `Documents.jsx` : `user.role` admin, etudiant ou enseignant, ou un droit de documents ; sinon `requiredDroit`, **ignoré** par le `PrivateRoute` de d1 (trou ouvert par d1) | rôle `etudiant` ou `enseignant`, ou un des trois droits de documents |
| `/gestion/filieres` | (d1) `filieres.ecrire` ou `enseignants.fiche` : le responsable de filière entrait | `filieres.ecrire`, ou `enseignants.fiche` **avec** le rôle direction ou scolarité (Q-F4) |
| `/demandes/:id` | (d1) rôle `etudiant` | tout compte connecté, comme sur main (`AlerteDemande`) ; le serveur filtre le détail |
| `/planification/studio` | (main) `requiredDroit="planning.lire"` | `planning.lire` dans la table, la même règle ; l'entrée de menu reste restreinte à trois rôles |
| `/documents/:id/imprimer` | (main) pas de garde de route ; la page se garde (`PrivateRoute`, connecté) | inchangé |

3. **Ce qui n'est pas une garde et lit encore `user.role`** : les onglets du portail des documents (`Documents.jsx`, `PortailDocuments`). Délivrer, Registre et Modèles ne s'affichent qu'à `role === 'admin'` : un compte scolarité seul, qui a `documents.demandes.delivrer`, ne voit que l'onglet Demandes. C'est le contenu de la page, à reprendre dans le module DOC. Rien n'est corrigé dans ce lot.
4. Le site masque, le serveur décide : aucune route du serveur n'a changé dans le lot d.

**Verdict de l'équipe 6 (24 déc., 23 h 53) : conforme, sans défaut de sécurité.** Une recommandation, R1, faite le 25 déc. (`64b78fdf`, `droits.test.js`) : un test refuse toute entrée vide de `DROITS_PAGES`. Sont vides `{}`, une règle sans droits ni rôles (`{ droits: [], roles: [] }` compris) et une liste qui contient une telle règle. Une règle sans droits ni rôles ouvre en effet à tout compte connecté. Une page voulue pour tout compte passe par `connecte`, pas par une règle vide. La liste vide (`[]`) n'est pas visée : `[].some` renvoie faux, elle ferme la page. La table actuelle n'a aucune entrée vide.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **ADM-01 lot d : d1, d2 et d3 faits ; `origin/main` fusionnée (`dea88581`) ; parcours verts ; poids +1,60 Ko par rapport à main. Relu conforme par le coordinateur de Cursor, puis par l'équipe 6 (sécurité, 24 déc., 23 h 53) ; R1 fait (`64b78fdf`). PR #671 prête pour la fenêtre de fusion du 25 déc., 13 h.**
- Branche poussée par le coordinateur de Cursor jusqu'à `37bad4fe` (PR #671). Le seul commit au-dessus est la mise à jour de cette fiche, locale : le coordinateur la pousse.
- La règle vide `{}`, signalée à l'équipe 6, est désormais refusée par un test (R1).
- Le 25 déc. : R1 et cette mise à jour de la fiche sont locales ; le coordinateur de Cursor les pousse ensemble.
- Base `planner_jetable_adm01d` (port 3316) gardée jusqu'à la fusion ; le coordinateur de Cursor la supprime ensuite. Verrou de tests rendu.
- Q-F4 est tranchée par le chef (24 déc., vers 21 h 25) : le responsable de filière reste hors de Filières, comme codé.

## Reste à faire, dans l'ordre

1. Fusion de #671 à la fenêtre de 13 h, le 25 déc. (décision P1 du chef), par le coordinateur de Cursor.
2. Après le lot d : les onglets du portail des documents (module DOC) ; UIX-14a ; le lot e (comptes réels par rôle) remplacera les comptes fictifs de `navigationRoles`.
3. Base 3316 : le coordinateur de Cursor la supprime après la fusion (`docker rm -f planner_jetable_adm01d`).

## Commandes pour le chef de projet

Aucune : le coordinateur de Cursor pousse `64b78fdf` et la mise à jour de cette fiche, puis fusionne #671 à la fenêtre de 13 h.

## Prompt de reprise

```text
Tu reprends ADM-01 lot d (navigation du site par application, catalogue par rôle, garde par droit),
chantier B, sur la branche feat/adm-01d-navigation, dans le dossier ..\travaux-planner\adm-01d-navigation.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/administration/adm-01d-navigation.md et la fiche docs/sessions/2026-12-24-feat-adm-01d-navigation.md
(sections « Écarts », « Questions » Q-F1 à Q-F4 et « Pour la relecture de sécurité »).
Fait : d1, d2, d3, la fusion d'origin/main (dea88581), Documents.jsx gardé par la table (2a3a8718),
Filières fermée au responsable de filière (01bbbfe0). Parcours verts. Poids : +1,60 Ko par rapport à main.
PR #671 ouverte (relue conforme par le coordinateur de Cursor). Q-F4 tranchée par le chef : le responsable
de filière reste hors de Filières. Relecture de sécurité de l'équipe 6 : conforme ; R1 fait (64b78fdf).
Reste : la fusion de #671 par le coordinateur de Cursor (fenêtre du 25 déc., 13 h). Vérifie avec
gh pr view 671 qu'elle est fusionnée ; sinon, lis les retours éventuels et fais un commit par retour.
Base jetable : planner_jetable_adm01d, port 3316. Parcours un à la fois, sous le verrou du poste
(ajouter sa ligne au fichier, le supprimer en le rendant, laisser passer qui attend).
Règles : code selon le plan visé ; questions avant toute supposition ; aucune donnée réelle ;
git add fichier par fichier ; aucune ligne de co-auteur ; suivi.md non modifié ; jamais de git push.
```
