# EDT-09 · Avenant : le studio d'après nOS, et son essai seul

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · EDT-09, avec [IAG-02](../ia/iag-02-assistant-planification.md) et MOT-13c ; bloc C du pilote |
| Branche | `etude/edt-09-studio-nos` (depuis `origin/main`, `de18c364`) |
| Mission | [edt-09-studio-nos](../../plan/missions/edt-09-studio-nos.md) (branche `doc/coordination-2026-12-14-soir`) |
| Rédigé par | session Claude Code, le 2026-12-20 |
| Taille | XL au total (l'avenant ajoute sept étapes au plan d'EDT-09, N-a à N-g ; aucune au-dessus de M) |
| **Validé** | **visé par le chef le 21 déc. 2026 à 10 h 17** (outil de questions), après la relecture du coordinateur |
| **Complété** | le 23 déc. 2026 par l'[étude des options de nOS](edt-09-options-nos.md) (#604), visée par le chef le 23 déc. à 1 h 33 avec toutes ses propositions (Q1 à Q15). Elle apporte la nature `ignore` (§ 4.7), l'étape N-g, les ajouts M1 à M6 dans leurs étapes, l'ordre et les routes (§ 9). Ce report est fait sur `doc/edt-09-avenant-604` |
| Plans qu'il modifie | [EDT-09](edt-09-studio-planification.md) (§ 4, § 5, § 6, § 9), [vision](studio-planification.md) (§ 3.1, § 3.15), [IAG-02](../ia/iag-02-assistant-planification.md) (questions 6, 42, 46 ; cas 1), MOT-13c (étape c1), [génération vue de l'utilisateur](generation-vue-utilisateur.md) (G2) |

**Règle du dépôt public.** Ce document décrit nOS **avec nos mots** : son organisation, ses parcours, ses comportements. Il ne contient ni capture, ni vidéo, ni image, ni phrase de nOS. Le relevé détaillé, avec les renvois aux pages et aux minutes, reste **hors du dépôt** (`travaux-planner\etudes-hors-depot\nos-studio\releve-nos-studio.md`). Les maquettes sont dessinées avec la charte de Planner, sur des données fictives.

## 0. En bref

Le chef veut un studio « comme celui de nOS », dans le style de Planner, puis un **essai** avec les membres de la planification de l'école, sur une installation qui ne montre que le studio. Ses réponses du 20 décembre (§ 2) fixent la forme :

1. **Quatre temps sous une entrée « Planification »** : Recueillir, Construire, Résultats, Retoucher. Le studio de retouche est complet ; les trois premiers temps sont courts et renvoient aux écrans qui existent.
2. **Le studio s'ouvre sur un tableau du jour** : une ligne par salle, enseignant ou groupe, une colonne par créneau. La semaine d'une seule entité reste en second.
3. **Quatre indicateurs** en tête, recalculés à chaque geste : séances placées, conflits, enseignants dans leur charge, changements non publiés.
4. **Un onglet Règles** dans le studio : les règles se lisent en phrases et s'ajoutent par modèles ; la phrase libre viendra avec l'assistant.
5. **Trois ajouts** depuis le studio : une séance de plus, dédoubler un groupe, choisir l'enseignant d'un enseignement qui n'en a pas.
6. **Des notes et des signets**, partagés entre les planificateurs et enregistrés (une migration).
7. **Le report avec dérangement** (question 46 d'IAG-02) : à l'acceptation de l'enseignant, le report et les séances réajustées s'appliquent et se publient ensemble, aussitôt.
8. **L'essai** se fait sur une installation à part, avec sa propre base (copie du référentiel de l'école), sans aucun envoi sortant, avec le rôle 9 et la double authentification. Il commence **quand le studio est complètement prêt** ; l'assistant s'y ajoute quand QJE-07 est tranché.

## 1. Sources et limites

| Source | Ce qu'elle a donné |
|---|---|
| Étude 20 (`docs/etude-marche/20-analyse-ux-nos.md`, #447) | la mise en page lue sur les miniatures de la vidéo de démonstration ; le système visuel |
| La même vidéo, **par sa transcription automatique** (obtenue le 20 déc. ; l'étude 20 n'avait pas pu l'avoir) | l'ordre du parcours, ce que fait chaque écran, les raccourcis |
| Les pages publiques du site de nOS (produit, studio, IA, mode « enseignants seuls », construction, conflits, scénarios), lues le 20 déc., avec les descriptions écrites de leurs courtes vidéos | les gestes du studio, la carte de l'IA, les raisons d'un échec, les règles de charge |

**Non lu** : le disque `G:\usenos` (captures du chef, vidéos de nOS et de Whissy), indisponible le 20 décembre. Ce que ces sources ne montrent pas est marqué **[à confirmer sur les captures]** ; la liste est au § 11. Quand le chef rebranchera le disque, le relevé sera complété et cet avenant corrigé là où les captures le contredisent.

**Une différence de fond.** nOS bâtit une grille **annuelle par période** pour le secondaire américain et y **place des élèves** selon leurs vœux. Planner bâtit des **séances datées** du supérieur (CM, TD, TP, groupes emboîtés, plusieurs campus), publiées par filière et par mois. Le mode de nOS **sans vœux d'élèves**, qui ne place que des enseignants, des classes et des salles, est le plus proche de notre cas : c'est lui que l'avenant suit quand les deux modes diffèrent.

## 2. Réponses du chef (20 déc., 17 h 48, outil de questions)

| N° | Question | Réponse |
|---|---|---|
| N1 | Que reprend Planner pour l'essai ? | **les quatre temps, courts** : Recueillir, Construire, Résultats, Retoucher ; le studio de retouche complet, les trois autres renvoient aux écrans existants |
| N2 | Quelle vue s'ouvre par défaut ? | **le tableau du jour** : une ligne par salle, enseignant ou groupe, une colonne par créneau ; la semaine d'une entité en second |
| N3 | Quels indicateurs ? | **quatre** : séances placées sur le volume de la période ; conflits ; enseignants dans leur charge ; changements non publiés |
| N4 | Les règles dans le studio ? | **onglet Règles** : règles lues en phrases, ajout par les modèles de MOT-13c ; phrase libre avec l'assistant quand QJE-07 est tranché ; après une règle, le réajustement local propose de bouger les seules séances qui la violent |
| N5 | Adresse et données de l'essai ? | **installation à part** sur le serveur de la démo, sous sa propre adresse, avec sa propre base : copie du référentiel de l'école et séances d'essai ; la démo de l'application mobile n'est pas touchée |
| N6 | Ce que voit un planificateur ? | **studio seul** (interrupteur d'installation ; le reste fermé par le serveur) ; rôle 9 à portée école ; un compte par testeur ; **double authentification gardée** |
| N7 | « Publier » pendant l'essai ? | **publier sans envoi** : aucun courriel ni push ne part ; les notifications restent dans Planner ; bandeau « Installation d'essai » |
| N8 | L'assistant pendant l'essai ? | **d'abord sans assistant** (panneau « non activé ») ; le réajustement, qui est du code, marche ; l'assistant s'ajoute quand QJE-07 est tranché |
| N9 | Question 46 d'IAG-02 | **appliqués et publiés ensemble** à l'acceptation de l'enseignant, chaque enseignant prévenu une fois |
| N10 | Ce qui est différé après l'essai | **les scénarios côte à côte** et **les modes de génération multiples**. **Ne sont pas différés** : les notes et signets, les ajouts depuis le studio |
| N11 | Notes et signets | **partagés entre les planificateurs, enregistrés** (une table, une migration) ; listés à l'accueil ; cochés « fait » ; jamais envoyés à l'IA |
| N12 | Ajouts | **une séance de plus**, **dédoubler un groupe**, **enseignant manquant** ; et : « le studio doit être **complètement prêt avant l'essai**, donc on va le concevoir » |

**Lecture de N8 et N12 ensemble.** L'essai attend que **tout le studio** soit prêt (N12), **sauf l'assistant**, que N8 fait venir après QJE-07. « Complètement prêt » **ne comprend pas l'assistant** : l'essai n'attend pas QJE-07 (chef, 20 déc., 18 h 02, question N13).

## 3. Le parcours en quatre temps

### 3.1 Ce que fait nOS

Son accueil n'a que quatre grandes tuiles, dans l'ordre du métier ; chacune dit son état en une ligne. Le planificateur y revient comme à sa base, et y retrouve ses notes du jour. Chaque temps mène au suivant : on amène les données, on contrôle avant de calculer, on lit les résultats, on retouche.

### 3.2 Ce que fait Planner

L'entrée de menu **« Planification »** ouvre l'**accueil de la planification**. Les trois zones de la vision (Préparer, Construire, Publier, § 3.1) deviennent **quatre temps** ; la publication n'est plus un temps, c'est l'action qui clôt le dernier.

| Temps | Ce qu'il contient | Écrans existants vers lesquels il renvoie | Ce qui est nouveau |
|---|---|---|---|
| **1. Recueillir** | l'état des données de la période : salles, enseignants, disponibilités déclarées, enseignements et volumes, groupes et effectifs ; pour chaque lot de données, une ligne « prêt » ou « à compléter », avec son lien | import (ADM-03), salles, disponibilités, enseignements, groupes | la page d'état seule (lecture) |
| **2. Construire** | le contrôle avant calcul (« Prêt à générer ? », G1), qui sépare **ce qui bloque** de **ce qui est à savoir**, une action sur chaque ligne ; le plafond annoncé avant le calcul (« au plus N séances sur M ») ; « Générer » | règles de génération (MOT-13c), génération (`LancementGeneration`) | G1 ; le plafond (marge de MOT-14) |
| **3. Résultats** | les quatre indicateurs ; **pourquoi des séances n'ont pas trouvé de place, groupées par cause**, chacune avec une action ; « Ouvrir dans le studio » | rapport de génération | G2 (déjà au plan de la génération) |
| **4. Retoucher** | le studio (§ 4.5) ; « Publier » | — | tout le studio |

**L'accueil** montre les quatre temps en quatre cartes, dans l'ordre, chacune avec **son état chiffré** (pas seulement un sous-titre, comme le reproche l'étude 20 à nOS) : « 3 lots à compléter », « Prêt à générer », « 12 séances sans place », « 4 changements non publiés ». Sous les cartes : **les notes ouvertes** (§ 4.7) et **la reprise** (« Reprendre : studio, mardi 12 janvier, vue Salles »). Une seule action pleine : celle du temps où l'on en est.

L'état de l'emploi du temps reste en tête de chaque page (vision, § 3.1 : En construction, Publié ; avec EDT-10 : Validation demandée, Renvoyé, Validé).

**Ce que l'accueil ne fait pas** : il ne calcule rien de lourd. Chaque état est une lecture courte (comptes) ; le contrôle avant calcul complet ne tourne qu'à l'ouverture du temps 2.

## 4. Écran par écran : Planner en face de nOS

Chaque écran dit : l'écran de nOS qu'il suit (avec nos mots), l'organisation et les zones de Planner, les gestes, le clavier, les états, et ce qu'il change au plan d'EDT-09.

### 4.1 Recueillir

| | |
|---|---|
| **Chez nOS** | un démarrage à deux choix (partir de l'an passé, ou de rien) ; un import qui **montre ce qu'il a lu avant que rien n'entre**, puis demande de trancher **le seul point** où le fichier et les réglages ne s'accordent pas ; un classeur à onglets façon tableur |
| **Planner** | une page d'état, en lecture : une ligne par lot de données, son compte, son état (icône et mot : « Prêt », « À compléter », « À vérifier »), et le lien vers l'écran qui le corrige ; « partir de l'an passé » est le passage d'année (ADM-06, étape 7), **hors de l'essai** |
| **Repris** | l'import revu avant d'entrer et le désaccord nommé : **à reporter dans ADM-03** (import), pas codé ici |
| **États** | première utilisation (« Commencez par vos salles et vos enseignants », liens) ; chargement (squelette) ; vide (sans objet : une ligne par lot existe toujours) ; erreur (« L'état n'a pas pu être lu. Réessayer. ») |

### 4.2 Construire

| | |
|---|---|
| **Chez nOS** | un contrôle avant calcul dont **le titre compte** les problèmes bloquants, puis passe à « prêt, un point à revoir » ; une action sur chaque ligne ; un plafond annoncé (« au plus tant de vœux tenus ») ; les règles en texte, une par ligne ; cinq objectifs de calcul |
| **Planner** | **G1** du [plan de la génération](generation-vue-utilisateur.md) : le titre dit « 2 points bloquent la génération » puis « Prêt à générer · 1 point à savoir » ; chaque ligne a sa cause (catalogue d'EDT-03), sa ressource et **son bouton** ; le plafond vient de la marge de MOT-14 (« Au plus 412 séances sur 420 avec les salles actuelles ») ; un lien « Règles » ouvre l'onglet Règles du studio (§ 4.5.4) ; « Générer » |
| **Pas repris** | les cinq objectifs de calcul (**différés**, N10) : un seul objectif |
| **Attente** | nOS met en scène un calcul de quelques secondes ; le nôtre dure **86 à 227 s** (mesures de MOT) : progression en étapes, durée écoulée, « Arrêter » qui garde la meilleure solution (existe) ; pas d'animation décorative (`prefers-reduced-motion` respecté) |

### 4.3 Résultats

| | |
|---|---|
| **Chez nOS** | quatre indicateurs en rangée ; « pourquoi tant de demandes n'ont pas tenu », causes regroupées et comptées ; une seule raison par échec, la **première vérification qui échoue** ; un bandeau doux « avant de partager » |
| **Planner** | **G2** : les **quatre indicateurs** de N3 ; **les séances sans place groupées par cause**, chaque groupe avec son compte, son détail (« 3 TD de L2 ne tiennent que mardi matin, où les salles de 40 places sont prises ») et **son action** (« Voir les créneaux possibles », « Dédoubler le groupe », « Demander une disponibilité ») ; « Ouvrir dans le studio » charge le résultat comme lot et remplit « À placer » (G3) ; un bandeau d'information avant publication si des conflits restent |
| **Principe repris** | **une raison par séance sans place**, la première qui échoue, dans l'ordre du catalogue d'EDT-03 ; c'est déjà la règle d'EDT-03, l'avenant la rend explicite pour G2 |

### 4.4 Les quatre indicateurs (N3)

Une rangée sous le bandeau du studio et en tête des Résultats. Chaque indicateur a un mot, un chiffre et son explication au focus ; **recalculés par l'évaluateur unique à chaque pas du geste** et annoncés en `role="status"` (EDT-09 § 4, besoin 6 du chef).

| Indicateur | Calcul | Source |
|---|---|---|
| **Séances placées** | séances de la période placées sans conflit bloquant, sur le volume prévu de la période (« 408 sur 420 ») | `suiviModules` (`heures_prevues`, `non_planifie`) et le verdict |
| **Conflits** | séances avec au moins un bloquant (0 attendu) | évaluateur unique |
| **Enseignants dans leur charge** | enseignants sous leur plafond d'heures de la semaine et du jour (« 31 sur 32 ») | `chargesEnseignants`, `max_heures_enseignant` |
| **Changements non publiés** | cartes du lot plus changements appliqués non publiés (« 4 ») | lot du navigateur et écart au publié |

**Ce qui n'y est pas** : l'écart au meilleur possible (marge de MOT-14) reste dans les Résultats et le contrôle avant calcul, pas dans la rangée (réponse N3).

### 4.5 Retoucher : le studio

#### Organisation (ce qui change au § 4 d'EDT-09)

nOS range son studio en **onglets de page** (problèmes, changer, tableau, règles), avec un panneau des changements en attente et un panneau de l'IA à droite. Planner reprend cette organisation. Les quatre zones du plan d'EDT-09 deviennent :

| Zone | Contenu | Avant l'avenant |
|---|---|---|
| **Bandeau** (haut, fixe) | le fil des quatre temps (on voit qu'on est au 4) ; l'état de l'emploi du temps ; **Annuler, Refaire** ; **Appliquer *n* changements** ; **Publier** ; « Plus » ; la recherche (Ctrl+K) | état, vue, Annuler, Refaire, Appliquer, Publier, Plus |
| **Indicateurs** | les quatre de N3 | nouveau (prévu à l'étape 3) |
| **Onglets du contenu** | **Tableau** (par défaut) · **Problèmes (n)** · **Séance** · **Règles** | une grille seule ; Problèmes était un onglet du volet |
| **À placer (n)** | à gauche du Tableau, repliable, visible tant que n > 0 (RI-57) | inchangé |
| **Volet** (droite, repliable) | deux onglets : **Changements (n)** (le lot, avec les réajustements en groupe) et **Assistant** | trois onglets : Lot, Problèmes, Assistant |

**Pourquoi Problèmes passe dans les onglets du contenu.** Chez nOS, les problèmes sont un écran de travail à part entière : une liste classée, avec un détail et des actions. Dans un volet de 360 px, ils tiendraient mal. Le volet garde ce qu'on regarde **pendant** qu'on travaille sur le tableau : les changements et l'assistant.

**Le mot « Changements »** remplace « Lot » à l'écran (le code garde `lot`) : c'est le mot que le bouton emploie déjà (« Appliquer 4 changements »), et un planificateur ne dit pas « lot ». Le mot « brouillon » n'est toujours pas employé seul (vision, § 3.13).

**Repères et clavier** : chaque zone est une région nommée ; **F6** et **Maj+F6** passent de l'une à l'autre (bandeau, indicateurs, onglets, À placer, contenu de l'onglet, volet) ; les onglets suivent le modèle d'onglets ARIA (flèches entre onglets, Tab entre dans le contenu). Le studio n'ajoute ni `main` ni `banner` (EDT-09 § 4).

#### 4.5.1 Tableau (N2)

| | |
|---|---|
| **Chez nOS** | tous les cours d'un coup, **une ligne par salle, par enseignant ou par cours**, une colonne par période ; regroupement aussi par département et par niveau ; on glisse une carte ; à la dépose, un message dit si quelqu'un perd sa place et compte « 1 changement en attente » ; un conflit est une carte rouge |
| **Planner** | **le tableau du jour** : une ligne par ressource, une colonne par créneau du jour de l'école ; au-dessus, le jour (« Mardi 12 janvier »), les flèches jour précédent et suivant, et **« Regrouper par »** : Salles (par défaut), Enseignants, Groupes ; un filtre de portée (campus, filière, niveau) |
| **Lignes** | Salles : une ligne par salle, avec sa capacité et son type (« B12 · 40 places · TD ») ; Enseignants : une ligne par enseignant, avec sa charge du jour ; Groupes : une ligne par groupe, rangés par filière, promotion, TD, TP (indentation) |
| **Cartes** | module, nature (CM, TD, TP), groupe, et selon le regroupement la salle ou l'enseignant ; un filet à la couleur de la filière (`ligne-1` à `ligne-6`, charte) ; **un signe d'état avec un mot** : modifiée, en conflit, verrouillée, à vérifier (EDT-09 § 4, étude 18 § 9 bis) ; jamais la couleur seule |
| **Groupes emboîtés** | dans le regroupement Groupes, un CM occupe **la ligne de sa promotion** ; ses TD et TP sont marqués « pris par le CM » sur ce créneau (hachure et mot « CM »), pour qu'on voie qu'ils ne sont pas libres [hypothèse à valider au code de l'étape N-a : lire la hiérarchie `id_groupe_parent`] |
| **Le geste** | celui d'EDT-09 § 4, sans changement : saisir, chaque case montre son verdict en moins de 400 ms (coche « Libre », point d'exclamation « Possible, mais… », croix et raison), déposer, réajuster autour en groupe, relire |
| **Après la dépose** | un message en `role="status"` dit le résultat en une phrase : « TD Réseaux déplacé en B14, mardi 10 h 30. Aucun conflit. 1 changement en attente. » ; avec un réajustement : « … 2 séances réajustées, à vérifier. » |
| **Clavier** | Tab entre dans le tableau (**un seul arrêt**) ; **flèches haut et bas** : ressource précédente et suivante ; **gauche et droite** : créneau ; **Page précédente et suivante** : jour ; **Début, Fin** : premier et dernier créneau ; Espace ou Entrée saisit, Entrée dépose, Échap renonce ; **N** (note) et **B** (signet) sur la case ou la carte qui a le focus (§ 4.7) |
| **Pourquoi une forme nouvelle (RI-04)** | la convention est « jours en colonnes, heures en lignes » ; le tableau du jour la quitte parce que **le geste le plus fréquent du planificateur est de changer de salle ou d'heure dans la même journée** et qu'il faut voir **toutes les salles d'un coup** pour cela ; la semaine d'une entité, qui suit la convention, reste à un clic (§ 4.5.2) |
| **Écran étroit** (< 700 px) | le tableau devient la liste des créneaux d'**une** ressource choisie ; « toucher, puis toucher » ; volet en tiroir (vision, § 3.14) |
| **À confirmer sur les captures** | l'orientation exacte du tableau de nOS ; ce qu'il montre **pendant** un glisser ; la taille et le contenu d'une carte |

#### 4.5.2 La semaine d'une entité (vue seconde)

La vue d'EDT-09 telle qu'elle est conçue : la semaine d'un groupe, d'un enseignant ou d'une salle, jours en colonnes et heures en lignes. On l'ouvre par le nom d'une ligne du tableau (« Voir la semaine de B12 ») ou par le menu « Vue ». Mêmes gestes, mêmes états. C'est la vue des écrans étroits.

#### 4.5.3 Problèmes

| | |
|---|---|
| **Chez nOS** | la liste des problèmes, **classés** par cause, chacun avec des actions rapides ; le détail dit **pourquoi**, par sous-groupes (« ceux-ci ne tiennent que dans une section pleine ; ceux-là ont un autre cours chaque fois qu'elle a lieu ») ; plusieurs corrections proposées (déplacer un cours, ajouter une section, proposer un autre cours qui compte pareil) |
| **Planner** | un onglet **Problèmes (n)** : une ligne par **cause**, classée par nombre de séances touchées ; chaque ligne dit la cause (catalogue d'EDT-03), le compte, la ressource ; on la déplie : **le détail par sous-groupe** et **les corrections possibles**, chacune un bouton |
| **Ce qu'il liste** | séances à placer (`a_reprogrammer`, séances déduites du volume) ; séances en conflit ; enseignants au-dessus de leur charge ; groupes trop grands pour toute salle libre ; enseignements sans enseignant ; demandes de report en attente ; disponibilités qui manquent (vacataires sans déclaration) ; trous si l'école a fixé un seuil (IAG-02 q.45). C'est la liste « À signaler » d'IAG-02 (q.40), **calculée par le serveur, sans IA** |
| **Corrections** | « Voir les créneaux possibles » (ouvre l'onglet Séance) ; « Réajuster autour » (groupe dans les changements) ; « Dédoubler le groupe » (§ 4.6) ; « Choisir un enseignant » (§ 4.6) ; « Demander une disponibilité » (relance d'IAG-02 q.50, au geste du planificateur ; **sans assistant pendant l'essai**, le gabarit du serveur suffit : la relance ne passe pas par l'IA) ; « Ignorer » (la ligne passe en bas, grisée, avec « Ignoré par X ») |
| **États** | vide : « Aucun problème. » ; chargement : squelette ; erreur : « Les problèmes n'ont pas pu être calculés. Réessayer. » ; le tableau reste utilisable |

#### 4.5.4 Séance (la fiche d'une séance)

| | |
|---|---|
| **Chez nOS** | on cherche une personne ; sa fiche dit **ce qui lui manque et pourquoi**, puis **chaque façon d'y remédier, l'une marquée « recommandée »** ; on choisit, c'est fait |
| **Planner** | un onglet **Séance** : une recherche (module, groupe, enseignant, salle) ; la fiche d'une séance dit **où elle est**, **pourquoi elle ne tient pas** (si elle ne tient pas), puis **ses créneaux possibles**, classés du moins au plus dérangeant, **l'un marqué « Recommandé » avec sa raison** (« même salle, même jour, aucune autre séance ne bouge ») ; chaque option dit ce qu'elle dérange |
| **Critères du classement** | ceux d'IAG-02, cas 1 (`comparer.js`) : écart de jours, même salle, nombre de séances dérangées, marge de capacité, préférences non tenues, effet sur le volume. **Calculés par le serveur, sans IA** |
| **Geste** | « Choisir » met l'option dans les changements (avec son groupe s'il y en a un) et ramène au Tableau sur ce jour ; « Déplacer vers… » (EDT-09) ouvre cette fiche |
| **Ce que la fiche montre aussi** | l'historique de la séance (E6), ses notes (§ 4.7), son verrou (E5), une demande de report en cours |

#### 4.5.5 Règles (N4)

| | |
|---|---|
| **Chez nOS** | une zone où l'on écrit une règle ; l'IA la lit, signale si elle contredit l'emploi du temps, puis on la **confirme** comme **règle ferme** ou **préférence** ; seuls les élèves touchés bougent ; une même zone sert aux **ajouts** (une section de plus) |
| **Planner, pendant l'essai** | un onglet **Règles** en deux parties. **Règles** : la liste des règles de génération de l'école **lues en phrases** (« M. Diallo n'enseigne pas le mardi matin, du 12 janvier au 30 juin · obligatoire »), avec **Modifier** et **Retirer** (une règle retirée se reprend depuis la liste « Retirées »), et **ce qu'elle touche** (« 3 séances actuelles ne la respectent pas ») ; « Ajouter une règle » ouvre l'assistant de contrainte qui existe (les six modèles de MOT-13c) ; les règles qui commencent plus tard sont dans « À venir ». **Ajouts** : les trois ajouts de N12 (§ 4.6) |
| **Obligatoire ou préférence** | les modèles d'aujourd'hui ont déjà ces deux natures (plage interdite, bloquante ; plage à éviter, en avertissement) ; l'écran les nomme **« obligatoire »** et **« préférence »** [libellés à valider avec RI-24 à RI-26] |
| **Après une règle** | une règle ajoutée ou modifiée passe par **son brouillon** de MOT-13c (aperçu, puis « Appliquer les règles ») : c'est une version de paramètres, pas une séance. Une fois appliquée, l'écran dit combien de séances ne la respectent pas et propose **« Réajuster ces séances »** : le réajustement local (E7) cherche une place à chacune, et le résultat entre dans les **changements**, en groupe, « à vérifier » ; si une séance n'a pas de place, elle est **nommée avant qu'on garde** le groupe |
| **Phrase libre** | avec l'assistant, après QJE-07 : la phrase est traduite en l'un des modèles (MOT-13d) et montrée **avant** d'entrer dans le brouillon ; pendant l'essai, le champ est absent (pas de champ éteint) |
| **Ce qui change dans MOT-13c** | l'onglet « Règles de génération » de la configuration et l'onglet Règles du studio sont **le même composant** ; une contrainte est immuable et n'a pas de colonne « actif » (vision, S6) : il n'y a donc **pas de « Suspendre »**, mais une liste **« Retirées »**, lue dans l'historique des versions (`GET /versions/:id`, `retraits`), où **« Reprendre »** ajoute la même contrainte au brouillon ; **aucune migration** ; l'effet chiffré (étape c2) passe **avant** l'essai |

#### 4.5.6 Changements (le volet)

| | |
|---|---|
| **Chez nOS** | les changements attendent dans un panneau jusqu'à « appliquer » ; « tout appliquer » ; l'envoi au logiciel de l'école est une étape à part |
| **Planner** | l'onglet **Changements (n)** du volet, conçu par EDT-09 § 4 et IAG-02 : une carte par changement, **avant, après, origine** (vous, réajustement, génération, assistant) et **effet** (séances touchées, heures déplacées, conflits créés), la marque **« À vérifier »** sur un réajustement, **Garder, Ajuster, Annuler** par carte ou par groupe ; au pied du volet, fixe : le compte (« 4 changements, dont 2 à vérifier ») et **« Tout annuler »** ; **« Appliquer *n* changements »** reste dans le bandeau, **seule action pleine du studio** (RI-01) : il n'est pas répété dans le volet |
| **Les ajouts y entrent aussi** | une carte « Nouveau groupe » ou « Enseignant choisi » (§ 4.6) s'affiche comme les autres, avec son avant et son après |

#### 4.5.7 Assistant (le volet)

L'onglet du volet conçu par IAG-02. **Pendant l'essai (N8)** : état « non activé » (« L'assistant n'est pas encore activé pour votre école. Le réajustement automatique marche sans lui. »), sans champ de saisie. Il s'allume quand QJE-07 est tranché et que l'école l'active (QJE-16). Ce que nOS montre et que le plan d'IAG-02 tient déjà : une demande en mots, plusieurs étapes sur **une seule carte**, l'essai « et si » sur une copie (chez nous, en mémoire), des leviers classés avec ce qu'ils coûtent, des pièces jointes, rien d'appliqué avant le geste. **Pas repris** : une mémoire de l'IA sur la personne (IAG-02 q.11 : rien n'est gardé).

### 4.6 Les trois ajouts (N12)

Chez nOS, un ajout **donne quelque chose de neuf** à l'emploi du temps (une section, un enseignant) et montre aussitôt son effet sur l'indicateur. Planner en garde trois. Chacun est une **carte** des changements, appliquée avec les autres par « Appliquer ».

| Ajout | Ce qu'il fait | Droit | Carte |
|---|---|---|---|
| **Une séance de plus** | placer une séance d'un enseignement sur un créneau libre : choisir l'enseignement, la nature (CM, TD, TP), le groupe ; les créneaux possibles s'affichent comme dans l'onglet Séance. Au-delà du volume prévu, le verdict dit « Possible, mais : 2 h au-delà du volume prévu » | `planning.ecrire`, rôle 9, portée de la séance | `objet: seance`, `type: placer` (existe) |
| **Dédoubler un groupe** | quand un groupe ne tient dans aucune salle libre, ou sur demande : **créer un groupe frère** (même parent, même nature TD ou TP), répartir l'effectif entre les deux, puis placer les séances du nouveau groupe (cartes `placer`, proposées par le studio sur les créneaux où le groupe d'origine a les siennes, quand c'est possible) | **rôle 4** (groupes) **et** rôle 9 ; un compte qui n'a que le rôle 9 voit **« Demander au responsable pédagogique »** : le studio prépare le texte, rien n'est créé | **nouveau** : `objet: groupe`, `type: dedoubler` |
| **Enseignant manquant** | pour un enseignement sans enseignant : les enseignants **compétents et libres** sur ses séances, classés du moins au plus chargé (logique de `remplacantsPossibles`) ; on en choisit un | **rôle 4** (enseignements) **et** rôle 9 ; sinon « Demander au responsable pédagogique » | **nouveau** : `objet: enseignement`, `type: choisir_enseignant` |

**Les étudiants d'un groupe dédoublé.** Un étudiant appartient à un groupe par `Appartenir`. Le studio crée le groupe et son effectif ; **il ne répartit pas les étudiants** : la répartition se fait dans l'écran des groupes (rôle 4). Tant qu'elle n'est pas faite, le nouveau groupe a un effectif mais aucun étudiant ; la publication de ses séances le signale (« Groupe TD2b : aucun étudiant rattaché, personne ne sera prévenu »). Le studio **ne propose pas** de répartition (chef, 20 déc., 18 h 02, question N14).

**Ce qui change dans la carte (EDT-09 § 4, IAG-02 q.6).** Le champ `objet` gagne `groupe` et `enseignement`. **Le lot accepte désormais ces deux objets** en plus de `seance` (il n'acceptait que `seance`) : un nouveau groupe doit exister avant que ses séances soient écrites. À « Appliquer », le serveur applique **dans l'ordre des dépendances** (groupes, puis enseignements, puis séances), **en une transaction**, chacun par son service et avec **son droit relu** ; un seul refus refuse tout (409 en bloc, comme aujourd'hui). Les cartes `disponibilite` et `effectif` de l'assistant restent hors du lot (IAG-02 q.23).

### 4.7 Notes et signets (N11)

| | |
|---|---|
| **Chez nOS** | une touche pose une note, une autre un signet ; une note se pose sur une ligne des résultats ; une zone les rassemble ; l'accueil les liste ; on les coche « fait » |
| **Planner** | une **note** se pose sur une **séance**, une **case** du tableau (ressource, date, créneau) ou une **ligne des Problèmes** ; un **signet** marque une **vue** (jour, regroupement, filtres) ou une **séance**, pour y revenir. **Partagés entre les planificateurs de l'école** ; listés à l'accueil (« Notes ouvertes (3) ») et dans « Plus › Notes et signets » ; une note se coche **« Fait »** (qui, quand) |
| **Sur le tableau** | une carte ou une case qui porte une note montre un petit signe « note » avec un mot au focus (« 1 note ») ; la note s'ouvre au clic ou par Entrée sur le signe |
| **Clavier** | **N** : nouvelle note sur la case ou la carte qui a le focus ; **B** : signet sur la vue ou la séance. Ces lettres n'agissent **que lorsque le focus est dans le tableau** (WCAG 2.1.4 permet une touche simple active seulement au focus d'un composant) ; partout ailleurs : le menu de la séance (Maj+F10) et la palette (Ctrl+K, « Nouvelle note ») |
| **Données** | **une table nouvelle** (migration, numéro à demander au coordinateur) : `NotesPlanification` : `id`, `nature` (`note`, `signet` ou `ignore`), `cible_type` (`seance`, `case`, `probleme`, `vue`), `cible` (JSON court : identifiant, ou ressource, date et créneau, ou code et clé du problème, ou paramètres de la vue), `texte` (500 caractères au plus ; facultatif pour un signet), `id_auteur`, `fait`, `fait_par`, `fait_le`, horodatages. Étendre seulement : table neuve, rien n'est modifié ailleurs |
| **Problème ignoré** (#604, M2, Q6) | la nature `ignore` garde un problème mis de côté dans l'onglet Problèmes de N-b : `cible_type` vaut `probleme`, sans texte. La ligne passe en bas, grisée, avec l'auteur et la date, et se rétablit d'un geste (la ligne de la table est supprimée). La migration de N-d prévoit cette valeur **dès sa création** : pas de migration de plus. Tant que N-d n'est pas livrée, « Ignorer » ne dure que la session du navigateur |
| **Droits** | lire : `planning.lire` ; écrire, cocher, ignorer : `planning.ecrire` ; supprimer : l'auteur, ou un compte à portée école ; portée : une note sur une séance hors portée n'est pas visible (404) |
| **Données personnelles** | le texte est libre : l'écran rappelle « Pas de nom d'étudiant » ; **il ne part jamais à l'IA** (IAG-02 : le contexte du modèle ne lit pas cette table) ; ligne à ajouter au registre des traitements ; **durée de garde : jusqu'à la fin de l'année de l'école, puis effacement** ; une note cochée « fait » reste lisible jusque-là (chef, 20 déc., 18 h 02, question N15) |

### 4.8 Publier

| | |
|---|---|
| **Chez nOS** | l'envoi au logiciel de l'école est une étape à part, revue avant ; l'IA n'envoie jamais elle-même |
| **Planner** | inchangé par rapport à EDT-09 (§ 4, « Appliquer, annuler, publier ») : la fenêtre de résumé par (filière, mois), enseignants et étudiants comptés à part, conflits restants, « Publier » et « Garder sans publier ». **Pendant l'essai** : la fenêtre dit en plus « Installation d'essai : personne ne recevra de courriel ni de notification sur son téléphone » |

## 5. Ce qu'on ne reprend pas, et pourquoi

| De nOS | Pourquoi pas |
|---|---|
| Scénarios côte à côte, historique des versions rouvert comme un nouvel emploi du temps | **différé** (N10, P-96) ; l'historique des lots (E6) dit déjà ce qui a changé |
| Plusieurs objectifs de génération et leur comparaison | **différé** (N10) |
| La fiche d'un élève et le placement d'élèves selon leurs vœux | le supérieur place des **groupes**, pas des élèves un à un ; les demandes de cours viennent après le pilote (VSC-12, MOT-06) |
| Le conflit dit par la seule couleur | exclut les personnes daltoniennes (étude 20 § 5) : **icône et mot** (RI-20) |
| Une touche simple active partout (note, signet) | WCAG 2.1.4 : chez nous **seulement au focus du tableau** |
| L'attente mise en scène par une animation | notre calcul dure plusieurs minutes : progression, étapes, « Arrêter » ; mouvement réduit respecté |
| Une mémoire de l'IA sur la personne | IAG-02 q.11 : rien n'est gardé de la conversation |
| Plusieurs écoles sous un compte | une école par installation pour le pilote (D-01, 7 déc.) |
| Le classeur façon tableur comme écran de saisie | les écrans de saisie existent (salles, enseignants, groupes, enseignements) ; « Recueillir » y renvoie |
| Un plafond « meilleur possible » affiché en permanence | il reste aux Résultats et au contrôle avant calcul (N3) |

## 6. Ce qui change dans les autres plans

### EDT-09 ([plan](edt-09-studio-planification.md))

1. **§ 4, zones** : bandeau, indicateurs, **onglets du contenu** (Tableau, Problèmes, Séance, Règles), À placer, volet à **deux** onglets (Changements, Assistant) ; « Lot » s'écrit « Changements » à l'écran.
2. **§ 4, grille** : le **tableau du jour par ressource** est la vue par défaut ; la semaine d'une entité devient la vue seconde. La question 20 (FullCalendar) se repose : FullCalendar a une vue « ressources en lignes » **sous licence payante** (`resource-timeline`, hors de la version libre) ; **proposition** : une grille propre en CSS pour le tableau du jour (une `grid` de lignes et de créneaux, la couche clavier d'EDT-09), FullCalendar gardé pour la semaine d'une entité. **Aucune dépendance nouvelle** [à vérifier à l'étape N-a : la licence exacte de la version installée].
3. **§ 4, carte** : `objet` gagne `groupe` et `enseignement` ; le lot les accepte ; ordre d'application et transaction unique (§ 4.6).
4. **§ 4, raccourcis** : flèches haut et bas entre ressources ; Page précédente et suivante entre **jours** dans le tableau du jour (entre semaines dans la vue seconde) ; **N** et **B** au focus du tableau.
5. **§ 6, données** : **deux migrations** au lieu d'une : le verrou (E5) et la table des notes (N-d).
6. **§ 9, étapes** : cinq étapes ajoutées (§ 9 ci-dessous) ; **l'essai attend toutes les étapes sauf E8 (noyau)**.
7. **Questions 31, 32, 38** : réglées par N1, N2 et § 3 (le plan d'accueil est l'étape N-e).

### Vision ([studio-planification.md](studio-planification.md))

- § 3.1 : trois zones → **quatre temps** ; Publier devient l'action du dernier.
- § 3.15, commandes visibles : le bandeau garde **cinq** commandes (Annuler, Refaire, Appliquer, Publier, Plus) ; les onglets et la recherche n'en sont pas (navigation) ; « À placer » passe à gauche du tableau.

### IAG-02 ([plan](../ia/iag-02-assistant-planification.md))

- **Question 46 : décidée** (N9) ; le cas 1 et la question 42 changent (§ 7 ci-dessous).
- Question 6 et § « Format de la carte » : `objet` gagne `groupe` et `enseignement` ; l'assistant **peut proposer** « Dédoubler un groupe » et « Choisir un enseignant » (cartes que la personne ajoute aux changements), avec les mêmes droits que le studio.
- Question 40 : « À signaler » **est** l'onglet Problèmes du studio (un seul calcul, deux lectures).
- Pendant l'essai : panneau « non activé » (N8).

### MOT-13c

- L'onglet Règles du studio réutilise l'onglet « Règles de génération » ; une liste « Retirées » avec « Reprendre » est ajoutée (sans migration) ; **l'effet chiffré (c2) passe avant l'essai** ; « Réajuster ces séances » relie MOT-13c à E7.

### Génération vue de l'utilisateur ([plan](generation-vue-utilisateur.md))

- G1 : le titre qui compte, « ce qui bloque » et « ce qui est à savoir », le plafond annoncé avant le calcul.
- G2 : les quatre indicateurs (N3) ; une raison par séance sans place, **la première qui échoue** ; causes groupées avec leur action.

## 7. Question 46 d'IAG-02 : le report avec dérangement (N9)

**Le cas.** Un report déplace une séance sur un créneau qui en dérange d'autres. Le planificateur voit le groupe réajusté dans les changements, le garde (ou l'ajuste), puis clique **« Proposer à l'enseignant »**. Aujourd'hui, à l'acceptation, `appliquerReport` applique et publie **la seule séance reportée** ; les séances réajustées resteraient non publiées, et le publié montrerait deux séances dans la même salle.

**La règle décidée.** À l'acceptation de l'enseignant :

1. le serveur relit le groupe gardé (enregistré avec la demande, ci-dessous) ;
2. **une seule transaction** : `verifierPlace` revalide la séance reportée **et chaque séance du groupe** ; si une place n'est plus libre, **rien ne bouge**, la demande revient au planificateur (« La salle B14 n'est plus libre mardi à 10 h 30 : choisissez une autre option »), l'enseignant est prévenu que son report attend ;
3. sinon, le report et le groupe sont **appliqués ensemble**, puis **publiés ensemble aussitôt**, comme le report d'aujourd'hui (décision du 21 oct.) ;
4. **un seul message par enseignant touché** : celui qui a demandé le report, et ceux dont une séance a été réajustée (la liste de leurs changements, comme la notification unique d'EDT-09) ; les étudiants des groupes touchés sont prévenus comme aujourd'hui.

**Ce que cela change à la décision A** (hors du studio, rien ne change) : le circuit du report **publie toujours aussitôt** ; il publie maintenant **aussi** les séances réajustées qui l'accompagnent. Rien d'autre ne change dans les écrans actuels.

**Où vit le groupe entre la proposition et l'acceptation.** Le lot vit dans le navigateur ; une acceptation peut venir des jours plus tard. Le groupe doit donc être **enregistré avec la demande de report**. Deux voies :

| Voie | Comment | Migration |
|---|---|---|
| **(a) proposée** | une colonne JSON `groupe_reajuste` (nullable) sur la table des demandes de report : la liste des cartes gardées (séance, avant, après), écrite à « Proposer à l'enseignant » | **oui**, une troisième (numéro à demander au coordinateur) |
| (b) | une table à part des groupes en attente | oui, et une table de plus |

**Pendant l'attente**, les séances du groupe sont **réservées** : le studio les montre « en attente d'un report » (signe et mot) et refuse de les déplacer (« Ces séances attendent la réponse de M. X à un report »), comme le réajustement refuse déjà une séance voisine dont une demande est en cours (IAG-02 q.32). Si l'enseignant **refuse** ou **propose un autre créneau**, le groupe est abandonné et ces séances redeviennent libres ; rien n'a bougé.

**Tests** : acceptation avec groupe (tout appliqué et publié, un message par enseignant) ; place prise entre-temps (rien ne bouge, 409, retour au planificateur) ; refus (groupe abandonné) ; séance du groupe touchée dans le studio pendant l'attente (refus avec sa raison) ; report sans dérangement (comportement d'aujourd'hui, inchangé).

**La troisième migration (voie a) est acceptée** (chef, 20 déc., 18 h 02, question N16) ; son numéro est à demander au coordinateur.

## 8. Le déploiement « studio seul » (N5 à N8)

**C'est une décision de serveur : le chef seul lance les commandes.** Cette section dit ce qu'il faut ; le plan court de l'installation (étape N-f) donnera les commandes exactes.

| Sujet | Ce qui est prévu |
|---|---|
| **Quand** | quand le studio est **complètement prêt** (N12) : toutes les étapes du § 9 sauf E8 (noyau) ; l'assistant après QJE-07 (N8) ; **après la fin des mesures du solveur en cours sur le serveur** (E6c, CX-33), pour ne pas fausser leurs temps |
| **Où** | sur le serveur de la démo, **une installation à part** : sa propre pile de conteneurs (serveur, site, base), **sa propre base**, ses propres réglages ; derrière le même routeur que la démo, sous **sa propre adresse** (proposition : `studio.iplanner.fr` ; nom définitif au chef) ; la démo `iplanner.fr` et l'application mobile ne sont **pas touchées** |
| **Données** | une **copie** du référentiel de l'école déjà chargé sur la démo (campus, salles, classes, effectifs), et des séances d'essai ; **aucun fichier de l'école dans le dépôt** ; aucune donnée d'étudiant réelle (effectifs seulement) ; la copie se **remet à zéro** à volonté depuis une sauvegarde faite avant l'essai |
| **Qui** | un compte par testeur (décision du 20 déc.), **rôle 9 à portée école**, mot de passe provisoire changé à la première connexion (règle gardée), **double authentification** (ADM-01, A3) ; le chef et le coordinateur ont un compte d'administration ; aucun compte d'enseignant ni d'étudiant réel |
| **Ce que voit un planificateur** | un interrupteur d'installation **`STUDIO_SEUL=true`**, lu par le serveur **et** par le site : menu réduit à **Planification** (les quatre temps) et **Compte** ; tout autre écran absent du menu ; **toute autre route répond 404** côté serveur (le serveur ne croit pas le client) ; la liste des routes laissées ouvertes est écrite dans le plan de l'étape N-f et testée |
| **Envois (N7)** | **aucun envoi sortant** : courriel sans compte réglé (`configurationCourriel` à l'état « absent » : rien ne part, le courriel est journalisé), push coupé (`PUSH_DISABLED=true`) ; les notifications restent visibles dans Planner ; un **bandeau** « Installation d'essai » en tête de chaque page |
| **IA (N8)** | aucune clé d'IA sur cette installation ; l'assistant affiche « non activé » ; le réajustement (code) marche |
| **Journal** | qui a appliqué, publié, dédoublé, choisi un enseignant, posé une note ; le journal de l'essai sert au retour des testeurs |
| **Retour arrière** | retirer l'adresse du routeur, arrêter la pile de l'essai, effacer sa base ; la démo n'a rien partagé avec elle. Aucune donnée de l'essai ne revient dans la démo |
| **Mesures** | mémoire et processeur de la pile de l'essai pendant une journée d'usage, écrits dans la fiche de l'étape N-f (besoins matériels de QUA-18) |

**Ce qui reste au chef au moment de l'installation** : le nom de l'adresse ; la liste des testeurs ; la date ; le lancement des commandes.

## 9. Étapes et ordre

Les étapes d'EDT-09 gardent leurs numéros (1 à 9). L'avenant en ajoute sept, de taille M au plus ; N-g vient de l'étude des options de nOS (#604, M5, Q2) :

| Étape | Contenu | Dépend de | Migration |
|---|---|---|---|
| **N-a. Tableau du jour** | grille par ressource, regroupements, couche clavier (flèches, jours), verdict sur les cases ; semaine d'une entité en vue seconde. **+ M1** : quatrième regroupement, **par module** (une ligne par module de la portée), sans route | E2 (verdict) | non |
| **N-b. Problèmes et Séance** | onglet Problèmes (le calcul « À signaler » d'IAG-02, sans IA), onglet Séance (options classées, recommandée). **+ M2** : en tête des Problèmes, « Ce qui débloque le plus » (trois corrections au plus, calculées **sans IA** par l'évaluateur unique, utilisables pendant l'essai) ; « Ignorer » un problème, gardé par la nature `ignore` de N-d (§ 4.7) | E3, E7 | non |
| **N-c. Règles et ajouts** | onglet Règles (composant de MOT-13c, liste « Retirées », effet chiffré, Réajuster ces séances) ; les trois ajouts, objets `groupe` et `enseignement` dans le lot | MOT-13c c1 et c2, E3, E7 | non |
| **N-d. Notes et signets** | table, routes, signes sur le tableau, liste à l'accueil ; la nature `ignore` prévue dès la migration | N-a | **oui** |
| **N-e. Accueil et quatre temps** | accueil, Recueillir (état), fil des temps ; branche G1 et G2. « Reprendre » (la dernière vue) se garde dans le navigateur (Q13) | G1, G2, N-a | non |
| **N-g. Exporter et imprimer** (S) | la vue en cours en tableur (`.xlsx`, SheetJS en import dynamique), en CSV ou à l'impression (`@media print`). Le fichier se construit dans le navigateur à partir du jeu de la semaine et de ses libellés. Les changements en attente sont exclus sauf si une case les ajoute. Rien n'est envoyé : le PDF officiel reste celui d'EDT-04. Détail : étude, § 5.5 | N-a | non |
| **N-f. Installation d'essai** | `STUDIO_SEUL`, routes fermées, bandeau, plan court des commandes pour le chef | toutes les autres | non |

**Ajouts dans d'autres étapes** (#604, détail dans l'étude, § 5) :

| Manque | Étape | Ce qui s'ajoute |
|---|---|---|
| **M3** | G1 ([génération vue de l'utilisateur](generation-vue-utilisateur.md)) | au-dessus de « Générer », une ligne toujours visible qui résume le calcul : période, filières, séances à placer et verrouillées, durée annoncée. Elle n'ouvre aucune fenêtre de confirmation (RI-07, Q11) et ne demande aucune route |
| **M4** | G2 | dans Résultats, deux tableaux repliés : charge des enseignants et occupation des salles, chacun avec « Voir dans le studio ». Les charges viennent de `GET /api/suivi/enseignants` ; l'occupation est un champ `occupation` de `GET /api/generation-automatique/sessions/:id`, sans route nouvelle |
| **M6** | E4 (EDT-09) | « Échanger avec… » dans le menu de la séance : un groupe de deux cartes `deplacer`, défait en un seul pas par Ctrl+Z, sans route nouvelle (Q14). S'y ajoute le **plein écran** par « Plus » et la palette, sans raccourci propre, non proposé sous 700 px (Q12) |
| M7 | hors du studio | import revu avant d'entrer : avenant court d'ADM-03, **après l'essai** (Q10) |

**Question 46** (§ 7) : une étape d'IAG-02 (E7 du report avec groupe), avec la migration de la voie (a).

**Ordre** (étude des options de nOS, § 6, visée le 23 déc.) : 1, 2, 9, 3, 4 (**+ M6**), **N-a** (**+ M1**), 7, 5, 6, **N-b** (**+ M2**), MOT-13c c1 et c2, **N-c**, G1 (**+ M3**), G2 (**+ M4**), G3, **N-d**, **N-e**, report avec groupe (IAG-02), **N-g**, **N-f** ; puis l'essai ; E8 quand MOT-14 E4 est fusionnée ; l'assistant quand le modèle prévu par QJE-07 est posé.

**Les routes des étapes** (étude, § 5.8, visée le 23 déc.). Toutes sont sous `/api/studio-planification/*`, avec `exigerDroit` et `exigerPortee` (jamais `requireAdmin`), 404 hors portée et le limiteur de débit. Chacune se valide avec le plan de travail de son étape, comme celle d'E2.

| Étape | Route | Droit | Ce qu'elle rend ou fait |
|---|---|---|---|
| N-a | aucune nouvelle : `GET /semaine` (E1, E2) | `planning.lire` | le tableau du jour est une vue du jeu de la semaine |
| E3 (indicateurs) | `GET /indicateurs?debut=&fin=&portee=` | `planning.lire` | le volume prévu de la période et les plafonds de charge ; le navigateur recalcule les quatre indicateurs à chaque pas |
| N-b | `GET /problemes?portee=&semaine=` | `planning.lire` | la liste « À signaler » (le `signaler.js` d'IAG-02, un seul calcul) et le bloc `leviers` de M2 (trois au plus) |
| N-b | `POST /problemes/:cle/ignorer`, `DELETE /problemes/:cle/ignorer` | `planning.ecrire` | « Ignorer » de M2 (nature `ignore`, § 4.7) |
| N-b | `GET /seances/:id/options?semaine=` | `planning.lire` | créneaux possibles classés, l'un « recommandé » avec sa raison. Les critères viennent de `comparer.js`, à écrire à l'étape 3 d'IAG-02 ; si N-b passe avant, N-b l'écrit et IAG-02 le reprend |
| N-c | `GET /enseignements/:id/enseignants-possibles` | `planning.ecrire` et rôle 4 | enseignants compétents et libres, du moins au plus chargé (logique de `remplacantsPossibles`) |
| N-c | `POST /lots` (existe en E3) | selon chaque carte | accepte `objet: groupe` et `objet: enseignement` (§ 4.6) |
| N-c | règles : routes existantes de MOT-13 (`/api/moteur/versions`, `/apercu`, `/:id/appliquer`, `GET /versions/:id`) et celle de l'effet chiffré de c2 | celles de MOT-13c | aucune route du studio |
| N-d | `GET /notes?cible_type=&cible=`, `POST /notes`, `PATCH /notes/:id` (texte, fait), `DELETE /notes/:id` | lire `planning.lire` ; écrire `planning.ecrire` ; supprimer : l'auteur ou un compte à portée école | § 4.7 |
| N-e | `GET /accueil` | `planning.lire` | les comptes des quatre temps et les notes ouvertes ; « Reprendre » se lit dans le navigateur |
| N-g | aucune | `planning.lire` | M5 : la direction et l'observateur exportent ce qu'ils lisent |

**Ce qui ne change pas** : aucun code d'« Appliquer » avant l'étape 9 ; aucun code avant le visa du chef sur la vision, sur EDT-09 et sur cet avenant, le lot c2 d'ADM-01, #391 et EDT-03.

## 10. Les maquettes

Dans [`docs/maquettes/studio-planification/`](../../maquettes/studio-planification/index.html), HTML statique, charte de Planner (`shared/charte/jetons.json`), données fictives, pour la correction du chef. Elles montrent l'organisation et les états ; elles ne sont pas le code.

| Fichier | Écran |
|---|---|
| `index.html` | sommaire et légende |
| `accueil.html` | accueil de la planification : quatre temps, notes ouvertes, reprise |
| `studio-tableau.html` | le studio, onglet Tableau : tableau du jour regroupé par salles, une séance saisie avec le verdict des cases, un groupe réajusté dans Changements, À placer, indicateurs |
| `studio-problemes.html` | l'onglet Problèmes, une cause dépliée avec son détail et ses corrections |
| `studio-seance.html` | l'onglet Séance : une séance qui ne tient pas, ses options, la recommandée |
| `studio-regles.html` | l'onglet Règles : règles en phrases, effet, « Réajuster ces séances », les trois ajouts |
| `publier.html` | la fenêtre de publication, avec la mention de l'installation d'essai |

## 11. À confirmer sur les captures (`G:\usenos`)

1. L'orientation et la densité du tableau de nOS ; ce que porte une carte.
2. Ce que montre le tableau **pendant** un glisser ; le refus d'une dépose.
3. Annuler, refaire, l'équivalent clavier du glisser.
4. L'emplacement et le contenu d'une ligne du panneau des changements ; l'annulation d'une seule ligne.
5. La disposition exacte du studio (onglets, panneau de l'IA, largeurs).
6. L'en-tête global : ce qu'il contient et ce qui reste fixe.
7. L'accueil à la reprise d'un travail en cours.
8. Le studio sur un téléphone ; le thème sombre.
9. **Ce que montrent les captures du chef et les vidéos de Whissy** : inconnu à ce jour ; elles peuvent montrer des écrans absents de cet avenant.

## 12. Questions de la relecture

N13 à N16 ont été répondues par le chef le 20 déc. à 18 h 02, N17 à 18 h 03, chacune comme proposé.

| N° | Question | Réponse |
|---|---|---|
| N13 | « Le studio complètement prêt avant l'essai » (N12) comprend-il l'assistant ? | **non** : l'essai commence sans l'assistant (N8) ; il s'ajoute quand QJE-07 est tranché |
| N14 | Dédoubler un groupe : le studio propose-t-il une répartition des étudiants ? | **non** : la répartition se fait dans l'écran des groupes (rôle 4) ; la publication signale un groupe sans étudiant |
| N15 | Durée de garde des notes : jusqu'à la fin de l'année de l'école, puis effacement ? | **oui** ; une note cochée « fait » reste lisible jusque-là |
| N16 | Report avec groupe : troisième migration (colonne `groupe_reajuste` sur les demandes de report) ? | **oui**, voie (a) du § 7 |
| N17 | Questions encore ouvertes des plans d'EDT-09 et de la vision (12 : modèles de contraintes ; 16 : cinq planificateurs testeurs ; 23, 29, 30, 33, 34, 37) : l'essai tient-il lieu du test de la question 16 ? | **oui** (chef, 20 déc., 18 h 03) : les testeurs sont les membres de la planification de l'école ; les autres questions restent au visa du plan d'EDT-09 |

## 13. Grille de relecture d'écran (`regles-interface.md`, § 9), pour les écrans ajoutés

| Question | Tableau du jour | Problèmes | Séance | Règles et ajouts | Accueil |
|---|---|---|---|---|---|
| 1. Une action principale | Appliquer (bandeau) | aucune pleine : une action par ligne | « Choisir » sur la recommandée | « Ajouter une règle » | le temps en cours |
| 2. Clavier, focus | un arrêt, flèches, jours | liste dépliable, un arrêt | options en liste | onglets ARIA, formulaires | cartes en liens |
| 3. axe-core | à tester | à tester | à tester | existant pour les règles | à tester |
| 4. Pas la couleur seule | signe et mot sur chaque état | compte et mot | « Recommandé » en mot | « obligatoire », « préférence » en mot | état en mot |
| 5. Cibles | 24 px dans les cases, 44 px les actions | 44 px | 44 px | 44 px | 44 px |
| 6. Autre voie que le glisser | clavier, clic puis clic, onglet Séance | sans objet | sans objet | sans objet | sans objet |
| 7. Annuler plutôt que confirmer | Annuler, Refaire | « Ignorer » réversible | — | brouillon des règles | — |
| 8. Quatre états | § 4.5.1 et EDT-09 | § 4.5.3 | vide, chargement, erreur | existant | § 3.2 |
| 9. Refus utile | raison, ressource, solution | détail par sous-groupe | pourquoi elle ne tient pas | ce que la règle touche | — |
| 10. Trois langues | textes en fr, en, ar | idem | idem | idem | idem |
| 11. Attente | verdict < 400 ms | squelette | squelette | aperçu | comptes courts |
| 12. 700 px, 200 % | liste d'une ressource | une colonne | une colonne | une colonne | une colonne |
| 13. Droite à gauche | créneaux de droite à gauche | logique | logique | logique | logique |
| 14. Mesures | verdict p95, poids du jeu | durée du calcul | — | — | — |
