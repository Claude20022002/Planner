# R8b · Campus éloignés : quand séparer, quoi synchroniser

Suite de R8 (§ 4, registre d'occupation). Tâche T4 du coordinateur (message de 11 h 32). Sans code. Étiquettes : *démontré*, *lu*, *supposé*, *calcul*, *proposition*.

## 1. Ce qui est décidé, et comment le lire

- **Décision du chef** (4 déc., 11 h ; `decisions.md` l. 925, branche de coordination) :
  1. les bâtiments d'un même site forment un seul campus ;
  2. des campus éloignés se gèrent comme des **établissements séparés**, reliés par le registre d'occupation pour les enseignants et groupes partagés ;
  3. la règle des trajets (h12) reste pour les campus proches.
- **D-20** (`docs/conception/plateforme/02-decisions.md`, 25 oct.) :
  - un établissement de plusieurs villes (EMSI) reste **un** établissement, à plusieurs **sites** étanches (« campus dissociés ») ;
  - l'option « un établissement par ville » a été rejetée : elle « casse le partage des enseignants, de la maquette et de l'administration ».
- Catalogue (*lu*, à `7b8fe23d`) : `LOG.SITE.ASSOCIES` (plan), `GRP.REGLE.SITE` (strict, plan), `ENS.REGLE.CAMPUS_AUTORISE`, `LOG.TRAJET.CAMPUS_MATRICE` (minutes), `LOG.TRAJET.DISTANCE` (km, « pour les coûts »).
- **Lecture proposée** (Q48). « Établissement séparé » veut dire **problème de planification séparé** : un site de D-20, résolu à part. Ce n'est pas une seconde base. Un enseignant partagé garde une seule fiche, et le registre porte ses réservations entre sites.

## 2. À partir de quand séparer

**Le seuil s'exprime en créneaux perdus, pas en kilomètres.** Notations :

- $\tau$ : trajet en minutes (la table existe déjà) ;
- $b$ : pause entre deux créneaux voisins ;
- $d$ : durée d'un créneau ;
- $S_h$ : nombre de créneaux d'une demi-journée ;
- $L$ : pause de midi.

Sur une grille uniforme (*supposé*), changer de campus entre deux séances d'une même demi-journée coûte $k(\tau)=0$ si $\tau\le b$, sinon $k(\tau)=\lceil(\tau-b)/(d+b)\rceil$ créneaux vides. C'est ce que règle aSc (« 0 » ou « 1 » période, § 4) et ce que tranche EDT (délai imposé par paire de sites).

| Zone | Condition | Ce qu'un planning valide permet | Traitement proposé |
|---|---|---|---|
| Z0 | $k=0$ | changer librement | **un seul campus** (décision 1) ; changement de bâtiment souple au besoin (`HOR.REGLE.CHANGEMENT_BATIMENT`) |
| Z1 | $1\le k\le S_h-2$ | changer dans la demi-journée, au prix de $k$ créneaux | **campus proches**, un seul problème avec h12 (décision 3) |
| Z2 | $k\ge S_h-1$ et $\tau\le L$ | changer seulement à midi | **sites séparés**, réservations par demi-journée |
| Z3 | $\tau>L$ | changer seulement d'un jour à l'autre | **sites séparés**, réservations par journée |

**Propriété** (*démontré*). En Z2, une séance d'avant et une d'après encadrent au plus $S_h-2$ créneaux vides : aucun changement n'est possible dans une demi-journée.

- Tout planning valide du problème commun fixe donc, pour chaque ressource partagée, un campus par demi-journée.
- À l'inverse, des plannings valides par site qui respectent cette attribution forment un planning commun valide pour h01 à h03 et h12.
- Séparer ne perd donc **que** la liberté de choisir l'attribution. La même chose vaut en Z3, par journée.
- Restent les règles **non séparables** du § 3, qui s'additionnent entre sites.

**Conséquence** (*calcul*, grille hypothétique). Avec $S_h=2$, Z1 est vide ($S_h-2=0$) : dès que $\tau>b$, deux campus ne peuvent échanger une ressource qu'à midi, et le problème commun n'apporte rien de plus que l'attribution. La valeur de Planner n'est pas mesurée : son suivant tolère une pause de 30 min (`probleme.js:45`). Il faut la lire grille par grille, au moment du réglage.

**Critères secondaires** (*supposé*, non mesurés) :

- peu de ressources partagées : séparer coûte peu, même en Z1 ;
- beaucoup de groupes partagés : garder ensemble (mais D-20 rend les sites étanches pour les étudiants, `GRP.REGLE.SITE`) ;
- grilles différentes entre campus (le cas d'Untis, § 4) : séparer, et réserver en minutes.

## 3. Ce que le registre doit synchroniser

1. **Enseignants partagés** : réservation (enseignant, intervalle en minutes, date), à la granularité de la zone (demi-journée en Z2, journée en Z3). On réserve en **minutes absolues**, pas en identifiants de créneaux : deux sites peuvent avoir deux grilles (Untis, § 4).
2. **Règles non séparables** (*démontré* : elles portent sur une somme entre sites) :
   - h11 (minutes par jour) ;
   - la charge de la semaine (`ENS.CHARGE.MAX_H_SEMAINE`) ;
   - le repos entre journées ;
   - les souples de journée (trous, un campus par jour).
   
   Deux sites qui respectent chacun 480 min peuvent en donner 960 à un même enseignant. Le registre doit donc porter un **budget** par (enseignant, jour), réparti entre sites avant les calculs (Q50), et pas seulement des créneaux occupés.
3. **Groupes** : aucun par défaut (sites étanches, D-20). Un groupe partagé, s'il existe, se traite comme un enseignant.
4. **Salles** : aucune par définition (un site partage ses salles en interne). Exceptions : les installations hors école (`LOG.SITE.INSTALLATIONS_SPORT`) et le matériel mobile prêté (`RES.MATERIEL.MOBILE`) deviennent des ressources du registre.
5. **Calendrier** : les fermetures par campus (`CAL.DATES.PORTEE`) restent locales ; les événements d'établissement passent par le registre.
6. **Ordre et retours** : ceux de S5 (R8 § 4). L'attribution des demi-journées des enseignants partagés vient d'abord, puis les sites se calculent en parallèle. Un constat d'impossibilité d'un site remonte à l'attribution (le retour termine, R8 § 4).

## 4. Ce que font les autres (*lu*, sauf mention)

- **UniTime** [54] :
  - les distances viennent des coordonnées GPS (par défaut, ellipsoïde WGS84), ou d'un mode ancien « Euclidean distance between coordinates × 10 meters » ;
  - les temps de trajet sont « pre-populated by the distances computed from room coordinates », en minutes par paire de salles, modifiables ;
  - « a building with no coordinates is assumed to be too far » ;
  - **aucun seuil** de distance n'est documenté pour « trop loin ».
- **EDT (Index Éducation)** [55] :
  - des sites, activés à part ;
  - un délai imposé par paire de sites ;
  - « EDT will not place lessons immediately after each other on sites that are too far apart » ;
  - limites de changements de site par jour : résumé seulement, **à vérifier**.
- **Untis** [56] : deux écoles partagent un enseignant, élément commun visible dans les deux, malgré « the different time grids used by the two schools ». Même version de base exigée.
- **TimeTabler** [57] : blocage manuel des périodes pour « avoid any 'instant commuting' » ; aucune limite chiffrée.
- **aSc** [58] (**à vérifier** : l'aide redirige vers un index, extraits de recherche seulement) :
  - temps de passage entre bâtiments en périodes (0 : pendant la pause ; 1 : une période libre) ;
  - déplacement des classes entre bâtiments coupé par défaut ;
  - nombre maximal de déplacements par jour et par enseignant.
- **Bilan** : aucun ne sépare par une distance. Tous comptent en **temps** ou en **périodes**, ce qui appuie le § 2. Aucun ne décrit de budget de charge entre deux écoles : c'est un apport à éprouver.

## 5. Questions au chef

- **Q48** · « Établissements séparés » se lit comme des sites de D-20, résolus à part dans **un** établissement : une fiche par enseignant, un registre entre sites. *Proposition* : oui (l'option « un établissement par ville » casse le partage, D-20).
- **Q49** · Le critère de séparation est en créneaux perdus $k(\tau)$ pour la grille de l'école ; Planner **propose** de séparer quand aucun changement n'est possible dans une demi-journée (Z2, Z3), et l'école décide (`LOG.SITE.ASSOCIES`). *Proposition* : oui ; jamais de seuil en km.
- **Q50** · Pour un enseignant partagé, le registre réserve par demi-journée (Z2) ou par journée (Z3), et répartit un budget de minutes par jour entre sites (h11, charge de la semaine). *Proposition* : l'école fixe la répartition ; à défaut, S5 la propose au prorata des heures de chaque site.
- **Q51** · Ordre : attribution des demi-journées partagées d'abord, puis sites en parallèle, avec retours (R8 § 4). *Proposition* : oui.

**Épreuve** (au coordinateur, pas au chercheur). Deux campus, $\tau$ variant de Z0 à Z3. Comparer le problème commun et les sites séparés avec registre (séances placées, $C$). En Z2 et Z3, l'écart doit venir seulement de l'attribution (§ 2) ; un écart en Z2 avec attribution optimale réfuterait la propriété.
