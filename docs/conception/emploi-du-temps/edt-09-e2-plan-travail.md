# EDT-09 · Étape 2 (écrans en lecture) · Plan de travail

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · mission d'équipe « studio de planification », vague 2, voie des écrans |
| Plans qu'il exécute | [EDT-09](edt-09-studio-planification.md) (§ 4, § 8, § 9 étape 2), [avenant nOS](edt-09-avenant-nos.md) (§ 4.5, § 6, § 9, § 13) ; visés par le chef le 21 déc. 2026 |
| Branche proposée | `doc/edt-09-e2-plan-travail`, depuis `origin/main` (`8220a2e2`, après #589 et #591) ; dossier `travaux-planner\edt-09-e2-plan` |
| Rédigé par | session Claude « studio » (Claude Opus 5.5), intégratrice, le 21 déc. 2026 vers 21 h 15 |
| État | **brouillon, rien de codé.** L'emplacement et les questions du § 7 attendent le coordinateur. **E2 attend la fusion d'EDT-03** |

Ce document ne change pas les plans visés. Il dit **dans quel ordre** E2 se code, **quels fichiers** elle touche et **à qui ils appartiennent**, ce que les guides du web moderne imposent, et ce qui reste à trancher avant le premier commit de code. En cas de désaccord, l'ordre est : plan visé, `regles-interface.md`, `DESIGN.md` (qui renvoie à la charte), puis les guides.

## 1. Ce que livre E2, et quand elle est finie

**E2 d'après le plan (§ 9)** : « page du studio en lecture, trois états sur la grille, raisons d'EDT-03, textes en trois langues, propriétés logiques ». Rien ne bouge et rien ne s'écrit : on **choisit** une séance, chaque créneau de la semaine affiche son verdict, et un créneau impossible donne sa raison, la ressource en cause et une solution.

**Finie quand** (chaque point a son test, § 8) :

1. la page s'ouvre sur la semaine d'un groupe, d'un enseignant ou d'une salle ; elle lit **un seul** appel (`GET /api/studio-planification/semaine`) ;
2. une séance choisie (souris, toucher ou clavier) fait afficher sur **chaque créneau** l'un des trois états, **icône et mot** (« Libre », « Possible, mais » et la préférence, « Impossible » et la raison courte) ; jamais la couleur seule (RI-20, RI-51) ;
3. le verdict du créneau survolé ou atteint au clavier paraît en **moins de 400 ms au 95ᵉ centile sur le profil lent** (RI-51), et la grille complète se calcule **par tâches de 50 ms au plus** (seuil d'E1) ;
4. chaque créneau impossible donne **raison, ressource et solution** du catalogue d'EDT-03, au **focus comme au survol**, et le résultat s'annonce en `role="status"` (RI-34, RI-38, RI-52) ; un test par raison disponible ;
5. tout se fait au clavier, **un seul arrêt de tabulation** dans la grille, focus visible (RI-16, RI-17) ;
6. textes en français, anglais et arabe, relus contre unslop (RI-28, RI-60) ; page juste en `dir="rtl"`, semaine inversée (RI-41, RI-42, RI-59) ;
7. les quatre états de chaque zone présente (première utilisation, chargement, vide, erreur) sont distincts (RI-27) ;
8. axe-core sans violation à 1 280 px et 390 px (RI-14, RI-18) ;
9. un compte qui a `planning.lire` lit la page ; un compte sans ce droit reçoit 403 ; une entité hors portée, 404 ; la direction et l'observateur n'y voient **aucune commande d'écriture** (question 23) ;
10. les mesures (verdict p95 au navigateur, poids de la page, poids du jeu) sont écrites dans la PR (RI-37).

## 2. Préalables et état au 21 décembre au soir

| Préalable | État | Ce qu'E2 en attend |
|---|---|---|
| **EDT-03** (lot A, Codex) | en cours dans `edt-03-codex` : R-A2a commité localement (`c61f10cd`, catalogue de 38 motifs, `backend/services/generation/timefold/explications.js`) ; contrat de lecture, détail des conflits et composants d'écran **pas encore faits** ; rien sur `origin` hormis le plan | le catalogue (codes, raison, solution) et, s'il existe, le composant `Explication.jsx` du § 5 de son plan. **Aucun code d'E2 avant la fusion** (fiche d'équipe, § 2) |
| **E1** (lot B) | **fusionnée sur `main` (#589, `f406781f`)** : module `shared/planning/verdict/` avec **trois codes** (`conflit_salle`, `conflit_enseignant`, `conflit_groupe`), `semaine.js`, banc. La relecture croisée de Cursor n'est pas rendue : **je ne touche pas à la branche** | la suite d'E1 (tous les codes de `validerAffectation`, puis la refonte) vient **après** EDT-03 ; voir la question 2 |
| ADM-01 | `exigerDroit`, `exigerPortee` et le droit `planning.lire` existent (`habilitationMiddleware.js`, `matrice.js:105`) | droits de la route de lecture |
| Arabe | les dictionnaires `.ar.js` existent écran par écran ; `directionDe('ar')` donne `rtl` (`i18n/langues.js`) ; l'arabe se force par `hp.lang` | textes et relecture RTL possibles dès E2 |
| FullCalendar | `timegrid` en place, `interaction` installé et jamais importé | **E2 n'importe pas `interaction`** (aucun glisser avant E3) |

## 3. Périmètre

**Dans E2** : la route de lecture de la semaine ; les libellés nécessaires à l'écran ; la page, ses zones en lecture, la grille de la semaine d'une entité, la carte de séance avec son signe d'état, le choix d'une séance, le verdict des créneaux, la bulle de raison, la barre d'état ; les textes en trois langues ; les tests et les mesures.

**Hors E2** (étape qui le porte) : glisser, lot, Annuler et Refaire, « Appliquer », rangée d'indicateurs et barre de suivi (E3) ; déplacement au clavier, « Déplacer vers… », toucher puis toucher, palette Ctrl+K, feuille Ctrl+/ (E4) ; tableau du jour par ressource, regroupements (N-a) ; À placer et verrou (E5) ; réarrangement (E7) ; onglets Problèmes et Séance (N-b) ; Règles et ajouts (N-c) ; notes (N-d) ; volet Changements et Assistant (E3, IAG-02). **Aucune zone vide ni commande éteinte** ne les annonce dans E2 (question 6).

## 4. Les pas, dans l'ordre

Chaque pas est un commit, avec ses tests verts. Le pas 0 se fait **le jour de la fusion d'EDT-03**, avant tout écran.

| Pas | Contenu | Fichiers (créés sauf mention) | Contrôle de fin de pas |
|---|---|---|---|
| **0. Relevé** | refaire la caractérisation d'E1 sur `main` après EDT-03 ; relever les codes du catalogue qui correspondent à ceux du verdict ; vérifier que FullCalendar tient un seul arrêt de tabulation (essai jetable, hors dépôt) | aucun dans le dépôt | rapport au coordinateur : codes couverts, écarts, résultat de l'essai (questions 2, 3, 8) |
| **1. Lecture serveur** | `GET /api/studio-planification/semaine?vue=&id=&semaine=` : `exigerDroit('planning.lire')`, portée, limiteur de débit ; rend le jeu de `semaine.js` **et** les libellés de l'écran à part (question 4) | `backend/controllers/studioPlanificationController.js`, `backend/routes/studioPlanificationRoutes.js`, `backend/services/planning/studio/libelles.js` ; enregistrement des routes (fichier commun, modifié) ; `backend/tests/studio-planification/route-semaine.test.js` | 200 avec le droit, 403 sans, 404 hors portée, isolation d'école (EP-12) ; aucune coordonnée dans la réponse |
| **2. Socle de la page** | route de page, entrée de menu, dictionnaires vides, page qui assemble ; zones nommées (bandeau, grille, barre d'état) | `frontend/src/pages/emploi-du-temps/StudioPlanification.jsx` (80 lignes au plus, `equipe.md` § 3), `frontend/src/components/studio-planification/ZonesStudio.jsx`, `useSemaineStudio.js` ; `frontend/src/i18n/studioPlanification.{fr,en,ar}.js` (question 15) ; `App.jsx`, menu, `i18n/index.js`, `services/api.js` (fichiers communs, modifiés) | lint, build, page vide accessible derrière le droit |
| **3. Grille en lecture** | semaine d'une entité (jours en colonnes, heures en lignes, RI-04), carte de séance : module, groupe, salle, enseignant, signe d'état avec un mot ; un seul arrêt de tabulation, flèches entre séances (question 7) | `GrilleSemaine.jsx`, `CarteSeance.jsx`, `navigationGrille.js` (pur) | test unitaire de la navigation ; axe-core sur la grille |
| **4. Verdict** | choisir une séance ; verdict du créneau atteint d'abord, puis du reste de la grille **par tâches de 50 ms** (`scheduler.yield()`, `setTimeout` sans lui) ; créneaux en événements d'arrière-plan avec icône et mot ; « vérification… » au-delà de 400 ms | `verdictsGrille.js` (pur, découpage en tâches), `CreneauVerdict.jsx` | tests unitaires des trois états ; mesure au navigateur |
| **5. Raisons** | bulle au focus et au survol (raison, ressource, solution) ; même texte dans la barre d'état `role="status"` ; détail par Entrée sur le créneau | `BulleRaison.jsx`, `BarreEtat.jsx` ; réutilise `Explication.jsx` d'EDT-03 s'il existe (question 3) | un test par raison disponible (RI-52) |
| **6. États, sens, largeur** | première utilisation, chargement (squelette), vide, erreur avec « Réessayer » ; `dir="rtl"` et `direction` de FullCalendar ; sous 700 px, la liste des créneaux d'une ressource (vision, § 3.14) | composants ci-dessus | parcours de chaque état ; capture RTL |
| **7. Parcours et mesures** | parcours Playwright ; axe-core à 1 280 et 390 px ; verdict p95 au profil lent ; poids de la page et du jeu | `frontend/tests/parcours/studio-e2.spec.cjs` ; `bench/studio/mesures.md` (ajout d'une série) | chiffres dans la PR ; grille du § 9 de `regles-interface.md` cochée |

Chaque fichier de composant reste sous 150 lignes, le hook sous 200, la page sous 80 (`equipe.md`, § 3), lignes de 160 caractères au plus.

## 5. Les fichiers et leurs propriétaires pendant E2

| Fichier | Propriétaire | Remarque |
|---|---|---|
| `components/studio-planification/`, `pages/emploi-du-temps/StudioPlanification.jsx`, `i18n/studioPlanification.*`, `tests/parcours/studio-e2.spec.cjs` | session Claude (E2) | nouveaux |
| `controllers/studioPlanificationController.js`, `routes/studioPlanificationRoutes.js`, `services/planning/studio/libelles.js` | session Claude (E2) si le coordinateur l'accepte (question 5) ; sinon Codex | E3 et E9 y ajouteront leurs routes |
| `App.jsx`, menu, `i18n/index.js`, `services/api.js`, enregistrement des routes du serveur | intégratrice (la même session) | fichiers communs : **fermés pendant la vague 1**, à rouvrir pour E2 par le coordinateur |
| `shared/planning/verdict/`, `services/planning/studio/semaine.js` | lus seulement | un besoin de changement est une question |
| catalogue d'EDT-03, `Explication.jsx`, `i18n/planification/explications.*` | lot A jusqu'à sa fusion | E2 les **lit** ; l'arabe manquant se règle à la question 3 |
| **E9** (Codex, vague 2) | `seancesDeLEnseignant.js`, lectures de l'enseignant | aucun fichier commun avec E2, sauf l'enregistrement des routes si E9 en ajoute : ordre à fixer par le coordinateur |

## 6. Les guides du web moderne

Lus le 21 déc. avec `npx modern-web-guidance@1.0.4` (`--telemetry=false`) : `accessibility`, `spatial-navigation`, `responsive-table`, `tabs`, `toolbar`, `tooltip`, `skeleton`, `motion`, `css-layout`, `css`, `break-up-long-tasks`, `schedule-tasks-by-priority`, `performance`, `natural-interactions`, `html`, `js`.

| Sujet d'E2 | Guide | Ce qu'E2 applique | Écart et raison |
|---|---|---|---|
| Accessibilité générale | `accessibility` | un seul `main` (celui de `DashboardLayout`), un seul `h1` ; noms accessibles par le texte visible (`aria-labelledby` plutôt qu'`aria-label`) ; `:focus-visible` avec contour de la charte et `outline-offset` ; cibles de 24 px, plus grandes sous `pointer: coarse` ; aucun `tabindex` positif ; `aria-disabled` plutôt que `disabled` dans une barre d'outils | le guide déconseille de multiplier les régions nommées ; le plan les veut (question 9) |
| Grille et tableau | `spatial-navigation`, `responsive-table` | rôle composite `grid` et `gridcell`, tabindex itinérant (un seul `0`) ; aux bords, pas de `preventDefault()`, le défilement reste natif ; `scrollIntoView({ block: 'nearest', inline: 'nearest' })` ; en-têtes collants en propriétés logiques (`inset-block-start`, `inset-inline-start`) ; aucun tableau de mise en page | le guide choisit la cible par la géométrie ; la grille d'une semaine est régulière, on garde la position jour et créneau, plus simple et testable sans navigateur (`navigationGrille.js`) |
| Focus | `accessibility`, `natural-interactions` | focus visible et jamais caché par l'en-tête collant (`scroll-padding-block-start`, RI-16) ; le focus revient à la séance quand la bulle ou le détail se ferment | aucun |
| Annonce d'état | `accessibility` § 8, `skeleton` | **une seule** zone `role="status"` (la barre d'état), présente vide dès le rendu, texte posé ensuite ; annonces regroupées quand le focus se déplace vite (dernier créneau seulement) ; `aria-busy="true"` sur la zone qui charge | le guide déconseille d'annoncer « Chargement… » ; le plan met un squelette en `role="status"` (question 10) |
| Bulle de raison | `tooltip`, `toolbar` | au focus comme au survol, fermée par Échap, sans prendre le focus (WCAG 1.4.13, 3.2.1) ; la raison est aussi dans la barre d'état et le détail, rien ne dépend du survol (RI-38) | le guide veut `popover="hint"` et `interestfor`, absents de Safari et Firefox, avec des polyfills : **aucune dépendance nouvelle**, on garde la bulle de MUI déjà installée (question 11) |
| Mouvement réduit | `motion`, `skeleton` | E2 n'anime presque rien ; le reflet du squelette n'existe que sous `prefers-reduced-motion: no-preference` ; aucun `animation-duration: 0.01ms` global ; l'état final est toujours affiché | aucun |
| Propriétés logiques et RTL | `css-layout`, `css`, `responsive-table` | `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start` ; jamais `ml`, `pr`, `left` dans le `sx` de MUI (RI-41) ; `direction: 'rtl'` donné à FullCalendar ; flèches de semaine inversées, heures et nombres non (RI-42, RI-59) | aucun |
| Tâches longues | `break-up-long-tasks`, `schedule-tasks-by-priority` | grille évaluée par morceaux de 50 ms, `scheduler.yield()` avec repli `setTimeout` (Safari) ; le créneau atteint passe d'abord ; un nouveau choix de séance **abandonne** le calcul en cours (jeton d'annulation maison, sans `TaskController` obligatoire) | aucun : c'est la règle déjà écrite dans `bench/studio/mesures.md` |
| Onglets, barre d'outils | `tabs`, `toolbar` | E2 n'a **ni onglets ni volet** ; la barre du bandeau a `role="toolbar"`, un nom, un seul arrêt et les flèches | `focusgroup` et son polyfill : non (Firefox et Safari ne l'ont pas) ; tabindex itinérant écrit à la main (question 11) |

## 7. Questions au coordinateur

| N° | Question | Proposition |
|---|---|---|
| 1 | Emplacement de ce plan : branche `doc/edt-09-e2-plan-travail` depuis `origin/main`, dossier `travaux-planner\edt-09-e2-plan`, fichier `docs/conception/emploi-du-temps/edt-09-e2-plan-travail.md` | accepter ; commit du plan seul, puis fiche de session |
| 2 | E1 n'a que trois codes : sans les codes non bloquants, l'état « Possible, mais » n'apparaît jamais. La suite d'E1 (tous les codes, refonte de `validerAffectation`) passe-t-elle **avant** le code d'E2 ? | **oui** : après la fusion d'EDT-03, finir E1, puis E2 ; E2 teste les trois états sur des données fictives |
| 3 | Le catalogue d'EDT-03 vit côté serveur (`explications.js`), textes français et anglais **dans le code**, sans arabe ; RI-28 veut les textes dans la traduction, en trois langues. Où le navigateur lit-il raison et solution du verdict ? | les **clés** du catalogue (`code`, clé de solution) dans le module partagé ou dans la réponse de la route ; les **textes** dans `i18n/planification/explications.{fr,en,ar}.js` comme le prévoit le § 5 d'EDT-03 ; l'arabe ajouté par E2 après la fusion, avec l'accord de Codex. À relayer à Codex **avant** la fin d'EDT-03 si possible |
| 3 bis | La « solution » d'un créneau impossible : texte du catalogue (« Choisissez une autre salle ») ou proposition calculée (« La salle B14 est libre à 10 h 15 », exemple du plan) ? | dans E2 : le texte du catalogue **et** la ressource nommée ; la proposition calculée vient avec l'onglet Séance (N-b), qui classe les créneaux possibles |
| 4 | `semaine.js` ne porte aucun nom (choix d'E1). L'écran doit nommer module, groupe, salle et enseignant | un bloc `libelles` **à part** dans la réponse de la route, lu par `libelles.js` : noms seulement, jamais de coordonnée ; le jeu du verdict reste sans nom |
| 5 | La route de lecture (contrôleur, routes, enregistrement) : E2 l'écrit-elle, ou Codex ? | **E2** : c'est une lecture courte sous `planning.lire`, sans écriture ; Codex garde `lots.js` (E3) |
| 6 | Zones présentes en E2 | bandeau en lecture (titre, vue, semaine précédente et suivante, état de l'emploi du temps), grille, barre d'état ; **pas** d'indicateurs, d'onglets, de volet ni d'À placer avant leurs étapes, aucune commande éteinte |
| 7 | RI-17 est bloquante dès E2, mais la couche clavier est l'étape E4. Que fait le clavier en E2 ? | E2 livre la **navigation** : un arrêt, flèches entre séances, Entrée ou Espace choisit la séance, flèches entre créneaux avec le verdict annoncé, Échap rend la main ; E4 ajoute le **déplacement** et la suite du tableau du § 4 |
| 8 | FullCalendar rend chaque séance comme un lien focusable : un seul arrêt de tabulation demande de lui retirer le focus et de poser nos rôles `grid` par-dessus. Si l'essai du pas 0 échoue ? | la question 20 revient avant E2 : une grille propre en CSS (`grid`), **la même** que le tableau du jour de N-a (avenant, § 6), plutôt que deux grilles |
| 9 | Le guide `accessibility` déconseille les régions nommées en nombre ; le plan nomme chaque zone | garder le plan (priorité au plan), avec trois régions au plus en E2 |
| 10 | Le plan annonce le squelette en `role="status"` ; les guides disent : `aria-busy` sur la zone, ne pas annoncer « Chargement… », annoncer le résultat | suivre les guides : `aria-busy`, puis une annonce à la fin (« Semaine du 12 janvier : 34 séances ») ou à l'échec ; le plan se corrige d'une ligne |
| 11 | Les guides proposent des polyfills (`focusgroup`, `popover`, `interestfor`) | **aucun** : tabindex itinérant écrit à la main, bulle de MUI ; écart noté dans le rapport de fin d'étape |
| 12 | Le « profil lent d'EP-18 » n'est chiffré nulle part | Chrome, processeur ralenti six fois et réseau « Slow 3G », par Playwright (CDP) ; le même profil pour toutes les étapes du studio |
| 13 | Qui voit l'entrée de menu ? `planning.lire` est donné à huit rôles (dont vie scolaire et salles) | entrée de menu pour le rôle 9, la direction et l'observateur (question 23 du plan) ; la route reste ouverte à `planning.lire`. Si c'est un choix de produit : au chef |
| 14 | Chemin des textes : le plan écrit `i18n/studioPlanification.{fr,en,ar}.js`, `equipe.md` des dictionnaires par domaine | garder le chemin du plan, un seul jeu pour le studio |
| 15 | Ouvrir à E2 les fichiers communs fermés en vague 1 (`App.jsx`, menu, `i18n/index.js`, `api.js`, enregistrement des routes) | oui, à la mise à jour de la fiche d'équipe pour la vague 2 ; E9 n'y écrit pas sans passer par l'intégratrice |

## 8. Tests et mesures

- **Serveur** : route de la semaine (200, 403, 404, isolation de deux écoles, aucun champ de contact, libellés seulement pour les entités de la semaine).
- **Unitaires du navigateur** : `navigationGrille.js` (bords, sens RTL), `verdictsGrille.js` (trois états, découpage en tâches, abandon d'un calcul périmé), rendu de la carte et du créneau (icône et mot, jamais la couleur seule).
- **Un test par raison disponible** (RI-52) : texte, ressource, solution, en trois langues.
- **Parcours Playwright** (`studio-e2.spec.cjs`) : ouvrir la semaine ; choisir une séance à la souris, au toucher et au clavier ; lire un verdict impossible et sa raison sans souris ; quatre états de la grille ; arabe en `dir="rtl"` ; 390 px ; direction en lecture sans commande d'écriture.
- **axe-core** : page, séance choisie, bulle ouverte, à 1 280 px et 390 px (`target-size` compris).
- **Mesures** (écrites dans la PR et dans `bench/studio/mesures.md`) : verdict d'un créneau et grille complète au navigateur, au profil lent, p50 et p95 ; plus longue tâche pendant le calcul (50 ms au plus) ; poids du premier chargement de la page (EP-19, 200 Ko) ; poids du jeu compressé (seuil de 100 Kio).
- **Régression** : la page actuelle `EmploiDuTempsAdmin` et le parcours `edtPdf` ne changent pas.

## 9. Rapport de fin d'étape

La description de la PR porte la grille du § 9 de `regles-interface.md`, le modèle de `equipe.md` § 7, et la ligne : « Guides du web moderne : <guides lus> ; appliqués ; écarts et leur raison » (fiche d'équipe, § 8), reprise du tableau du § 6.

## 10. Risques

- **EDT-03 tarde** : E2 ne commence pas ; rien ici ne dépend d'une date.
- **FullCalendar ne tient pas un seul arrêt** : question 8, décidée au pas 0, avant tout écran.
- **Le catalogue change à la fin d'EDT-03** : E2 ne recopie aucun texte du catalogue ; elle lit ses clés.
- **Les fichiers communs se croisent avec E9** : ordre des fusions fixé par le coordinateur (question 15).
- **Retour arrière** : une page, une route de lecture, un dossier de composants ; les retirer suffit, rien n'est écrit en base.

## 11. Avenant du 23 déc. : le jeu complet

| | |
|---|---|
| Décidé par | **le chef, le 23 déc. 2026** (outil de questions) : cette session prend le lot D2 à la place de la session « studio » ; la branche `feat/edt-09-e2-lecture` part **au-dessus de D1** (`feat/edt-09-e1b-refonte-validation`, `a2bffb97`), sans la modifier, et sa PR ne s'ouvre qu'après la fusion de D1 ; le verdict du navigateur est **complet** (proposition de la question 2 de la fiche de D1) |
| Dossier | `travaux-planner\edt-09-e2-lecture` |

**Constat du pas 0.** Le jeu de la semaine de D1 ne porte que ce que lisent les trois conflits (`evaluer`, `conflits.js`). Les autres règles de `evaluerRegles` (capacité et sa marge, type de salle, équipements, distanciel, disponibilité et vœux, plafond de la semaine, trajet, heures par jour, événements, plages déclarées, grille du régime, date passée, équipe) attendent un contexte que le jeu n'a pas. Sans lui, « Possible, mais » ne paraît jamais et le critère 2 du § 1 n'est pas tenu.

**Ce que le jeu gagne** (identifiants, heures et nombres seulement) :

| Champ | Contenu | Lu par |
|---|---|---|
| `aujourdhui` | la date du jour à l'école (`FUSEAU_ECOLE`) | `date_passee` |
| `salles` | toutes les salles : `id_salle`, `id_campus`, `disponible`, `capacite`, `capacite_max`, `marge_places`, `type_salle`, `equipements` | salle, capacité, trajet |
| `marges` | la marge de capacité de chaque date (`lireMargeSalle`) | capacité |
| `trajets` | minutes de chaque paire de campus, et la valeur par défaut | `trajet_campus` |
| `maxHeures` | `{ groupe, enseignant }` en heures | heures par jour |
| `evenements` | événements bloquants de la semaine : `id_evenement`, dates, heures, `portee`, `id_cible`, `niveau` (**sans titre**) | `evenement` |
| `plages` | par date, les plages déclarées en vigueur : `id_contrainte`, `gabarit`, `jours`, `debut`, `fin`, `cibles` (**sans phrase**) | plages |
| `groupes` (complété) | `effectif`, `niveau`, `annee`, `regime` de la filière | effectif, événements, grille |
| `enseignements` (complété) | `composante` (`type`, `type_salle_requis`, `equipements_requis`, `modalite`), `equipe` (services non refusés) | salle, équipe |
| `cours` | `{ id_cours, id_filiere }` | plages |
| `enseignants` | `id_user`, `statut` (permanent ou vacataire), `plafond` (heures par semaine) | disponibilité, plafond |
| `declarations` | déclarations qui chevauchent la semaine : `id_user`, `id_creneau`, `date_debut`, `date_fin`, `disponible`, `preference` (**sans raison**) | disponibilité, vœux |

**Ce qu'il ne porte jamais** : un nom, une coordonnée, un texte libre (raison d'indisponibilité, titre d'événement, phrase d'une plage). Les noms affichés viennent du bloc `libelles` de la route (réponse 4) ; le texte d'une raison vient des traductions d'après son code.

**Fichiers** :

- `shared/planning/verdict/capacite.js` : `evaluerCapaciteSalle` y passe ; `backend/services/planning/capaciteSalle.js` la réexporte (rien ne change pour ses appelants).
- `shared/planning/verdict/plages.js` : la partie pure de `plagesDeLaSeance` (jour, heures, salle visée, `concerne`) ; `concerne` y passe et `moteur/contraintes/place.js` la réexporte ; `plagesDeLaSeance.js` appelle le module. Fichiers du moteur touchés **pour ce seul déplacement**, sans changement de comportement (tests de MOT-13b inchangés).
- `shared/planning/verdict/contexte.js` : `contexteDePose(index, pose)` construit le contexte de `evaluerRegles` à partir du jeu indexé, comme `chargerContexte` le fait en base ; `evaluerPose(index, pose)` rend `{ verdict, violations }` et se passe à `evaluerGrille` (`evaluerPose`).
- `backend/services/planning/studio/semaineRegles.js` et `semainePersonnes.js` : les lectures nouvelles ; `jeuComplet.js` appelle `jeuDeLaSemaine` (D1, **inchangé**, ses tests aussi), puis ces lectures, et complète groupes et enseignements. Les plages gardent leur forme `parametres: { jours, debut, fin }`, celle que lit `plages.js`. Le numéro de version du jeu ne change pas : il sert au contrôle de concurrence des séances, pas au référentiel.

**Test de parité** : chaque scénario de `scenarios-regles.js` (D1) est rejoué deux fois, par `validerAffectation` et par `evaluerPose` sur un jeu bâti des mêmes données ; codes, ordre et `bloquant` doivent être identiques. Seul `introuvable` en est exclu : le navigateur ne pose que des entités du jeu.

**Blocs, un commit chacun, tests verts** : (1) `capacite.js` et `plages.js` déplacés ; (2) `contexte.js` et la parité ; (3) lectures du serveur ; puis le pas 1 du § 4 (route et libellés), et la suite du § 4. Le poids du jeu complet se mesure au pas 7 (seuil de 100 Kio, sinon chargement par vue, question 19 du plan d'EDT-09).

## 12. Pas 0, question 8 : la grille de la semaine en CSS (chef, 23 déc.)

**Essai jetable**, hors du dépôt : FullCalendar 6.1.20, vue `timeGridWeek`, cinq séances, Chrome par Playwright, en `ltr` et en `rtl`, avec axe-core 4.10.3.

- Les séances sortent de l'ordre de tabulation (`tabindex="-1"` posé dans `eventDidMount`) : aucun élément focusable n'y reste.
- La zone qui défile (`fc-scroller`) ajoute **un second arrêt** de tabulation, que l'on pourrait retirer.
- FullCalendar pose **ses propres rôles** : 1 `grid`, 2 `rowgroup`, 3 `row`, 7 `columnheader`, 19 `gridcell`. Notre `grid` ne peut pas s'y superposer. axe-core signale `aria-required-children` (1) et `aria-required-parent` (5), plus `scrollable-region-focusable` (1) et `color-contrast` (10).
- Ses cellules sont des **jours entiers**. Le studio, lui, rend un verdict par **(jour, créneau de l'école)**.

**Décision du chef** (question 20 d'EDT-09, outil de questions, 23 déc.) : **une grille propre en CSS** (`display: grid`), avec nos rôles `grid`, `row`, `columnheader`, `rowheader` et `gridcell`. Ses lignes sont les créneaux de l'école et ses colonnes les jours. Le tableau du jour de N-a la reprendra.

Ce qui change dans ce plan :

- `GrilleSemaine.jsx` n'importe pas FullCalendar. Chaque case (jour, créneau) est une `gridcell` qui porte ses séances et, une fois une séance choisie, son verdict. Les « événements d'arrière-plan » du pas 4 deviennent l'état de la case.
- Au pas 6, le sens de droite à gauche vient des propriétés logiques et de `dir`, et non de l'option `direction` de FullCalendar.
- Pour le glisser d'E3 : les événements natifs du pointeur et du clavier, sans `@fullcalendar/interaction`, que le studio n'importe plus. Aucune dépendance n'est ajoutée ni retirée.
- Les pages actuelles qui utilisent FullCalendar ne changent pas.

## 13. Pas 6 : la semaine sous 700 px (chef, 23 déc.)

La vision (§ 3.14) parle d'une « vue jour avec défilement entre les jours ». L'avenant nOS (§ 4.5.1) et ce plan (pas 6) parlent de « la liste des créneaux d'une ressource ». Le chef a tranché les trois points suivants le 23 déc., par l'outil de questions :

1. **Toute la semaine en une liste**, rangée par jour : un titre par jour, puis une ligne par créneau (heures, séances, verdict). Aucun contrôle de plus ; rien ne se perd (RI-39).
2. **Tous les créneaux**, ceux sans séance compris, avant comme après le choix d'une séance : la liste garde les cases de la grille, sa forme ne change pas au choix et le focus ne saute pas. Un jour sans ce créneau (case « Pas de créneau » de la grille) n'a pas de ligne : ce n'est pas un créneau.
3. **La largeur de la zone de la grille** décide, et non celle de l'écran (guides `size-aware-styling` et `responsive-table` : requête de conteneur). Le changement de composant se fait en JavaScript (`ResizeObserver`), parce qu'une requête de conteneur ne change pas les rôles. La liste garde les rôles `grid`, `row`, `rowheader` et `gridcell`, en **une colonne**. Elle reprend `CaseGrille` et la navigation : un seul arrêt de tabulation ; les flèches haut et bas suivent l'ordre de la liste, jour après jour ; gauche et droite n'ont pas de voisin.

Fichiers : `useZoneEtroite.js` (mesure de la zone), `ListeSemaine.jsx` (la liste), `VueSemaine.jsx` (aide, mesure, navigation et détail, communs aux deux formes) ; `GrilleSemaine.jsx` ne garde que la grille large ; `navigationGrille.js` gagne `enListe` (pur, testé) et `modeleGrille.js` gagne `joursDeLaListe` (pur, testé).
