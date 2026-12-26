# MOT-14 · Évaluation du solveur sur un cas réel, puis E6b — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · MOT-14, programme v2 du solveur |
| Branche | `etude/mot-14-cas-reel` (partie de `etude/mot-14-e6`, `e2a37cba`) |
| Rédigé par | le coordinateur, le 2026-12-18 |
| **Validé** | par Claude20022002 le 2026-12-18 (outil de questions, inscrit à 17 h 12) |

Les données réelles restent sur le poste du chef, dans `travaux-planner\donnees-terrain\`, hors du dépôt. Le dépôt est public : on n'y écrit ni le nom de l'école, ni ses classes, ni ses salles, ni aucun nom de personne. Dans ce plan, l'école s'appelle « l'école pilote ».

## 1. Objet et critère de « terminé »

Mesurer le solveur sur un vrai semestre, avant la note sur 10 sur instances fictives (E6b). Ordre retenu par le chef le 18 déc. : **le cas réel d'abord, en local, puis E6b sur le serveur**.

Le travail est terminé quand :

1. une instance codée du semestre réel existe hors du dépôt, et chaque correction de la conversion est listée ;
2. le noyau et Timefold l'ont résolue avec le même budget et les mêmes graines, et leurs plannings sont comparés à celui de l'école sur les critères du § 4.3 ;
3. le rapport interne est écrit hors du dépôt, et la version courte pour l'école est relue par le chef ;
4. les commandes d'E6b sont données au chef (protocole gelé le 5 déc., `bench/tasks/E6-PROTOCOLE.md`).

## 2. Ce qui existe

- **Données reçues** (hors du dépôt) :
  - le 17 déc. : les emplois du temps de 3 classes, du 28 sept. 2026 au 29 janv. 2027 (571 séances, une trentaine d'enseignants, 17 à 18 semaines, colonnes : nom affiché, professeur, classes, début, fin, heures allouées, conflit, statut). Ces tableurs n'ont **pas de colonne de salle**. L'étude `docs/conception/emploi-du-temps/etude-donnees-terrain-odoo.md` (branche `etude/edt-donnees-terrain-odoo`) en décrit les défauts : heures en UTC, 22 % de débuts hors du quart d'heure, 67 fins absentes ou incohérentes, 21 % de séances communes à deux classes, 65 conflits signalés par Odoo, dont une bonne part sont faux ;
  - le 18 déc. : 104 lignes de salles, dont 43 sont gardées sur 3 campus (doublons « examen », « Salle à définir » et lignes sans site ni capacité retirés), ainsi que les effectifs et les groupes. Deux classes ont deux groupes, la troisième n'a « pas de groupe configuré ».
- **Banc** (`bench/`) : format `instance.v1` (créneaux, salles avec tolérance, vœux, ressources, leçons avec `semaines`, `calendrier` à semaines et jours fermés, `volumes` par enseignement), deux moteurs derrière la même API (E4, #371), adaptateur « noyau par le service » et protocole E6 (E6a, `e2a37cba`).
- **Décisions applicables** (17 déc., questions de l'étude Odoo) : fichiers réels pour un banc local seulement, aucune demande d'accord écrit, faux conflits de groupes disjoints classés à part, heures arrondies au quart d'heure avec chaque correction listée.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quelle évaluation ? | Le cas réel en local, puis E6b sur le serveur | **Retenue** (18 déc.) | — |
| 2 | Disponibilités des enseignants, non demandées à l'école | Déduites du réel : les demi-journées de la semaine où chaque enseignant a enseigné au moins une fois dans le semestre | **Retenue** (18 déc.) | — |
| 3 | Livrable | Rapport interne hors du dépôt, puis une version courte pour l'école après relecture du chef | **Retenue** (18 déc.) | — |
| 4 | Qui fait le travail ? | Le coordinateur code les données sur le poste. Codex ne voit que l'instance codée : il écrit l'adaptateur et lance la mesure. Le coordinateur relit et écrit le rapport. | **Retenue** (18 déc.) | — |
| 5 | Budget de calcul par essai | Celui d'E6 : **60 s par calcul, 3 répétitions par moteur**, 1 fil, conteneur neuf à 2 processeurs et 1 Gio (`bench/tasks/E6-PROTOCOLE.md`). *Correction du coordinateur : la question posée disait « 5 graines », E6 en prévoit 3 répétitions.* | **Retenue** (18 déc.) | — |
| 6 | Grille de créneaux | Les débuts observés après l'arrondi, par classe et par jour, avec les durées réelles (1 h 45, 1 h 30, 2 h). Aucune grille inventée. | **Retenue** (18 déc.) | — |
| 7 | Séances d'examen réparties en plusieurs salles | ~~Leçons d'ombre liées par `EN_MEME_TEMPS`~~ : le calendrier v1.3 refuse les contraintes déclarées. **Avenant 1** : tout examen (15 leçons, ombres comprises) est **épinglé** à sa date et dans ses salles réelles ; le solveur place le reste | **Visé** (avenant 1, 18 déc.) | — |
| 8 | Salles de l'école dans son propre planning | **Avenant 1** : le nom affiché de chaque séance porte la salle réelle. 457 séances sur 560 ont une salle connue, et 103 n'en ont pas dans Odoo (« + », « Salle par défaut », « Non défini »). L'occupation des salles **se compare** donc, sur les séances qui ont une salle | **Visé** (avenant 1, 18 déc.) | — |
| 9 | Samedi réservé aux classes qui l'utilisent | **Avenant 1** : `d_plage` est refusée avec un calendrier. Le samedi est tenu par les disponibilités (Q2) : un enseignant qui n'a jamais enseigné le samedi y est indisponible. Le rapport compte les samedis par classe | **Visé** (avenant 1, 18 déc.) | — |
| 10 | Groupes A et B | **Avenant 1** : le nom de la séance dit le groupe (« Groupe A (…) ») pour 118 séances. On s'en sert à la place d'une règle sur les chevauchements. La classe partagée, qui n'a pas d'effectif dans les fichiers, reçoit aussi deux groupes, puisque les noms en citent | **Visé** (avenant 1, 18 déc.) | — |
| 11 | Effectif de la classe partagée avec la 1re année (122 séances communes), absent du fichier des effectifs | À demander à l'école ; d'ici là, un effectif provisoire, signalé dans le rapport | **16 provisoire** (30 places des salles où l'école réunit les deux classes, moins les 14 élèves de l'autre classe), et demande du vrai chiffre à l'école (18 déc.) | — |
| 12 | Par quel chemin mesurer ? | **Avenant 2** : le service du produit (noyau et Timefold, chemin d'E6) ne transmet pas le calendrier ; seul le noyau du banc le lit, et Timefold jamais. Chaque leçon n'a lieu qu'une semaine : le semestre se **découpe exactement en 18 instances hebdomadaires** sans calendrier (`semaines/instance-wNN.json`). Vérifié : la somme des fautes des 18 références égale celle du semestre. Les deux moteurs se mesurent alors par le service, comme dans E6 : 18 × 2 × 3 = 108 calculs, environ 2 h sur le poste | **Visé** (avenant 2, 18 déc.) | — |

## 4. Solution

### 4.1 Conversion, sur le poste, par le coordinateur (hors du dépôt)

Un script `donnees-terrain\cas-reel-s1\outils\convertir.py` (et ses modules `seances.py`, `groupes.py`, `construire.py`) lit les 3 tableurs, les salles nettoyées et les effectifs, puis écrit trois fichiers :

- `correspondance.json` : les noms et leurs codes (Enseignant 1, Module 3, Classe 2, Campus 1, Salle 14). Ce fichier ne quitte jamais le poste.
- `instance-s1.json` : l'instance au format `instance.v1`, **entièrement codée**.
- `reference-s1.json` : le planning de l'école, au format `solution.v1`, codé de la même façon.

Le script fait les corrections suivantes, et chacune est listée dans `corrections.md` :

- **Heures** : passage de l'UTC au fuseau `Africa/Casablanca`, puis arrondi au quart d'heure. Les tableurs sont déjà au quart d'heure (les débuts décalés de l'étude venaient de l'export API).
- **Une leçon par séance réelle**, active sa seule semaine (le contrat raisonne en semaine type) ; la durée passe par le régime du créneau (`d105`, `d90`, `d120`…), les créneaux sont les couples (jour, début, durée) observés.
- **Fin absente ou incohérente** : recalculée à partir des heures allouées. Si les heures allouées manquent, la ligne est rejetée et listée.
- **Classes** : une séance commune à deux classes devient une leçon à plusieurs groupes. Quand les groupes A et B d'une classe ont cours au même moment, ce n'est pas un conflit.
- **Volumes** : le volume horaire de chaque module est la somme de ses séances.
- **Semaines** : les semaines de chaque leçon sont celles où elle a réellement lieu. Les jours fermés sont les jours fériés marocains de la période.
- **Disponibilités** : un enseignant est disponible les demi-journées de la semaine où il a enseigné au moins une fois (Q2).

### 4.2 Adaptateur et mesure, par Codex (dans le dépôt, sans donnée réelle)

- **Lecture** : `bench/reel/` accepte une instance passée par son chemin, hors du dépôt. Les tests tournent sur un petit jeu synthétique de même forme (`bench/reel/fixtures/`).
- **Comparaison** : `bench/reel/comparer.py` lit une solution et la référence, et sort les critères du § 4.3 en JSON, sans aucun libellé de l'instance.
- **Mesure** : `bench/runner/cas_reel.py` passe chaque instance hebdomadaire au noyau puis à Timefold par le service (adaptateur `planner_noyau` d'E6), au budget d'E6 (Q5, Q12), et agrège les 18 semaines. Codex ne lance ni Docker ni le service : le coordinateur lance la mesure sur le poste quand aucun agent ne tourne.
- **Point de départ, mesuré le 18 déc. par le vérificateur du banc sur le planning de l'école** (effectif provisoire 16, Q11) : 8 conflits de salle, 45 d'enseignant, 70 de groupe, 67 dépassements de capacité, 103 séances sans salle, 2 séances un jour férié.

### 4.3 Critères mesurés, pour le noyau, Timefold et l'école

| Critère | Mesure |
|---|---|
| Faisabilité | « NON FIABLE » si un planning annoncé faisable est invalide au contrôle indépendant (décision du 3 déc.) |
| Vrais conflits | Enseignant, classe, salle. Les conflits de groupes disjoints sont comptés à part. |
| Séances placées | Part des séances placées, au total et par classe |
| Volume horaire | Écart entre le volume dû et le volume placé, par module |
| Trous des étudiants | Minutes creuses par classe et par jour |
| Samedis | Nombre de séances le samedi, par classe |
| Salles | Capacité respectée, taux d'occupation, changements de campus dans une même journée ; pour l'école, sur ses 457 séances qui ont une salle (Q8) |
| Temps | Temps de calcul jusqu'au premier planning complet, puis jusqu'au meilleur |

### 4.4 Rapport, puis E6b

- **Rapport interne** : `donnees-terrain\cas-reel-s1\rapport.md`, écrit par le coordinateur.
- **Version pour l'école** : `rapport-ecole.md`, deux pages, chiffres seulement, relue par le chef avant tout envoi.
- **Dans le dépôt** : seulement des chiffres agrégés, sans nom d'école.
- **E6b** : les commandes du protocole, au chef, qui les lance ou autorise le coordinateur à le faire.

```mermaid
sequenceDiagram
    participant T as Tableurs de l'école (poste)
    participant C as Coordinateur
    participant X as Codex (boîte)
    participant B as Banc (dépôt)
    T->>C: 571 séances, 43 salles, effectifs
    C->>C: convertir.py (codes, corrections)
    C->>X: instance-s1.json codée (chemin local)
    X->>B: bench/reel/ et comparer.py, tests synthétiques
    X->>C: noyau et Timefold, 5 graines, résultats JSON
    C->>C: rapport interne, puis version pour l'école
    C->>C: E6b, commandes au chef
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `bench/reel/charger.py` | créé | lit une instance hors du dépôt et vérifie le schéma | < 150 lignes |
| `bench/reel/comparer.py` | créé | critères du § 4.3, sortie JSON | < 250 lignes |
| `bench/reel/fixtures/*.json` | créés | petit cas synthétique de même forme | — |
| `bench/tests/test_reel_*.py` | créés | un test par critère, et un test qui échoue si une chaîne de l'instance apparaît dans la sortie | < 200 lignes chacun |
| `bench/tasks/TASK-CX-31-cas-reel.md` | créé | tâche de Codex | — |
| `donnees-terrain\cas-reel-s1\*` | hors dépôt | conversion, instance, référence, rapports | — |

## 6. Données et migration

Aucune table, aucune migration. Le noyau ne change pas (règle « noyau seul », 3 déc.).

## 7. Sécurité, isolation et exigences produit

- Le crochet `scripts/verifier-sensible.mjs` (sur `main`, absent de cette branche : la branche est mise à jour depuis `main` avant le premier commit de code) arrête tableurs et exports. Le test de la sortie (§ 5) garantit qu'aucun libellé de l'instance n'est écrit par `comparer.py`.
- Codex ne lit que l'instance codée. La correspondance des codes, les tableurs et les rapports ne sont jamais cités dans un message d'agent, un ticket ou une capture.
- L'archive du 17 déc. dans `Téléchargements` contient encore `data.json` (un enregistrement complet d'Odoo avec un jeton de portail, déjà traité comme un incident). La conversion ne lit pas ce fichier, et le chef décide de supprimer l'archive ou de la ranger sans lui.

## 7 bis. Ce que disent les études

- **Étude Odoo du 17 déc.** : appliquée, pour la conversion (fuseau, quart d'heure, faux conflits, volumes) et pour la mesure (§ 4, point 4 de l'étude : conflits restants, trous, écart au volume dû).
- **Décisions du 3 déc. sur la note** : « NON FIABLE » et part des séances placées, reprises au § 4.3.
- **Public** : le supérieur privé, l'étape 3. Ce cas en est le premier exemple réel.
