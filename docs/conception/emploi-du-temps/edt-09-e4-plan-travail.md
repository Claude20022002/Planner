# EDT-09 · Étape 4 (clavier, « Déplacer vers… », tactile) · Plan de travail

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · mission d'équipe « studio de planification » |
| Plans qu'il exécute | [EDT-09](edt-09-studio-planification.md) (§ 4 « L'écran du studio », tableau des gestes au clavier, « Déplacer sans glisser », « Le glisser : ce que l'on mesure » ; § 8 ; § 9 étape 4 ; questions 21 et 36), [avenant nOS](edt-09-avenant-nos.md) (§ 4.5, organisation et clavier ; § 6, point 4 ; § 9), [vision](studio-planification.md) (§ 3.15, commandes visibles) ; visés par le chef le 21 déc. 2026 |
| Branche | `doc/edt-09-e4-plan-travail`, depuis `origin/main` (`48cc5213`, #608 fusionnée) ; dossier `travaux-planner\edt-09-e4-plan` |
| Rédigé par | l'équipe du studio (session Claude de VS Code), le 24 déc. 2026 vers 11 h 30, à la demande du coordinateur |
| Taille | M en deux PR (E4a, puis E4b au-dessus), sans migration, sans route nouvelle |
| État | **Validé : coordinateur, 24 déc., 12 h 18 (heure du poste), conditions a et b** (fonction M sans migration). **(a)** Pas 0 : la variable de build du nom du cookie CSRF a pour valeur par défaut le nom actuel (`__Host-csrf_token`), et seul le projet Playwright de mesure la change ; tout changement d'`api.js` ou de la logique CSRF passe en relecture par l'équipe 6 avant la PR ; jamais `NODE_ENV=production` avec des secrets réels. **(b)** Tant que le chef n'a pas répondu à la question 2, le clic sur une case occupée garde son comportement actuel ; le reste d'E4a se code d'abord. **Levée le 24 déc. à 14 h 18 : le chef a dit oui aux questions 1 et 2** (§ 7). Question 1 posée au chef par le coordinateur ; en attendant, le code suit le classement du § 3.15 de la vision (réversible). Questions 3 à 7 tranchées comme proposé (§ 7) |

Ce document ne change pas les plans visés. Il dit dans quel ordre E4 se code, quels fichiers elle touche, comment elle se mesure et ce qu'il reste à trancher. Si ce document et les plans visés se contredisent, les plans visés l'emportent, puis `regles-interface.md`, puis `DESIGN.md`.

## 1. Ce que livre E4, et quand elle est finie

**E4 d'après le plan (§ 9)** : « couche clavier, `role="status"`, clic puis clic, toucher puis toucher, palette, axe-core ». Le plan de travail d'E3 lui ajoute « Échanger avec… », le changement de salle depuis l'écran (avec N-b) et le point ouvert du clic sur une case occupée (§ 3). La décision du chef du 24 déc. lui ajoute **la mesure du verdict pendant le geste sur le build**.

**Ce qui existe déjà** (E2 et E3, lu dans le code le 24 déc.) :

- un seul arrêt de tabulation dans la grille et dans la liste sous 700 px ; flèches entre séances et entre cases, Début et Fin (`navigationGrille.js`, `useNavigationGrille.js`) ;
- Entrée ou Espace choisit une séance ; avec une séance choisie, chaque pas de flèche annonce le verdict de la case en `role="status"` ; Échap rend la main ;
- le glisser à la souris (Pointer Events), le clic puis clic (choisir, puis cliquer une case), Annuler et Refaire au clavier (Ctrl+Z, Ctrl+Maj+Z) ;
- **ce qui manque** : poser au clavier (Entrée sur une case, une séance étant choisie, ouvre aujourd'hui le détail de la case), Page précédente et suivante, F6, le menu de la séance, « Déplacer vers… », la palette, la feuille des raccourcis, le toucher puis toucher vérifié au doigt.

**Finie quand** (chaque point a son test, § 8) :

1. **au clavier**, une séance choisie se pose par Entrée sur une case possible : la même carte `deplacer` entre dans le lot qu'au glisser (RI-50). Sur une case impossible, Entrée annonce la raison et la séance reste choisie ; sur une case où le seul bloquant est forçable, Entrée ouvre « Poser quand même » pour un compte qui a `planning.forcer` ;
2. **Page précédente et Page suivante** changent de semaine, le lot gardé ; **F6 et Maj+F6** passent de zone en zone (bandeau, indicateurs, grille, volet, barre de suivi) et le focus revient où il était ;
3. **le menu de la séance** s'ouvre par Maj+F10, la touche Menu ou le clic droit. Il offre en E4 « Déplacer vers… » et « Changer de salle ». Les autres entrées du plan (« Verrouiller », « Réarranger autour », « Historique ») n'y figurent pas tant que leur étape n'est pas là : **aucune commande éteinte** (règle d'E2) ;
4. **« Déplacer vers… »** est une fenêtre qui liste les cases de la semaine, **les possibles en tête**, chacune avec son verdict (icône et mot) et sa raison. Elle propose aussi la salle, les salles libres en tête. Le choix pose la même carte qu'au glisser ;
5. **au téléphone** (390 px, liste de la semaine), toucher une séance la choisit et toucher une case la pose (RI-40). Au doigt sur tablette, le glisser marche comme à la souris ;
6. **la palette** (Ctrl+K) cherche une commande ou une séance par son nom, et **la feuille des raccourcis** (Ctrl+/) les liste tous ; chaque raccourci est déclaré par `aria-keyshortcuts` ; aucune combinaison Ctrl+Alt ; aucune touche simple hors de la liste du lot (WCAG 2.1.4, question 36) ;
7. axe-core sans violation à 1 280 px et 390 px, menu, fenêtre, palette et feuille ouverts ; textes en trois langues, page juste en `dir="rtl"` (les flèches gauche et droite s'inversent) ; réduction des animations : aucune transition ;
8. les mesures sont écrites dans la PR (§ 6) : **verdict pendant le geste sur le build**, au glisser et au clavier, au profil lent ; poids ajouté au premier chargement ; temps d'ouverture de « Déplacer vers… » sur une semaine de la taille d'une filière.

## 2. Préalables

| Préalable | État le 24 déc. à 11 h 30 | Ce qu'E4 en attend |
|---|---|---|
| **E2** (#608) | fusionnée (`48cc5213`) | la grille, la navigation, la barre d'état |
| **E3a** (#653) | en brouillon, jusqu'à S-2 et S-3 (Codex, côté serveur) | `POST /lots` accepte `deplacer` et `changer_salle` (question 4 d'E3) |
| **E3b** (#654) | ouverte, au-dessus d'E3a ; deux correctifs en cours (carte du lot, heures placées) | le glisser, le lot, la barre de suivi, le volet ; E4 part de sa tête |
| Question 21 du plan d'EDT-09 | **ouverte** : « vérifiées par le test de cinq planificateurs avant le code d'E4 » | voir le § 7, question 1 |

**Aucun code d'E4 avant la fusion d'E3b**, sauf le pas 0 (mesure), qui ne touche qu'aux outils des parcours.

## 3. Périmètre

**Dans E4** : la couche clavier (pose, pages, F6), le menu de la séance, « Déplacer vers… » avec la salle, « Échanger avec… » (question 3), le toucher puis toucher, la palette et la feuille des raccourcis, le plein écran (vision, besoin 9 du chef), la mesure sur le build.

**Hors E4** :

| Ce qui n'est pas dans E4 | Étape qui le porte |
|---|---|
| Tableau du jour par ressource, flèches haut et bas entre ressources, N et B | N-a, N-d |
| Réarrangement autour, Garder, Ajuster, Annuler un réajustement (G, A, Suppr dans le lot) | E7 |
| Verrouiller, « À placer » | E5 |
| Historique, « Annuler ce lot », écart au publié | E6 |
| Changer l'enseignant depuis l'écran | N-b (onglet Séance) |
| Onglets du contenu (Tableau, Problèmes, Séance, Règles) | N-a, N-b, N-c |
| S-2 et S-3 (studio fermé en 403 à l'intervenant et à la vie scolaire ; `dansPortee` d'`indicateurs.js`) | Codex, côté serveur, sur E3a |

**Le clic sur une case occupée** (point ouvert d'E3, § 3) : tranché par le chef le 24 déc. (§ 7, question 2) ; il se code dans E4a (pas 1).

**Point de relecture d'écran pour E4** (relevé le 24 déc. avec les correctifs d'E3b, sans changement avant E4, coordinateur) : une carte du volet Changements dont le cours n'a pas de libellé affiche encore « Séance {{id}} » (`lot.seance`), donc un identifiant. La relecture d'E4 (grille du § 9 des règles, point 10) dit ce qui le remplace.

**Mise en page à 1 280 px, à reprendre dans E4a** (relevé le 24 déc. par la CI de #654) : avec le menu de l'application et le volet Changements, la zone de la grille fait moins de 700 px à 1 280 px, et la semaine passe en liste (`useZoneEtroite`, seuil de la vision, § 3.14). C'est la limite connue de la PR d'E3b ; en attendant, les parcours d'E2 et d'E3 ouvrent la grille à 1 440 px. E4a propose au coordinateur une mise en page où la grille tient à 1 280 px (volet repliable ou plus étroit, par exemple), sans changer le seuil, puis remet un parcours de la grille à 1 280 px.

## 4. Les pas, dans l'ordre

**Pas 0. Connexion du parcours à un build** (S, avant tout code d'écran ; peut commencer avant la fusion d'E3b). La nuit du 24 déc., le build servi par `vite preview` refusait la connexion du parcours (`TOKEN_MISSING`), même avec le nom du cookie CSRF du développement. E2 avait pourtant mesuré sur un build le 23 déc. (`bench/studio/mesures.md`). Deux causes à vérifier, dans l'ordre :

1. **la cible du mandataire.** `vite preview` reprend `server.proxy` de `vite.config.js`, dont la cible se lit dans `VITE_PROXY_TARGET` **au lancement de `vite preview`**, sinon `http://localhost:5000`. Lancé sans elle, l'aperçu envoie `/api` à un autre serveur que celui du parcours (le port 5001 en a eu un autre le 24 déc.) ;
2. **le nom des cookies.** Un build de production lit `__Host-csrf_token` (`api.js:9`), alors que le serveur du parcours, hors `NODE_ENV=production`, pose `csrf_token` (`backend/config/authCookies.js:10-14`).

**Proposition** : un projet Playwright de mesure à part (`playwright.mesures.config.cjs`), dont le site est `vite build` puis `vite preview` avec `VITE_PROXY_TARGET` et `VITE_API_URL=/api`. Le nom du cookie CSRF du build se règle par une variable de build (`VITE_COOKIE_CSRF`, lue par `api.js` avec la valeur actuelle par défaut), jamais par `NODE_ENV=production` côté serveur : ce mode réclame des secrets, et aucune vraie valeur ne sert à un essai (règle du coordinateur, 24 déc.). Si la cause 1 suffit, `api.js` ne change pas. Le pas finit quand la mesure d'E3 (20 gestes au profil lent, `STUDIO_MESURES=1`) tourne sur le build. Son chiffre va dans la PR d'E4a et dans `bench/studio/mesures.md`.

**E4a, déplacer sans glisser** (M) :

1. **Pose au clavier, et clic sur une case occupée** (réponse du chef à la question 2) : pour un compte qui écrit, une séance étant choisie, le clic sur une case qui contient une autre séance dépose la séance choisie ; pour un compte qui lit seulement, rien ne change. Dans `useNavigationGrille`, Entrée sur une case, une séance étant choisie, appelle le même dépôt que le clic (`deposerClic` de `VueSemaine`) ; le détail de la case passe à Maj+F10 (question 4). Échap rend la main, comme aujourd'hui ;
2. **Pages et zones** : Page précédente et suivante (semaine, lot gardé) ; F6 et Maj+F6 entre les régions nommées, focus rendu (`useZonesStudio.js`, nouveau) ;
3. **Menu de la séance** (`MenuSeance.jsx`, nouveau) : Maj+F10, la touche Menu, le clic droit ; « Déplacer vers… » et « Changer de salle » ;
4. **« Déplacer vers… »** (`DeplacerVers.jsx` et `choixDeplacer.js`, nouveaux) : liste des cases de la semaine triées par verdict (possible, possible mais, impossible), puis par jour et heure ; salles triées de même. Le calcul est pur, sur le jeu plus le lot, par l'évaluateur partagé déjà chargé (`useVerdictsGrille`) ; aucun appel au serveur ;
5. **Toucher puis toucher** : la liste sous 700 px reprend le choix puis la pose ; essai au doigt simulé (`hasTouch`, `page.tap`) à 390 px ;
6. **Tests** : unitaires de `choixDeplacer.js` et des touches ; parcours simulé et réel (`studio-e4.spec.cjs`, `studio-e4-reel.spec.cjs`) ; axe-core ; mesures.

**E4b, commandes** (M, au-dessus d'E4a) :

1. **Palette** (`PaletteStudio.jsx`, nouveau, en import dynamique) : Ctrl+K ; commandes du studio et séances de la semaine par leur nom ;
2. **Feuille des raccourcis** (`FeuilleRaccourcis.jsx`, nouveau, en import dynamique) : Ctrl+/ ; un seul jeu, tiré d'une table (`raccourcisStudio.js`), qui sert aussi aux `aria-keyshortcuts` ;
3. **« Plus »** dans le bandeau : ce que le § 3.15 de la vision n'y met pas en visible (question 1) ;
4. **« Échanger avec… »** (question 3) ;
5. **Plein écran** : l'API Fullscreen sur la région du studio, avec repli si le navigateur la refuse ;
6. **Tests** : unitaires de la table des raccourcis (aucun doublon, aucune touche simple hors du lot, aucun Ctrl+Alt) ; parcours ; axe-core.

## 5. Les fichiers et leurs propriétaires pendant E4

| Fichier | Créé ou modifié | Propriétaire proposé |
|---|---|---|
| `frontend/playwright.mesures.config.cjs`, `frontend/tests/parcours/studio-mesures.spec.cjs` (pas 0) | créés | équipe du studio |
| `frontend/src/services/api.js` | modifié (une ligne, seulement si la cause 2 du pas 0 l'exige) | équipe du studio |
| `useNavigationGrille.js`, `navigationGrille.js`, `VueSemaine.jsx`, `CaseGrille.jsx`, `ListeSemaine.jsx`, `StudioPlanification.jsx`, `BandeauStudio.jsx` | modifiés | équipe du studio |
| `MenuSeance.jsx`, `DeplacerVers.jsx`, `choixDeplacer.js`, `useZonesStudio.js`, `PaletteStudio.jsx`, `FeuilleRaccourcis.jsx`, `raccourcisStudio.js` et leurs tests | créés | équipe du studio |
| `frontend/src/i18n/studioPlanification.{fr,en,ar}.js` | modifiés | équipe du studio |
| `frontend/tests/parcours/studio-e4*.spec.cjs`, `outilsStudio.cjs` | créés, modifié | équipe du studio |
| `bench/studio/mesures.md` | modifié (chiffres du build) | équipe du studio |
| `backend/**`, `shared/planning/verdict/**` | **aucun changement** | — |
| `docs/plan/modules/EDT-emploi-du-temps.md`, `suivi.md` | modifiés | coordinateur |

Si E4 révèle un manque dans l'évaluateur ou dans `POST /lots`, c'est une question au coordinateur avant tout code. Si le coordinateur répartit E4 entre plusieurs agents, ce tableau devient celui de la fiche d'équipe.

## 6. Mesures

| Mesure | Comment | Seuil |
|---|---|---|
| Verdict pendant le geste, glisser et clavier | 20 gestes, profil lent (processeur divisé par six, latence 2 s, 50 Ko/s), **build** servi par `vite preview` (pas 0) ; médiane, 95ᵉ centile, maximum | 400 ms au 95ᵉ centile (RI-51) ; au-delà, « vérification… » doit s'afficher |
| Ouverture de « Déplacer vers… » | du raccourci à la liste triée, build, profil lent, jeu d'une filière (`bench/studio/jeu-fictif.mjs`) | à écrire au pas 0 avec le coordinateur |
| Poids ajouté au premier chargement | `vite build`, morceau de la page du studio et morceau principal, en gzip, avant et après | palette et feuille en import dynamique (EP-19) : le morceau principal ne grossit pas |

Pour repère : en E3, au serveur de développement, le verdict pendant le geste donnait 3 581 ms au 95ᵉ centile ; E2 donnait sur le build 1 145 ms pour le choix d'une séance au clavier (`bench/studio/mesures.md`). **Si le build dépasse 400 ms**, E4a ne corrige pas le calcul du verdict elle-même : elle l'écrit dans sa PR et la question va au coordinateur, avec le profil CPU.

## 7. Questions (chacune avec sa proposition)

1. **Les cinq commandes visibles et le test de cinq planificateurs (question 21 du plan, au chef).** Le plan veut ce test « avant le code d'E4 ». Il n'a pas eu lieu, et le studio n'est pas en service. **Proposition** : coder E4 avec le classement du § 3.15 de la vision (Vue, Annuler et Refaire, Appliquer, Publier quand E6 l'apporte, « À placer » quand E5 l'apporte ; le reste dans « Plus », le clic droit et la palette) ; faire le test pendant l'essai (N-f), puis déplacer une commande si le test le demande. Ce n'est qu'un ordre de boutons, sans effet sur les données. **Réponse du chef (24 déc., 14 h 18) : oui.** E4 se code avec le classement du § 3.15 ; le test de cinq planificateurs se fait pendant l'essai (N-f), et une commande ne bouge que si le test le demande.
2. **Le clic sur une case occupée, une séance étant choisie (au chef, c'est le geste).** Aujourd'hui il choisit l'autre séance. **Proposition** : pour un compte qui écrit, une séance étant choisie, le clic sur la case dépose la séance choisie, même sur la carte d'une autre ; pour choisir l'autre, Échap puis clic. Pour un compte qui lit seulement, rien ne change. **Réponse du chef (24 déc., 14 h 18) : oui.** Pour un compte qui écrit, une séance étant choisie, le clic sur une case occupée dépose la séance choisie ; pour choisir l'autre séance : Échap, puis clic ; pour un compte qui lit seulement, rien ne change.
3. **« Échanger avec… » en E4 ?** Le serveur valide l'état final (question 5 d'E3) : deux cartes `deplacer` qui échangent leurs places passent. **Proposition** : oui, en E4b, comme deux cartes d'un même pas du lot (un seul Annuler) ; si le lot ne sait pas encore porter deux cartes en un pas, « Échanger avec… » passe à E7, qui apporte les groupes.
4. **Entrée sur une case occupée.** Entrée ouvre aujourd'hui le détail de la case (E2). **Proposition** : sans séance choisie, Entrée garde ce rôle ; une séance étant choisie, Entrée pose, et le détail reste à Maj+F10.
5. **Salles dans « Déplacer vers… ».** **Proposition** : les salles de la semaine que le jeu connaît (`libelles.salles`), libres en tête ; une carte qui change d'heure et de salle reste **une** carte `deplacer` avec `id_salle` (question 4 d'E3).
6. **Semaines dans « Déplacer vers… ».** **Proposition** : la semaine affichée seulement ; une autre semaine s'ouvre par Page suivante, le lot gardé, puis on reprend le geste. Charger plusieurs semaines changerait le jeu et sa mesure (E1).
7. **Base des PR.** **Proposition** : E4a part de `main` dès qu'E3b y est ; le pas 0 peut partir de la tête d'E3b, sur sa propre branche.

## 8. Tests

| Point du § 1 | Test |
|---|---|
| 1 | unitaires de la touche Entrée (case possible, impossible, forçable) ; parcours réel : pose au clavier puis « Appliquer », même lot qu'au glisser ; parcours : une séance choisie, clic sur la carte d'une autre séance, la carte entre dans le lot (compte qui écrit) ; Échap puis clic choisit l'autre ; compte qui lit : le clic choisit, comme avant |
| 2 | parcours : Page suivante puis précédente, le lot gardé ; F6 fait le tour des zones et rend le focus |
| 3, 4 | unitaires de `choixDeplacer.js` (tri, case libérée par le lot, salle occupée) ; parcours : menu par Maj+F10 et par clic droit, choix d'une case et d'une salle |
| 5 | parcours à 390 px avec `hasTouch` : toucher, toucher, carte dans le lot |
| 6 | unitaire de la table des raccourcis ; parcours : Ctrl+K trouve une séance, Ctrl+/ liste les touches |
| 7 | axe-core à 1 280 et 390 px, menu, fenêtre, palette et feuille ouverts ; arabe ; réduction des animations |
| 8 | `studio-mesures.spec.cjs` sur le build (pas 0) |

Chaque correctif fait pendant la relecture reçoit son test de régression, et on montre qu'il échoue sur le code d'avant.

## 9. Rapport de fin d'étape

Pour chaque PR : la grille de relecture d'écran (`regles-interface.md`, § 9) ; les mesures du § 6 ; la ligne « Guides du web moderne : guides lus ; appliqués ; écarts et leur raison » (`docs/plan/code-moderne.md`) ; la relecture de chaque texte ajouté contre RI-60 ; la fiche de session et son prompt de reprise.

## 10. Risques

| Risque | Parade |
|---|---|
| Entrée change de sens dans la grille (détail, puis pose) | la question 4 ; un test par sens ; la feuille Ctrl+/ le dit |
| Un raccourci du studio prend une touche du lecteur d'écran ou du navigateur | aucune combinaison Ctrl+Alt ; Ctrl+K et Ctrl+/ seulement dans le studio ; essai avec NVDA avant la PR d'E4b |
| Le verdict sur le build dépasse 400 ms | écrit dans la PR, question au coordinateur avec le profil CPU (§ 6) ; E4 ne touche pas à l'évaluateur |
| « Déplacer vers… » lent sur une grosse filière | tri pur et mesuré (§ 6) ; calcul à l'ouverture seulement |
| Le pas 0 réclame un secret réel | arrêt et question au coordinateur ; aucun `NODE_ENV=production` sans secrets d'essai produits pour l'occasion |
| Retour arrière | les deux PR sont additives ; sans elles, le studio garde le glisser et le clic puis clic d'E3 |
