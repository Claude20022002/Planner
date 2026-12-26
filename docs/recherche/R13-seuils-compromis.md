# R13 · Seuils et compromis : quelles règles strictes peuvent céder, et comment

4 déc. 2026, tâche T3 du coordinateur (demande du chef, 10 h 30 : « plusieurs autres paramètres auront besoin d'un seuil, des concessions, des compromis »). Pas de code. Étiquettes : *démontré*, *lu* (source citée), *supposé*, *proposition*. Inventaire tiré de trois sources :

- le catalogue MP-1 (`backend/services/moteur/catalogue/parametres/*.json` à `7b8fe23d` : 498 paramètres, dont **48 règles `strict`** et 87 `souple`) ;
- le contrat v1.4 (h01 à h12, c01, c02, contraintes déclarées à trois niveaux) ;
- le modèle (§ 2 à § 5).

## 1. Le gabarit : la marge de capacité

D'après le modèle § 5.1 (*décision* du 3 déc.), un seuil a cinq pièces :

1. une **règle stricte** de référence ($n_\ell\le q_r$) ;
2. une **marge admise**, relative ($\rho$ %) et absolue ($p$), dont on retient la plus petite ;
3. un **coût par paliers**, convexe et nul en 0 (pentes 2, 6, 18) ;
4. un **plafond dur** $\kappa$, que la marge ne franchit jamais ;
5. une **activation par l'école**, éteinte par défaut quand $\rho=p=0$.

Deux garde-fous complètent ces pièces :

- la **post-condition** « évitables » : aucun dépassement ne reste s'il existait une salle conforme libre ($o_{01}$) ;
- la **monotonie** *démontrée* : agrandir la marge agrandit le domaine et n'augmente le coût d'aucune solution, donc l'optimum de $C$ ne monte pas (exact seulement, pas pour une heuristique).

**Lemme général** (*démontré*, même preuve). Supposons qu'élever un seuil $\theta$ ne retire aucune solution admissible et n'augmente le coût d'aucune. Alors l'optimum ne monte pas et la faisabilité ne se perd pas. C'est vrai pour tout coût de la forme $\phi_\theta(e)$, à paliers proportionnels au seuil, comme en § 5.1. C'est faux si l'activation change le coût de solutions déjà admissibles, par exemple si elle repondère d'autres termes. Une telle forme est donc à refuser.

**Ce que font les autres** (*lu*) :

- **ITC 2019** [15, § 4] : « each type of distribution constraint can be either soft or hard ». La limite de charge d'une journée (`MaxDayload(S)`, § 4.2.17) est dure ($\le S$) ou souple, avec une pénalité linéaire par créneau en excès, divisée par le nombre de semaines. C'est un seuil sans paliers.
- **Carleton** [50] : bloc de 3 h, 6 h par jour, 9 h d'amplitude, toutes précédées de « normally » ; 12 h de repos « to the extent to which it is possible ». Elles sont modifiables « at the request of the instructor and with approval of the Chair ».
- **CSUSB** [51] : « shall not » plus de 4 h de suite sans une heure de pause, ni plus de 6 h par jour, avec 12 h de repos. Dérogation : « in writing, subject to the approval of [the] chair […] and their dean ». C'est une règle stricte, avec une dérogation nominative.
- **Surrey** [52] : « normally » 3 h de suite (cours) ou 4 h (TP), une heure de déjeuner « every day » ; mais la capacité « must not exceed » : aucune marge.

## 2. Ce qui ne doit jamais avoir de seuil

- **Décision du chef** : c01 (séance placée), c02 (références), h01 à h03 (une salle, un enseignant, un groupe à la fois).
- **Proposition** d'étendre la liste (Q41), pour des raisons physiques, légales ou de sécurité, pas de confort :
  - contrat : h07 (sans salle, la séance n'a pas lieu ; le distanciel est un levier, pas un seuil), h08 (grille du régime), h10 `INDISPONIBLE` (l'échelon souple existe déjà, `ÉVITER` ; céder reviendrait à décider à la place de l'enseignant) ;
  - catalogue : `CAL.REGLE.FERMETURE`, `EVT.REGLE.RESPECTES`, `HUM.REGLE.ACCESSIBILITE`, `HUM.REGLE.RATIO_ENCADREMENT` et `ENCADREMENT`, `HOR.REGLE.TRANSPORT_SCOLAIRE` (mineurs) ; h05 et h06 pour les salles à risque (laboratoire, atelier).
- Un compromis sur ces règles passe par un **levier** de R10b § 5, nommé et montré, jamais par une marge silencieuse.

## 3. Inventaire des règles qui peuvent céder

« Niveau » vaut d (dur), m (moyen), s (souple). Défaut proposé : **éteint** partout, avec le comportement actuel. Monotonie : « oui » au sens du lemme, si la forme proposée est suivie.

| Règle (code) | Aujourd'hui | Forme du seuil | Coût du dépassement | Qui règle | Risque | Sources |
|---|---|---|---|---|---|---|
| h04 capacité | d + marge (§ 5.1) | fait | paliers 2, 6, 18 | école, plafond $\kappa$ | sécurité incendie au-delà de $\kappa$ | modèle § 5.1 ; Surrey : aucune marge |
| `SAL.REGLE.EFFECTIF_ORDINATEURS` | d, absent | relatif (élèves par poste, ex. 2) + plafond | paliers par élève sans poste | école | pédagogie | *supposé* |
| h11 minutes par jour, groupe et enseignant | d, 480 min (`ENS.CHARGE.MAX_H_JOUR`, `HOR.REGLE.MAX_H_JOUR_GROUPE`, modifiables) | absolu (minutes) + plafond | paliers par tranche de 30 min | école ; plafond du pays pour un salarié | droit du travail ; fatigue | ITC 2019 `MaxDayload` [15] ; Carleton, CSUSB : 6 h [50, 51] ; Maroc : 10 h par jour (art. 184) [53] **à vérifier** |
| `ENS.CHARGE.MAX_H_SEMAINE` | d, saisie, non branché au solveur | absolu + plafond | paliers par heure | école, contrat de l'enseignant | droit du travail | — |
| Heures d'affilée (bloc) | absent ; déclarée `d_plafond` SUITE (3 niveaux) | plafond de longueur + tolérance d'un créneau | paliers par créneau | école, par type (cours, TP) | fatigue | Surrey 3 h / 4 h ; CSUSB 4 h ; Carleton 3 h ; ITC `MaxBlock` [15, § 4.2.19] |
| `ENS.CHARGE.REPOS_ENTRE_JOURNEES` | d, absent | minimum absolu (ex. 12 h) + plancher dur | paliers par heure manquante | école, plancher du pays | droit du travail | CSUSB, Carleton : 12 h |
| `HUM.REGLE.PAUSE_OBLIGATOIRE` (déjeuner) | d, absent | fenêtre + durée minimale | coût fixe par jour sans pause | école | santé | Surrey : 1 h chaque jour ; Carleton : 30 min « where possible » |
| h09 séance double | d ; le suivant admet une pause de 30 min au plus (P:45, codé en dur) | **déjà un seuil**, fixe ; à rendre réglable | aucun : reste dur | école | aucun | *lu* : `probleme.js:45` |
| `MAT.REGLE.VOLUME` | d, saisie ; le déploiement accepte un dépassement de moins d'un créneau (D:146-147) | **déjà un seuil**, implicite ; tolérance ± en minutes, plafond d'un créneau | paliers par créneau manquant | école ; le plancher légal si `REG.REGLE.VOLUMES_OFFICIELS` | conformité du diplôme | *lu* : `deploiement.js:146` |
| h05 type de salle | d | **table de substitutions** (TD en salle de cours, oui ; TP hors labo, jamais) | coût fixe par substitution | école | sécurité (labos exclus, § 2) | *proposition* |
| h06 équipements | d | équipements séparés en « essentiel » et « confort » ; le confort peut manquer | coût par équipement manquant | école | sécurité si l'équipement est essentiel | *proposition* |
| h12 trajet | d (table non complétée, Q24) | tolérance en minutes sous le trajet + plancher dur | paliers par minute manquante | école | retards ; mobilité réduite (Surrey : « mobility needs ») | ITC `SameAttendees` [15] ; voir T4 (R8) |
| `ENS.REGLE.CAMPUS_AUTORISE` | d, absent | aucun : la règle devient souple (oui ou non) | coût fixe | école, par enseignant | — | — |
| Déclarées dures (`d_plafond`, `d_repartition`, `d_ensemble`) | d, m, s déjà possibles | le niveau **moyen** est déjà un compromis lexicographique ; manque le plafond dur d'un niveau souple | inchangé | école | selon la règle | contrat § 3 |

- **Deux seuils existent déjà sans être dits** : la pause interne d'une séance double (30 min) et la tolérance de volume (moins d'un créneau). Les rendre réglables, avec ces valeurs par défaut, ne change aucun planning (*démontré* : les valeurs par défaut reproduisent le code).
- Les règles d'examen (`EXA.*`) sont hors MOT-14.

## 4. Qui règle, et à quel niveau

Proposition, d'après MP-1 (`conception-mp1.md` § 2 et § 3) :

- **plafond légal ou de sécurité** : niveau plateforme ou pays (`force_reglable` ; aucune règle de pays n'est écrite dans le moteur, `ETA.ID.PAYS`) ; l'école ne le dépasse pas ; attend ME-4, plafond fixe d'ici là ;
- **tolérance** : niveau établissement, valeur **datée** (versions MP-1 : brouillon, appliquer, annuler) ; activation explicite avec aperçu des séances touchées (ME-2b) ; chaque dépassement montré, comme $o_{01}$ ;
- **dérogation nominative** (modèle de CSUSB) : niveau personne (`modifiable`), sans changer la force (D-09) ; elle garde la trace de qui l'a accordée, et quand.

## 5. Questions au chef

- **Q41** · Étendre la liste « jamais de seuil » du § 2 : h07, h08, h10 `INDISPONIBLE`, fermetures, événements bloquants, accessibilité, encadrement et transport des mineurs, h05 et h06 pour les salles à risque. *Proposition* : oui.
- **Q42** · Premier seuil après la marge : h11 (minutes par jour). Tolérance absolue en minutes, éteinte par défaut ; paliers 2, 6, 18 par tranche de 30 min ; plafond = règle du pays pour un enseignant salarié, valeur de l'école pour un groupe. *Proposition* : oui. Le plafond marocain (10 h, art. 184) est à faire confirmer par l'avis juridique (Q32).
- **Q43** · Rendre réglables les deux seuils implicites (pause de 30 min d'une séance double ; volume dépassé de moins d'un créneau), avec leurs valeurs actuelles par défaut. *Proposition* : oui, sans effet sur les plannings.
- **Q44** · h05 et h06 : une table de substitutions de types et des équipements « essentiel / confort », plutôt qu'un seuil chiffré. *Proposition* : oui, labos exclus.
- **Q45** · h12 : attendre T4 (campus éloignés séparés, R8) avant toute tolérance sur les trajets. *Proposition* : oui. Si les campus éloignés sont séparés, il ne reste que des trajets courts entre bâtiments d'un même campus.
- **Q46** · Nouvelles règles (repos entre journées, pause de déjeuner, heures d'affilée) : d'abord **souples** et éteintes, puis plafond dur au besoin. *Proposition* : oui ; valeurs des écoles, pas du moteur.
- **Q47** · Niveaux de réglage (§ 4) : plafond plateforme ou pays, tolérance établissement datée, dérogation nominative tracée. *Proposition* : oui.

## 6. Ordre de priorité proposé

Du plus utile et du moins risqué au plus coûteux :

1. Q41 et Q47 : le cadre, avant tout seuil.
2. Q43 : deux seuils déjà là, aucun effet.
3. Q42 : h11, la règle la plus souvent bloquante (*supposé* : non mesuré au banc ; à vérifier par les certificats de R10).
4. Q44 : h05 et h06.
5. Q46 : les nouvelles règles.
6. Q45 : h12, après T4.

**Épreuve commune**, à écrire avant le code, sur le modèle de § 5.1 : seuil éteint, plannings identiques ; seuil agrandi, optimum exact non monté (petites instances, oracle CP-SAT) ; plafond jamais franchi ; mutant « coût appliqué à une solution déjà admissible ».
