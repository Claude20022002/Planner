# MOT-14 · Audit de la logique du solveur (phase 1)

2 décembre 2026. Sources : `origin/main` `dd5401c8` (arbre `solver/` `8e75c96d`), image `planner-solver:mot-14`
(`sha256:d52aaae7d96c…`), profil de ressources `vps` (1,5 CPU, 640 Mio) sauf mention.

**Portée.** Cet audit prouve des comportements ; il ne mesure pas de performance. Codex travaillait sur la même machine pendant
les sondes : aucun temps ci-dessous ne sert au verdict, qui viendra des campagnes sur machine libre. Preuves brutes :
`results/audit/2026-12-02-*.json`. Chemins Java relatifs à `solver/src/main/java/ma/hestim/solver/`.

Légende : **prouvé** (code ou mesure), **hypothèse** (à tester en campagne).

## 1. Pipeline

```mermaid
flowchart LR
  A["Planner : probleme.js"] --> B["POST /timetables<br/>JetonFiltre, ProblemeRecu.verifier"]
  B --> C["relier : index, domaines L×T et L×R, visées"]
  C --> D["Heuristique de construction<br/>(par défaut)"]
  D --> E["Recherche locale<br/>(par défaut, 1 fil)"]
  E --> F["Meilleure solution en mémoire<br/>GET toutes les 2 s"]
  F --> G["Analyse des règles"]
  G --> H["deploiement.js : chaque séance repasse<br/>par validerAffectation"]
```

Paradigme : **heuristique constructive puis recherche locale** (Timefold 1.35, réglages par défaut, aucune phase déclarée :
`ConfigurationSolveur.java:32-36`). Ni modèle MILP, ni propagation de contraintes, ni borne, ni preuve.

## 2. Verdict de l'audit

| N° | Sévérité | Constat | État |
|---|---|---|---|
| C1 | **critique** | Le score dépend de l'ordre des leçons : Timefold arrête le calcul, la génération échoue | prouvé, **correctif testé** |
| C2 | **critique** | Une solution incomplète est notée `0hard/0medium/0soft`, sans violation | prouvé |
| M1 | majeur | Le service ne rend jamais la main avant 5, 10 ou 20 s, même sur un optimum évident | prouvé |
| M2 | majeur | Aucune borne, aucune preuve d'optimalité ni d'infaisabilité | prouvé |
| M3 | majeur | La construction évalue créneaux × salles pour chaque leçon : elle ne finit pas sur un grand jeu | prouvé (cause), loi à mesurer |
| M4 | majeur | Aucune notion de stabilité : une reprise à chaud réécrit presque tout le planning | prouvé sur un cas |
| M5 | majeur | Entrées malformées : 500, échec tardif ou acceptation silencieuse au lieu d'un refus 400 | prouvé |
| M6 | majeur | Une leçon épinglée sur un créneau inconnu est **désépinglée en silence** | prouvé |
| M7 | majeur | Résultat non reproductible d'un calcul à l'autre, et sensible à l'ordre des données | prouvé sur un cas, ampleur à mesurer |
| m1 | mineur | Conflit CM/TD non vu si une leçon arrive sans `feuilles` | prouvé ; Planner les envoie toujours |
| m2 | mineur | Les indisponibilités ne réduisent pas le domaine des créneaux | prouvé |
| m3 | mineur | Équité entre enseignants, étalement, heures hebdomadaires : absents de l'objectif | prouvé |
| m4 | mineur | Poids non normalisés : une règle comptée par feuille pèse selon la taille du groupe | prouvé |
| m5 | mineur | Chaque GET après la fin recalcule toute l'analyse | prouvé, coût faible mesuré |
| m6 | mineur | `PHASE_ASSERT` par défaut en production ; un seul fil | prouvé ; gain à mesurer |

## 3. Constats critiques

### C1. Score dépendant de l'ordre, calculs arrêtés

**Cause.** `trajetsTropCourts` (règle **dure**, `contraintes/ContraintesEmploiDuTemps.java:216`) et `changementsDeSalle` (règle souple,
`contraintes/UsageDesSalles.java:42`) trient la journée par heure de début seulement. Deux leçons qui commencent ensemble, donc en conflit,
restent dans l'ordre où le moteur les a insérées. Le décompte des voisines change avec cet ordre : le score incrémental et le score recalculé
diffèrent. Timefold le voit en fin de phase (`PHASE_ASSERT`) et lève « Solver corruption was detected. Solutions provided by this solver can
not be trusted ». Le service répond `ECHEC`, et Planner affiche « Le calcul a échoué » (`solveurClient.js`, `attendreSolution`).

**Preuves.**

| Essai | `main` | Correctif |
|---|---|---|
| Même affectation, leçons mélangées : score différent (20 cas) | **20 sur 20** | 0 sur 20 |
| Vérificateur indépendant contre score natif, 20 règles | écart sur h12 ou s09 : 94 cas sur 150 | **0 cas sur 100** |
| Calculs réels, instances volontairement abîmées, trois campus | 6 échecs sur 12 | 0 sur 12 |
| Instances à **deux campus**, faisables par construction | **6 échecs sur 14** | 0 sur 14 |
| Instances à deux campus, toutes (infaisables comprises) | **14 échecs sur 22** | 0 sur 22 |
| Instances à un campus | 0 sur 25 | 0 sur 25 |

Le défaut n'apparaît que si une phase se termine avec un conflit ; c'est justement le cas des écoles **à plusieurs campus, aux plannings tendus**.
À un campus, la règle souple suffit en principe à le déclencher ; aucun cas observé sur 25.

**Correctif** : ordre total (début, fin, identifiant), `Lecon.ORDRE_DE_LA_JOURNEE`, branche `fix/mot-14-score-stable` (`17f16d79`), deux tests
qui échouent sans lui, 60 tests Java verts. **Gain** : plus d'échec de ce type. **Vérification** : E2 et E5 sur graines neuves, avant et après.

### C2. Une solution incomplète passe pour parfaite

Les leçons sans créneau ne sont vues par aucune règle (`posees`, `ContraintesEmploiDuTemps.java:55-57`), et `creneau` n'est pas déclaré
« peut rester vide » (`domain/Lecon.java:52-53`) : si le temps tombe pendant la construction, rien ne pénalise les leçons non placées.

**Preuve** : jeu de 4 800 leçons, 30 s : **149 leçons placées sur 4 800, score annoncé `0hard/0medium/0soft`, aucune violation**.
MOT-02 l'avait observé ; le comportement est inchangé.

**Effet réel** : `deploiement.js:81-86` signale les leçons sans créneau une par une, donc aucune séance fausse n'est créée, mais l'indicateur que le
service rend est trompeur, et `generation.js:81` écrit `regles_dures_enfreintes: 0` en dur.

**Correctif proposé** : le service rend `non_placees` et un champ `complete`, et refuse d'annoncer un score sur une solution incomplète ; à terme,
`allowsUnassigned` sur le créneau avec une pénalité dédiée. **Vérification** : c01 du vérificateur à zéro sur toutes les réponses dites faisables.

## 4. Constats majeurs

**M1. Plancher de temps.** `EmploiDuTempsController.java:84-88` : durée de 5 s au moins, arrêt sans progrès après `max(5, min(20, durée / 3))`, sans
limite sur le score. Deux leçons triviales, coût 0 prouvé par C ≥ 0, trouvées en 0,3 à 0,4 s, sont rendues après **5,35 s, 10,27 s et 20,47 s** pour des durées de
5, 30 et 60 s. Côté Planner, la durée automatique vaut 30 s au moins (`rapport.js:10`), donc **10 s de plancher**, plus 2 s de sondage (`solveurClient.js:69`).
*Conséquence : la cible « S1 < 1 s » est hors d'atteinte par construction.* Correctif : arrêt sur score parfait (`withBestScoreLimit`) et arrêt sans progrès
proportionné à la taille. Vérification : E2, `t_total - t_best`.

**M2. Ni borne ni preuve.** Le score rendu est une valeur, jamais un écart à l'optimum. Neuf leçons d'un enseignant pour huit créneaux : 5,92 s, `-3hard`, aucune
mention d'infaisabilité. **H4 sera réfutée pour le service seul** ; Planner a un contrôle avant calcul (MOT-03, contrôle de place) que le protocole mesurera à part.
Correctif : contrôles de comptage avant calcul (par feuille, enseignant, type de salle), et CP-SAT en second moteur pour la preuve (MOT-04).

**M3. Construction en L × T × R.** `Lecon.java:138-149` donne à chaque leçon tous les créneaux de son régime et toutes les salles admissibles ; la construction par défaut
évalue leur produit. 4 800 × 30 × 400 = 57,6 millions de couples ; 149 leçons placées en 30 s sur `vps`. Coût théorique : préparation O(L·(T + R)), construction
O(L·T·R·c), recherche O(c) par coup, avec c ≈ Σ ressources touchées × taille de leur journée. Le profil JFR (60 s, 84 leçons) place **69,5 %** du temps dans le moteur de
règles de Timefold, 13,3 % dans la recherche, 7,9 % dans le domaine et **6,1 % dans les règles du projet** : le gain viendra du nombre d'évaluations, pas du
code des règles. Correctif : phase de construction déclarée, créneau puis salle (O(L·(T + R))) ; domaines filtrés (m2). Vérification : E2, exposant b.

**M4. Réoptimisation.** Une solution renvoyée avec ses créneaux et salles est bien reprise comme point de départ (première valeur lue : celle du premier calcul).
Mais rien ne pénalise le changement : **74 affectations modifiées sur 84** après 30 s. La reprise paie le même plancher de temps (M1).
Planner n'envoie pas de démarrage à chaud (`probleme.js` : `epinglee: false`, sans créneau). Correctif : règle souple « garder le placement publié », et démarrage à chaud
depuis Planner. Vérification : E7.

**M5. Entrées.** Sur 20 cas : salle, créneau en double, salle nulle, créneau finissant avant son début : **500** ; leçon en double, aucun créneau, `voeux` nul : **`ECHEC` après
acceptation** (202) ; champ mal orthographié (`poidDesRegles`) : **accepté en silence**, les poids de l'école sont perdus (`application.properties:17`, et le commentaire
de `probleme.js:276` affirme l'inverse) ; `suivantId` inconnu, effectif négatif, durée négative (ramenée à 5 s) : acceptés. Bien refusés : règle inconnue, poids
hors bornes, type de vœu inconnu, jeton faux (401), troisième calcul (429). Correctif : contrôles dans `ProblemeRecu.verifier` (unicité, références,
intervalles). Vérification : E5, aucun 500.

**M6. Désépinglage silencieux.** `ProblemeRecu.java:127-130`. Une séance déjà publiée sur un créneau absent de la grille devient déplaçable, score `0hard`. Planner
filtre ces cas (`probleme.js:173-179`), donc aucun effet connu aujourd'hui. Correctif : refus 400.

**M7. Reproductibilité.** Graine fixe (0), mais l'arrêt est au temps : trois calculs identiques de 20 s donnent −88, −72 et −72 ; trois ordres de données −309, −112 et −125.
L'écart entre ordres est plus grand que l'écart entre répétitions, mais les mesures sont bruitées (machine partagée) : **E6 le chiffrera**. Multiplier
les poids par 10 a donné −720, soit exactement 10 × −72 : pas de contradiction sur ce cas.

## 5. Paramètres

| Paramètre | Défaut | Validation | Effet | Remarque |
|---|---|---|---|---|
| `dureeSecondes` | 60 (30 à 240 depuis Planner) | borné à 5-600 | limite | une valeur négative devient 5, sans le dire |
| arrêt sans progrès | `max(5, min(20, d/3))` | — | fin anticipée | non réglable, M1 |
| `poidsDesRegles` (9) | 10, 20, 5, 5, 3, 1, 5, 1, 2 | nom connu, 0 à 1 000 | souple | comptés par feuille, par paire ou par tranche de 10 places : échelles différentes (m4) |
| plafonds par jour | 480 min | aucune | **dur** | une valeur nulle ou négative est acceptée |
| `trajetDefautMinutes` | 30 | aucune | **dur** | un trajet plus long qu'un créneau n'est contrôlé qu'entre voisines |
| contraintes déclarées | aucune | champs, 2 000 au plus | dur, intermédiaire ou souple | paquets vides sans effet |
| `calculs-simultanes-max` | 2 | — | 429 au-delà | deux calculs se partagent 1,5 CPU |
| mode Timefold | `PHASE_ASSERT` | — | vérifie le score en fin de phase | c'est lui qui révèle C1 ; le couper masquerait le défaut |

## 6. Dur ou souple : l'ambiguïté à trancher

« Minimiser les conflits d'horaires » (objectif) contre « aucune ressource affectée deux fois » (absolu) : **le code traite les conflits comme durs**, mais par pénalité :
le solveur **peut rendre** une solution en conflit, et l'annonce avec un score dur négatif. C'est Planner qui garantit l'absolu : `validerAffectation` refuse chaque séance en
conflit au déploiement (`deploiement.js:125-134`), qui devient une séance manquante signalée. Le verdict distinguera donc **le service** (H2 sur les solutions
annoncées faisables) et **la chaîne**.

Une leçon sans salle coûte 1 dur, autant qu'un conflit de salle : le solveur choisit indifféremment entre les deux.

## 7. Qualité de décision

- **Équité** (m3) : rien ne répartit la charge, les trous ou les journées longues des **enseignants** ; seuls les trous des étudiants comptent.
- **Échelle** (m4) : un trou d'un CM à quatre feuilles coûte 20, celui d'un TP 5 ; deux séances le même jour (20) valent quatre trous de TP. Ces rapports changent avec
  la hiérarchie des groupes, pas avec une décision de l'école.
- **Égalités** : le premier coup aussi bon gagne ; l'ordre des données oriente donc le résultat (M7).
- **Semaine type** (F-1) : des enseignements sur des semaines disjointes s'excluent ; limite connue (`ecarts-du-solveur.md`).
- **Heures hebdomadaires** d'un enseignant : un avertissement avant calcul seulement (`probleme.js:242-250`), jamais une règle du calcul.

## 8. Ce que l'audit n'a pas pu conclure

- **Coût de chaque règle** : l'ablation (règle coupée, ordre mêlé, trois répétitions) donne des vitesses de 1 770 à 20 705 évaluations par seconde **sur la même configuration
  ou presque** ; retirer une règle semble parfois ralentir. C'est du bruit de machine : **non concluant**, à refaire sur machine libre.
- **Fuite de mémoire** : non observée (149 à 183 Mio sur toutes les sondes) ; les calculs finis restent une heure (`EmploiDuTempsController.java:148-151`) avec leur problème entier.
- **Gain de `NO_ASSERT` et des fils multiples** : demande une image modifiée ; à mesurer après les campagnes, sur une branche à part.

## 9. Recommandations, par rapport gain sur effort

1. **C1** : fusionner `fix/mot-14-score-stable` et mettre l'image à jour (fait, à relire ; petit).
2. **C2** : compter et annoncer les leçons non placées (petit).
3. **M1** : arrêt sur score parfait, arrêt sans progrès selon la taille (petit ; gain de 5 à 20 s par génération).
4. **M5, M6** : contrôles d'entrée (moyen).
5. **M3, m2** : construction en deux temps et domaines filtrés (moyen ; à mesurer par E2).
6. **M4** : stabilité et démarrage à chaud (moyen ; choix de produit, au chef).
7. **M2** : preuve et borne par un second moteur (grand ; MOT-04).
