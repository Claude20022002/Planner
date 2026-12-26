# EDT-09 · Lot P1 (tableau du jour) · Plan de travail

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · EDT-09, lot parallèle P1 de l'[avenant 2](edt-09-avenant-videos.md) (§ 8.3, § 12) ; N-a de l'[avenant 1](edt-09-avenant-nos.md) (§ 4.5.1) |
| Branche | `feat/edt-09-p1-tableau`, dossier `..\travaux-planner\edt-09-p1-tableau`, depuis `origin/main` (`9af441bb`) |
| Rédigé par | session Claude « tableau » (VS Code, Opus 5.5), le 2026-12-25 |
| Taille | M (plus un sous-lot serveur de taille S si la question 1 le retient) |
| Dépend de | E2 (faite, sur `main`) ; **visa du chef sur l'avenant 2**, puis visa de ce plan |
| **Validé** | **par Claude20022002 le 2026-12-25 vers 12 h 13** (« le plan est visé, commence le pas 1 »), sans réponse écrite aux questions : **les propositions du § 3 valent réponses**. Le sous-lot serveur P1-0 (question 1, portée) demandera son accord explicite avant le pas 4 |

> **Décision du 25 déc. sur P1-0** (relayée par le coordinateur, session « Studio de planification EDT-09 », message reçu vers 14 h 35) : le chef accepte la portée de P1-0.
>
> - `GET /api/studio-planification/semaine?vue=ecole` donne **toutes les salles, même vides**. Les enseignants (avec leur département), les groupes et les enseignements **suivent la portée du compte**. Hors de la portée, la réponse est un **404**.
> - P1-0 est codé **dans cette branche, avant le pas 4**, avec sa ligne dans `routes.declarees`, en **commits à part**.
> - **L'équipe 6 le relit avant la PR.**
> - La question 1 (§ 3) et les lignes de P1-0 aux § 5, § 7 et § 9 sont donc retenues.
>
> **Règle confirmée par le chef le 26 déc. vers 18 h 03** (relayée par le coordinateur), qui remplace la phrase du 404 ci-dessus pour la vue de l'école : « Vue de l'école : les noms hors de la portée du compte sont absents, sans 404. Le 404 reste pour un groupe ou un enseignant demandé par son identifiant. » Question close.

## 1. Objet et critère de « terminé »

Livrer, dans un dossier à lui, **le composant du tableau du jour** du studio, que la piste S (Codex) branchera dans l'onglet « Tableau » (lot S2). P1 ne touche aucun fichier commun du studio.

P1 est fini quand :

1. le tableau montre **une ligne par ressource et une colonne par créneau du jour** de l'école, avec le jour, les flèches jour précédent et suivant, et le compte en tête de chaque ligne et de chaque colonne (« 8 h 30 · 38 », « B12 · 40 places · 6 ») ;
2. **« Regrouper par »** offre Enseignants, Salles, Enseignements, Départements, Groupes (Salles par défaut), et les groupes emboîtés se lisent (un CM sur la ligne de la promotion, ses TD et TP marqués « pris par le CM ») ;
3. le **zoom** (75 %, 100 %, 125 %) et le **plein écran** marchent, retenus par personne, sans casser le clavier ni Échap ;
4. **pendant le glisser et pendant le choix au clavier, toutes les cases visibles** prennent leur verdict (icône, mot et teinte ; jamais la couleur seule), avec une pastille sous le pointeur ; la case atteinte a son verdict en **moins de 400 ms au 95ᵉ centile** au profil lent ; au-delà, les cases se remplissent **par rangées**, à partir de celle du pointeur ;
5. après la dépose, un **panneau** dit ce que le déplacement a touché, avec « Ouvrir la séance », « Annuler ce déplacement » et « Demander à l'assistant » (absent sans IA) ; il ne se ferme pas seul, et sa phrase est annoncée en `role="status"` ;
6. le **clavier de l'avenant 1** marche : un seul arrêt de tabulation, flèches, pages, Début et Fin, Espace ou Entrée, Échap ; le sens se miroite en arabe ;
7. sous 700 px, le tableau devient **la liste des créneaux d'une ressource**, en « toucher, puis toucher » ;
8. l'**interface** du composant (§ 4.2) est écrite ici, et la piste S peut le brancher sans le modifier ;
9. les modules purs ont leurs tests (`node --test`), le parcours du lot est écrit, les mesures sont dans la PR (RI-37), et `verifier-neutre` est propre.

## 2. Ce qui existe

| Ce qui existe | Où | Ce que P1 en fait |
|---|---|---|
| Jeu complet de la semaine, **toute l'école** (séances, créneaux, groupes avec `id_groupe_parent` et régime, salles avec capacité et type, enseignants avec statut et plafond, règles) | `backend/services/planning/studio/semaine.js`, `jeuComplet.js`, `semaineRegles.js:30-56`, `semainePersonnes.js` | lu tel quel ; le jour est un filtre sur `date_seance` |
| Libellés (noms), **seulement les entités des séances de la semaine et celle de la vue** | `libelles.js:11-24` | **manque** : le nom des salles sans séance, le département des enseignants (question 1) |
| Route `GET /semaine?vue=&id=&semaine=`, vue obligatoire (groupe, enseignant ou salle) | `studioPlanificationController.js:14-40`, `studioPlanificationRoutes.js:26-32` | **manque** : une vue sans entité (question 1) |
| Évaluateur unique, par tranches (`evaluerGrille`, `evaluerPose`, `indexerJeu`) | `shared/planning/verdict/grille.js:21-45` | importé en lecture ; P1 l'appelle par rangées |
| Créneau de la pose selon le régime du groupe, case actuelle | `verdictsGrille.js:22-45` (`creneauDeLaPose`, `estLaCaseDeLaSeance`) | importés en lecture |
| Décision du dépôt, case sous le pointeur, seuil de 4 px | `glisser.js` (« le tableau du jour le reprendra ») | importés en lecture |
| Couleur du verdict selon le thème clair ou sombre | `couleursVerdict.js` | importé en lecture |
| Formateurs de dates gardés par langue | `formats.js` | importé en lecture |
| Raisons d'EDT-03 et leur texte | `raisons.js`, `useRaisons.js` | importés en lecture |
| Navigation de la grille de la semaine (jour en colonne, bande en ligne) | `navigationGrille.js` | **pas reprise** : le tableau a d'autres axes (ressource en ligne, page = jour) ; module à lui |
| Mesures d'E2 au navigateur : le **rendu**, pas le calcul, coûte (choix d'une séance 1 067 à 1 145 ms p95 à ×6, sur 30 cases ; styles `sx` et bulles par case) | `bench/studio/mesures.md`, série du 23 déc. | règle de P1 : cases sans `sx`, une seule bulle, `memo` (§ 4.4) |
| Tests du site : `node --test` sur `src/**/*.test.js`, **aucun test de composant** ; parcours Playwright | `frontend/package.json:12` | la logique vit dans des modules purs testés ; le rendu est vérifié par le parcours (question 8) |

**Ce qui gêne.** Un tableau du jour d'une école de taille moyenne compte 40 à 80 salles et 6 à 12 créneaux, soit **240 à 960 cases**, contre 30 pour la semaine d'un groupe. Le calcul tient (17,7 ms p95 pour une grille entière au banc d'E1, à 12 000 étudiants). Le rendu, lui, a déjà dépassé 400 ms sur 30 cases. C'est le risque principal de P1.

## 3. Questions (chacune avec sa proposition)

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | **Données du tableau.** Le tableau veut toutes les salles (même vides, avec leur nom) et le département des enseignants, sans entité de vue. Qui l'écrit ? | un **sous-lot serveur P1-0**, de taille S, dans cette branche : `GET /api/studio-planification/semaine?vue=ecole&semaine=` rend le même jeu et des libellés élargis (toutes les salles disponibles ; enseignants du jeu avec `departement`) ; compte limité : les lignes Enseignants, Groupes, Enseignements et Départements suivent sa portée, Salles reste entière (salle = ressource de l'école, décision du 23 déc.). Fichiers : `libelles.js`, le contrôleur et les routes du studio, `api.js`, et leurs tests. **Relu par l'équipe 6 avant la PR, visé par le chef (portée)**. À défaut, la piste S l'écrit et P1 reçoit les données par ses propriétés | | pas 4 |
| 2 | **Que veut dire « Départements » ?** | le département de l'enseignant (`Enseignants.departement`, déjà en base) ; le regroupement range **les lignes d'enseignants en sections** par département (en-tête de section avec son compte). Ce n'est pas une ligne par département, puisqu'une case n'y porterait plus une seule ressource | | pas 2 |
| 3 | **Déposer sur une autre ligne** change quoi ? | **Salles** : le créneau et la salle, et toute la vue est cible. **Autres regroupements** : seules les lignes de la séance sont cibles (on change le créneau). Les autres lignes ne sont pas évaluées : hachure, tiret et mot « Pas sur cette ligne ». Changer d'enseignant passe par la fiche (P3), jamais par un glisser | | pas 3 |
| 4 | **Plein écran** : l'API du navigateur ou dans la fenêtre ? | **dans la fenêtre** : le conteneur du studio passe en `position: fixed` sur toute la fenêtre, en-tête commun compris. L'API du navigateur prend Échap pour elle (on ne pourrait plus renoncer à un glisser), et l'iPhone ne la donne pas. Échap renonce d'abord au geste en cours, puis sort du plein écran. P1 porte le bouton et l'état (`pleinEcran`, `onPleinEcran`) ; S2 applique la classe au conteneur, qui est à lui | | pas 5 |
| 5 | **Zoom** : quoi, et retenu où ? | trois crans (75, 100, 125 %), par une variable CSS sur le tableau (taille des cases et du texte) ; retenu **par personne** dans le stockage du navigateur (lu et écrit sous `try`, défaut 100 %), comme le regroupement ; Ctrl+molette et Ctrl++ restent au navigateur | | pas 5 |
| 6 | **Traductions** : où ? | dictionnaires du lot, `frontend/src/i18n/studioPlanification/tableau.{fr,en,ar}.js` (dossier nouveau, equipe.md § 2.5), mêmes clés dans les trois langues et un test qui le vérifie ; **les trois lignes d'inscription dans `i18n/index.js` sont demandées à la piste S** (fichier commun), ou m'en sont confiées | | pas 1 |
| 7 | **Remplissage par rangées** : toujours, ou seulement au-delà de 400 ms ? | **toujours** : les rangées sont évaluées de la ligne du pointeur vers l'extérieur, et chaque tranche publie ses cases. Quand c'est rapide, tout paraît d'un coup ; quand c'est lent, la bascule vient seule, sans seuil à détecter ni second chemin de code | | pas 3 |
| 8 | **Vérifier le rendu avant S2**, alors que le composant n'est branché sur aucune page | logique dans les modules purs (`node --test`) ; le parcours `frontend/tests/parcours/studio-p1-tableau.spec.cjs` est écrit dans P1 et **tourne dès S2** ; la mesure au navigateur à ×6 (repères `performance.mark` posés par P1) se fait **au branchement**. La mesure du calcul se fait au banc de Node, dans un fichier nouveau `bench/studio/tableau.mjs`, avec une série ajoutée à `bench/studio/mesures.md` (fichier partagé : je demande l'accord). **La PR de P1 part avec celle de S2**, ou après, pour que rien ne soit mort sur `main` | | pas 7 |
| 9 | **Épingler et ouvrir** (carte) et « Demander à l'assistant » (panneau) | chaque bouton n'existe que si la piste S donne le rappel (`onVerrouiller` : E5 ; `onOuvrirSeance` : P3 ; `onDemanderAssistant` : IA activée). Il n'y a **pas de bouton éteint** (règle de l'avenant 1, § 4.5.5) | | non |
| 10 | **La barre** : quoi dans P1 ? | **dans P1** : « Chercher une séance » (local : met en avant les cartes qui répondent, dit leur nombre, Entrée va à la première), « Regrouper par », un filtre de campus (Salles), le zoom et le plein écran. **Hors de P1** : « Période · Toutes ⌄ », que le jeu de la semaine ne porte pas (avec T1 ou S2), et les filtres de filière et de niveau, qui reviennent à la portée du compte (question 1) | | pas 5 |
| 11 | **Séance hors de la portée du compte** (vue Salles d'un compte limité à une filière) | la carte est visible, non saisissable, avec une icône et le mot « Hors de votre portée » ; le serveur la refuserait de toute façon | | pas 2 |
| 12 | **Touches N et B** (notes et signets, P5) et **Maj+F10** (menu de la séance d'E4a) | rappels facultatifs `onNote`, `onSignet` et `onMenu(seance, ancre)` ; sans eux, la touche ne fait rien et n'est pas annoncée. Le menu d'E4a reste à la piste S | | non |
| 13 | **Jour sans créneau** (dimanche) et passage d'une semaine à l'autre | Page précédente et Page suivante sautent les jours sans créneau ; au bord de la semaine, P1 appelle `onChangerJour(date)` et la piste S relit la semaine (le jeu est hebdomadaire) | | pas 4 |
| 14 | **Les groupes emboîtés** (hypothèse de l'avenant 1, à valider au code) | dans Groupes, une séance de CM se pose sur la ligne de sa promotion (`id_groupe_parent`), et chaque ligne de TD ou de TP descendante montre sur ce créneau une hachure et le mot « CM ». La hiérarchie vient de `jeu.groupes`, déjà lue par `modeleGrille.js:21-26` | | pas 2 |

**Réponses du coordinateur (25 déc., message de 12 h 54)** :

- **q. 8** : accord pour `bench/studio/tableau.mjs` et pour une section à moi dans `mesures.md` (j'ajoute des lignes, je n'en change aucune) ; la PR de P1 part avec S2 ou après.
- **q. 6** : les trois lignes de `i18n/index.js` restent à la piste S (session « Studio EDT »), qui les pose dans S1.
- **q. 4** : la classe du plein écran sur le conteneur est posée par la piste S, dans S2.
- **q. 1** : le sous-lot P1-0 attend l'accord explicite du chef, que le coordinateur lui présente, avant le pas 4. *Accord donné le 25 déc. (voir la décision en tête du plan).*

La piste S n'est plus tenue par Codex mais par une session Claude de VS Code (décision du chef, 12 h 17). Partout où ce plan nomme Codex pour la piste S, il s'agit de cette session.

## 4. Solution

### 4.1 Principe

Un composant d'affichage et de geste, **sans état serveur à lui**. Il reçoit le jeu de la semaine (le lot déjà appliqué par la piste S, comme la grille de la semaine), ses libellés et le jour. Il calcule son modèle (lignes, colonnes, cases, comptes) par des **fonctions pures**, évalue les poses par l'évaluateur unique, et **rend chaque décision à la piste S par des rappels**. Il n'écrit rien dans le lot et n'appelle aucune route. Le lot, Appliquer, la phrase-indicateur, le forçage et le menu de la séance restent à la piste S.

```mermaid
flowchart LR
    S[Piste S : StudioPlanification<br/>lot, Appliquer, phrase-indicateur] -- jeu + lot, libellés, date, droits --> T[TableauDuJour]
    T --> M[modeleTableau.js<br/>regroupements.js<br/>purs]
    T --> V[useVerdictsTableau<br/>par rangées]
    V --> E[shared/planning/verdict<br/>evaluerPose]
    T --> G[useGestesTableau<br/>pointeur + clavier]
    G --> N[navigationTableau.js<br/>pur]
    G -- onDeposer(pose, verdict, décision) --> S
    S -- dernierDepot --> P[PanneauDepose]
    P -- onAnnulerDepot, onOuvrirSeance, onDemanderAssistant --> S
```

```mermaid
sequenceDiagram
    participant U as Planificateur
    participant T as Tableau (P1)
    participant E as Évaluateur unique
    participant S as Piste S (lot)
    U->>T: saisit une carte (4 px, ou Espace)
    T->>E: poses de la rangée du pointeur, puis des voisines
    E-->>T: verdicts par tranche de 50 ms
    T-->>U: cases teintées, icône, mot ; pastille sous le pointeur
    U->>T: dépose (relâcher, ou Entrée)
    T->>T: decisionDuDepot (glisser.js)
    alt refuser
        T-->>U: la carte revient, raison et solution (status)
    else poser ou forcer
        T->>S: onDeposer({ seance, pose, verdict, violations, decision })
        S-->>T: dernierDepot (carte, séances touchées)
        T-->>U: panneau après dépose (status)
    end
```

### 4.2 L'interface pour la piste S

Exportée par `tableau/index.js`, chargée à la demande (`React.lazy`) par S2 :

| Propriété | Type | Rôle |
|---|---|---|
| `jeu` | objet | jeu complet de la semaine, **lot appliqué** (vue de travail) |
| `libelles` | objet | groupes, salles, enseignants (avec `departement`), cours, campus |
| `date` | `AAAA-MM-JJ` | le jour montré |
| `onChangerJour(date)` | fonction | jour précédent ou suivant ; S relit la semaine si la date en sort |
| `etat`, `onRecharger` | `chargement`, `pret`, `vide`, `erreur` | quatre états (§ 4.6) |
| `peutEcrire`, `peutForcer` | booléens | `planning.ecrire`, `planning.forcer` |
| `onDeposer({ seance, pose, verdict, violations, decision })` | fonction | `pose` = `{ date_seance, id_creneau, id_salle? }` ; `decision` = `poser` ou `forcer` ; S crée la carte, ouvre le forçage s'il le faut |
| `dernierDepot` | `{ idGroupe, seance, avant, apres, verdict, touchees[], sansPlace[] }` ou `null` | ce que le panneau montre ; `touchees` vient d'E7 (vide avant) |
| `onAnnulerDepot(idGroupe)` | fonction | « Annuler ce déplacement » |
| `onFermerPanneau()` | fonction | croix, ou geste suivant. *Au code (pas 6) : le panneau se place au-dessus de `--studio-barre-changements`, une hauteur que la piste S pose sur son conteneur (0 sinon) ; son annonce passe par un `role="status"` toujours présent, vide sans dépôt* |
| `onOuvrirSeance`, `onVerrouiller`, `onDemanderAssistant`, `onNote`, `onSignet`, `onMenu` | fonctions facultatives | bouton ou touche présents seulement si donnés (questions 9 et 12) |
| `pleinEcran`, `onPleinEcran(booléen)` | état contrôlé par S | question 4 |
| `portee` | `{ filieres, niveaux }` ou `null` | lignes du compte limité (question 1) |
| `estDansLaPortee(groupe)` | fonction **stable** (`useCallback`), facultative | ajout du pas 2 : le test de portée d'un groupe ; une nouvelle fonction à chaque rendu refait tout le modèle |
| `regroupement`, `campus` | `enseignants`, `salles` (défaut), `enseignements`, `departements`, `groupes` ; `id_campus` ou `null` | ajout du pas 2, contrôlés par S jusqu'à la barre et aux préférences du pas 5. *Au code (pas 5) : ce ne sont plus que les valeurs de départ ; la barre les change, et le regroupement est retenu par personne* |
| `marques` | `Map` `id_affectation` → `modifiee`, `conflit`, `verrouillee`, `a_verifier`, facultative | ajout du pas 2 : la marque de chaque carte, que la piste S tire du lot ; sinon, la carte dit « Reportée » ou « Réalisée » d'après le statut |
| `zoom` | `0.75`, `1` ou `1.25` (`ZOOM`) | ajout du pas 2, ramené dans ses bornes ; *depuis le pas 5, valeur de départ, puis retenue par personne* |
| `idPersonne` | identifiant, facultatif | *ajout du pas 5* : la clé des préférences (`planner.studio.tableau.<id>`), pour que deux personnes du même poste gardent chacune les leurs ; sans elle, une clé commune au navigateur |

Pas 2 : `etat` vaut `pret`, `chargement` ou `erreur` ; le jour vide se déduit du modèle (aucune séance), sans valeur à part.

Le tableau **n'ajoute ni `main`, ni `banner`, ni `role="status"` global** : il porte une seule région nommée (« Tableau du jour »), et son panneau a son propre `role="status"`. La phrase-indicateur et la barre des changements restent à la piste S (avenant 2, § 3.2 et § 8.1).

### 4.3 Le modèle

- **Colonnes** : les créneaux du jour de l'école (`jeu.creneaux` du `jour_semaine`), une colonne par bande horaire, comme `modeleGrille` ; les heures d'un jour sous un autre régime (Ramadan) viennent de `jeu.horaires`.
- **Lignes** selon le regroupement : Salles (toutes les salles disponibles, rangées par campus puis par nom, « B12 · 40 places · TD ») ; Enseignants (ceux du jeu qui ont au moins une séance dans la semaine, par nom) ; Départements (les mêmes, en sections) ; Groupes (arbre filière, promotion, TD, TP, avec retrait) ; Enseignements (une ligne par enseignement de la semaine : module et nature).
- **Case** : `(ligne, bande)` ; elle porte ses séances (une en général ; plusieurs dans Enseignements ou Groupes, alors deux cartes puis « +n »).
- **Comptes** : séances par colonne et par ligne, sur les lignes montrées.
- **Clé de case** : `ligne|date|bande`, posée en `data-case` (pour `caseSousPointeur` de `glisser.js`).

### 4.4 Le verdict sur toute la vue, et le rendu

1. Au choix d'une séance, `verdictsTableau.js` construit les poses de **chaque case cible** (question 3) : date et créneau de la case (`creneauDeLaPose`), et la salle de la ligne dans Salles.
2. `useVerdictsTableau` les évalue **par rangées**, de la ligne du pointeur vers l'extérieur, par tranches de 50 ms (`evaluerPose` sur l'index du jeu, `cederAuNavigateur`), et publie chaque tranche. Un nouveau choix annule le calcul (`AbortController`). La case atteinte passe toujours en premier.
3. **Rendu** (leçon d'E2) : la teinte, l'icône et le mot viennent d'un **attribut** `data-verdict` et d'une feuille de style unique du lot (pas de `sx` par case) ; `memo` sur la rangée et sur la case, avec des propriétés stables ; **une seule bulle** pour tout le tableau (raison au focus et au survol, RI-38) ; `content-visibility: auto` sur les rangées hors de l'écran.
4. **Ce qui se voit** : vert clair, coche et « Libre » ; ocre, point d'exclamation et « Possible, mais… » ; rouge clair, croix et « Impossible ». Sous 64 px de large (zoom à 75 %), le mot passe dans le nom accessible et dans la pastille, l'icône reste. La carte d'origine garde sa place, bordée, avec « Actuel ». Avant son verdict, une case dit « Vérification… » (icône de sablier, sans animation si `prefers-reduced-motion`).
5. **Pastille** sous le pointeur, ou à côté de la case au clavier : le mot du verdict et la raison courte ; une seule, déplacée par `transform`.

### 4.5 Le clavier (avenant 1, § 4.5.1)

| Touche | Effet |
|---|---|
| Tab | entre dans le tableau : **un seul arrêt** (focus itinérant) ; Tab suivant sort vers la zone d'après |
| Flèches haut et bas | ressource précédente et suivante |
| Flèches gauche et droite | créneau précédent et suivant (inversées en `dir="rtl"`) |
| Page précédente, Page suivante | jour précédent et suivant (`onChangerJour`) |
| Début, Fin | premier et dernier créneau de la ligne ; avec Ctrl, première et dernière case du tableau |
| Espace ou Entrée sur une carte | saisit ; les flèches vont alors de case en case et chaque pas annonce le verdict. *Au code (pas 4) : le focus est sur la case, pas sur la carte ; Espace ou Entrée saisit la séance de la case, et Espace de nouveau, sur la même case, passe à la séance suivante de la case (deux cartes ou plus). Pendant la saisie, Espace ailleurs ne fait rien.* |
| Entrée | dépose |
| Échap | renonce au geste ; sinon ferme le panneau ; sinon sort du plein écran |
| N, B, Maj+F10 | seulement avec leur rappel (question 12) ; les lettres ne valent que focus dans le tableau (WCAG 2.1.4), déclarées par `aria-keyshortcuts` |

Le focus revient à la carte déplacée après la dépose, ou à la carte d'origine après un refus. *Au code (pas 4) : une dépose plus rapide que le calcul reçoit un verdict immédiat pour sa seule case (même évaluateur). Le glisser au doigt est laissé au défilement : au toucher, c'est « toucher, puis toucher ».* Souris sans glisser : clic sur la carte, puis clic sur la case. Toucher : « toucher, puis toucher ».

### 4.6 Le panneau après dépose, et les états

- **Panneau** (en bas à gauche, au-dessus de la barre des changements ; en bas à droite en arabe) : titre « TD Réseaux déplacé en B14 », ligne « M. Diallo · mardi 10 h 30 », phrase (« Aucun conflit. Aucun groupe ne perd de séance. », ou « 2 séances réajustées, à vérifier. », ou « 1 séance n'a pas de place : TP Systèmes. »), repli « Ce que ce déplacement touche » (`touchees`), puis les trois boutons. Fermé par la croix ou au geste suivant ; jamais seul (WCAG 2.2.1). La phrase entière est annoncée en `role="status"`.
- **États** : chargement, un squelette de la taille du tableau, `aria-busy` ; vide, « Aucune séance ce jour-là. » et le jour suivant qui en a ; erreur, « Le tableau n'a pas pu être chargé. Réessayer. » (le lot reste à S, rien n'est perdu) ; première utilisation, une phrase d'aide sur les trois gestes.

### 4.7 Sous 700 px

Un sélecteur de ressource (selon le regroupement), puis la liste des créneaux du jour de cette ressource, une carte par créneau occupé, une ligne « Libre » sinon. Le geste est « toucher, puis toucher » : toucher la carte, puis le créneau (même verdict, même pastille). Le panneau après dépose prend la largeur.

## 5. Fichiers créés ou modifiés

Tous dans `frontend/src/components/studio-planification/tableau/` (dossier neuf), sauf mention. Repères d'equipe.md, § 3 ; 160 caractères par ligne au plus.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `index.js` | créé | exporte `TableauDuJour` et `modeleTableau` | 15 |
| `TableauDuJour.jsx` | créé | assemble barre, grille ou liste, bulle, pastille, panneau | 150 |
| `BarreTableau.jsx` | créé | recherche, regrouper par, campus, zoom, plein écran | 130 |
| `rechercheTableau.js` | créé (pas 5) | la recherche locale, pure : mots sans accents ni majuscules, ordre de lecture, une règle de style qui met en avant les cartes trouvées sans rendre une rangée de nouveau. Le nombre trouvé est annoncé par un `role="status"` propre à la barre (pas global) | 60 |
| `GrilleTableau.jsx`, `RangeeTableau.jsx`, `CaseTableau.jsx`, `CarteTableau.jsx` | créés | la grille CSS, une rangée (`memo`), une case (`memo`, `data-verdict`), une carte | 150, 100, 100, 120 |
| `ListeRessource.jsx` | créé | la forme sous 700 px | 120 |
| `EtatsTableau.jsx`, `phrasesPanneau.js` | *créés au pas 6, pour la taille* | chargement, erreur, aide de la première utilisation (une fois par personne, retenue avec les préférences), jour vide et son bouton du jour suivant ; phrases pures du panneau (avec une phrase de réserve quand la case n'était pas libre) | 70, 60 |
| `BulleTableau.jsx`, `PastilleVerdict.jsx`, `PanneauDepose.jsx` | créés | bulle unique, pastille, panneau | 80, 60, 130 |
| `styleTableau.js` | créé | la feuille de style du lot (verdicts, zoom, plein écran, hachure), clair et sombre | 120 |
| `modeleTableau.js`, `regroupements.js` | créés | lignes, colonnes, cases, comptes ; règles des cinq regroupements, tri, sections, emboîtés | 150, 150 |
| `verdictsTableau.js`, `navigationTableau.js`, `phrasesTableau.js` | créés | poses cibles et ordre des rangées ; touches ; phrases du panneau, des en-têtes et des noms accessibles | 120, 120, 100 |
| `useVerdictsTableau.js`, `useGestesTableau.js`, `usePointeurTableau.js`, `usePreferencesTableau.js` | créés | calcul par rangées ; clavier et clic puis clic ; glisser au pointeur (séparé au pas 4 pour la taille) ; zoom et regroupement retenus | 120, 180, 70, 60 |
| `*.test.js` (un par module pur) | créés | `node --test` | — |
| `frontend/src/i18n/studioPlanification/tableau.{fr,en,ar}.js` et leur test | créés | textes du lot (question 6) | 80 chacun |
| `frontend/tests/parcours/studio-p1-tableau.spec.cjs` | créé | parcours du lot, vert dès S2 (question 8) | 200 |
| `bench/studio/tableau.mjs` ; une série dans `bench/studio/mesures.md` | créé ; modifié | mesure du calcul de toute la vue (question 8) | 100 |
| sous-lot P1-0 : `libelles.js`, contrôleur et routes du studio, `api.js`, tests du serveur | modifiés | seulement si la question 1 le retient | S |
| `docs/sessions/2026-12-25-feat-edt-09-p1-tableau.md` | créé | fiche de session | — |

**Fichiers que P1 ne touche pas** : `ZonesStudio.jsx`, `BandeauStudio.jsx`, `BarreSuivi.jsx`, `VoletLot.jsx`, `RangeeIndicateurs.jsx`, `lotStudio.js` (piste S), ni aucun autre fichier de `studio-planification/` hors `tableau/`, que P1 **importe en lecture** : `verdictsGrille.js`, `glisser.js`, `couleursVerdict.js`, `formats.js`, `raisons.js`, `useRaisons.js`, et, depuis le pas 4, `clicApresGeste.js` (le clic qui suit un glisser, déjà réglé pour la grille de la semaine). Si l'un d'eux doit changer, je le demande au coordinateur.

## 6. Données et migration

Aucune table, aucune migration. P1 lit le jeu de la semaine. Le sous-lot P1-0 (question 1) n'ajoute que des lectures : noms des salles et département des enseignants, sans coordonnée.

## 7. Sécurité, isolation et exigences produit

- **Le verdict n'écrit rien** (EP-14) : le serveur revalide à « Appliquer » (piste S, `lots.js`). P1 n'appelle aucune route.
- **Portée** : le sous-lot P1-0 suit la règle du 23 déc. (salles entières, le reste dans la portée) ; 404 hors portée ; relecture de l'équipe 6 et visa du chef.
- **Données** : des noms et des départements, rien d'autre ; aucun motif d'indisponibilité (texte libre) ; rien n'est envoyé à l'IA (EP-13 : aucun envoi sortant).
- **EP-4** : chaque case impossible donne sa raison et sa solution (catalogue d'EDT-03, via `raisons.js`).
- **EP-11** : français, anglais et arabe ; le tableau se miroite en `dir="rtl"` (propriétés logiques, RI-59).
- **EP-19** : morceau chargé à la demande, poids mesuré et écrit dans la PR (repère : moins de 15 Kio en gzip).
- **EP-20, module seul** : le tableau ne lit que le module Emploi du temps et le socle (personnes, groupes, salles). Sans IA, « Demander à l'assistant » n'existe pas. Sans notes (P5), N et B ne font rien. Sans examens ni réservations, leurs occupations sont simplement absentes du jeu. Aucun repli à écrire en plus.

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (étape 3), avec CM, TD et TP emboîtés et plusieurs campus. Rien ne teste le type d'établissement.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M2 | 14, § 3 | appliquée | chaque case impossible dit sa règle et sa raison |
| M18 | 14, § 3 | appliquée | groupes emboîtés (question 14), campus en section dans Salles |
| P-90 | 16, § 6 | appliquée | catalogue d'EDT-03, pas de seconde table |
| RI-04 | règles d'interface | appliquée | la forme nouvelle (ressources en lignes) est justifiée dans l'avenant 1 ; la semaine d'une entité reste à un clic (piste S) |
| RI-17, RI-50 | règles d'interface | appliquées | un arrêt de tabulation, équivalent clavier de chaque geste, clic puis clic |
| RI-20, RI-51, RI-52 | règles d'interface | appliquées | icône et mot sur chaque case ; 400 ms p95 ; raison, ressource, solution |
| RI-38 | règles d'interface | appliquée | une seule bulle, au focus et au survol |
| RI-59 | règles d'interface | appliquée | créneaux de droite à gauche en arabe |
| Étude 20 (densité) | 20, § 4 et § 5 | appliquée | densité fixe par cran de zoom ; cases de 24 px au moins à 75 % |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : outil du personnel ; le résultat publié se lit affiché ou imprimé (EDT-04) | — |
| **B. Connexion lente ou coupée** | une fois la semaine chargée, le tableau, le glisser et le verdict ne demandent **aucun réseau** ; changer de semaine relit (piste S) ; poids du morceau mesuré | parcours, réseau coupé pendant un glisser |
| **C. Projecteur, ou rien dans la salle** | le plein écran et le zoom à 125 % servent la projection ; l'impression reste l'export d'EDT-04 | parcours au zoom 125 % |

Aucun pays supposé : jours, créneaux, régimes et campus viennent de la configuration de l'école.

## 8. Tests

- **Modules purs** (`node --test`) : `modeleTableau` (colonnes du jour, régimes, Ramadan, comptes) ; `regroupements` (cinq regroupements, tri, sections, emboîtés, portée) ; `verdictsTableau` (cases cibles selon le regroupement, salle de la ligne, ordre des rangées depuis le pointeur, case actuelle) ; `navigationTableau` (chaque touche, bords, jours sautés, `rtl`) ; `phrasesTableau` (phrases du panneau, avec et sans réajustement, séance sans place) ; dictionnaires (mêmes clés en trois langues).
- **Parcours** `studio-p1-tableau.spec.cjs` (vert dès S2) : glisser à la souris et au clavier ; toutes les cases ont icône et mot ; refus ramené avec sa raison ; panneau et « Annuler ce déplacement » ; zoom et plein écran avec Échap ; liste sous 700 px ; axe-core à 1 280 et 390 px, en clair et en sombre ; `dir="rtl"`.
- **Mesures** (dans la PR et `mesures.md`) : banc de Node, toute la vue pour 40, 80 et 160 salles × 12 créneaux (p50, p95, plus longue tranche) ; au branchement, au navigateur à ×1 et ×6 : case atteinte, tableau complet, déplacement au clavier, plus longue tâche ; poids du morceau.
- Tests lourds sous `travaux-planner\verrou-tests.txt`, `--maxWorkers=2`, cache Jest propre au dossier pour le sous-lot serveur.

## 9. Étapes de livraison

1. Ce plan, commité seul ; message au coordinateur ; **attente du visa** (après celui du chef sur l'avenant 2).
2. Pas 1 : dictionnaires, `modeleTableau`, `regroupements` et leurs tests.
3. Pas 2 : `GrilleTableau`, rangées, cases, cartes, en lecture ; cinq regroupements, emboîtés.
4. Pas 3 : `verdictsTableau`, `useVerdictsTableau`, pastille, bulle ; banc de Node.
5. Pas 4 : gestes (pointeur, clic puis clic, clavier), `onDeposer`, jours ; sous-lot P1-0 (retenu le 25 déc.), codé avant les gestes.
6. Pas 5 : barre (recherche, campus, zoom, plein écran), préférences retenues.
7. Pas 6 : panneau après dépose, états, liste sous 700 px.
8. Pas 7 : parcours, axe-core, mesures, fiche de session, rapport au coordinateur.

Un commit par pas, `verifier-neutre` avant chacun, rapport au coordinateur aux pas 3 et 7.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Le rendu de 300 à 1 000 cases dépasse 400 ms à ×6 | cases sans `sx`, `memo`, bulle unique, `content-visibility`, remplissage par rangées ; mesure au branchement ; si le seuil ne tient pas, rendu des seules rangées visibles (fenêtrage) en dernier recours |
| La piste S change une fonction importée en lecture | imports limités aux six modules nommés au § 5 ; un test du lot casse dès qu'une signature change |
| L'interface ne convient pas à S2 | elle est écrite ici et relue par la piste S au visa ; tout ajout se fait par une propriété facultative |
| Échap disputé entre geste, panneau et plein écran | ordre fixe (§ 4.5), testé |
| Retour arrière | le composant n'est monté que par S2, derrière la clé `planification_v2` de l'école ; sans S2, il n'est chargé nulle part |

## 11. Hors périmètre

Le lot, « Appliquer », la barre des changements, la phrase-indicateur et l'en-tête commun (piste S) ; le réajustement (E7), le verrou (E5), la fiche (P3), les notes (P5), l'assistant (P6) ; « Période » ; la semaine d'une entité (vue seconde, déjà faite) ; changer d'enseignant par un glisser.
