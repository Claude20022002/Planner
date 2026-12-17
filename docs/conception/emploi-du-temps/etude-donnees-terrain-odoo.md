# ÉTUDE · Emplois du temps réels d'une école sous Odoo : ce qu'ils apprennent à la planification et au modèle commun

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md), avec [MOT](../../plan/modules/MOT-moteur.md), [IAG](../../plan/modules/IAG-ia.md) et ADM-03 (import) · étude hors chantier, demande du chef du 17 déc. 2026 |
| Branche | `etude/edt-donnees-terrain-odoo` |
| Rédigé par | Claude (session du coordinateur), le 2026-12-17 |
| **Validé** | en attente (choix de produit, usage de données réelles : au chef) |

## 1. Objet

L'école pilote a transmis le 17 décembre six fichiers tirés de son Odoo : trois emplois du temps de classe (1re, 2e et 5e année, du 28 septembre au 29 janvier), une séance complète au format de l'API, et la description des champs de deux modèles. Le chef demande qu'ils servent à deux choses :

1. **optimiser la planification assistée par l'IA** (IAG-02, moteur MOT-14) ;
2. **concevoir un modèle général**, utilisable par d'autres établissements.

**Les fichiers ne sont pas dans le dépôt**, qui est public : ils contiennent des noms d'enseignants, un numéro de téléphone, un jeton de portail et des identifiants d'étudiants. Ils sont rangés hors du dépôt sur le poste du chef, et `scripts/verifier-sensible.mjs` les refuse s'ils réapparaissent (essai fait avec les vrais fichiers). Ce document ne donne que des **structures et des chiffres agrégés**, sans aucun nom.

## 2. Ce qui a été reçu (structure seule)

| Fichier | Forme | Contenu utile |
|---|---|---|
| Trois emplois du temps de classe | tableur, 8 colonnes : nom affiché, professeur, classes, début, fin, heures allouées, conflit, statut | 571 séances en tout |
| Une séance au format de l'API | JSON, environ 260 champs | un enregistrement `project.task` complet |
| Champs de `project.task` | tableur : nom, libellé, type, indexé, stocké, lecture seule, modèle lié | 266 champs |
| Champs de `specific.holidays` | idem | 10 champs (nom, début, fin, société), aucune ligne |

## 3. Ce que les fichiers apprennent

**Correction de l'hypothèse du 7 décembre** (`docs/conception/application/mob-odoo-hestim.md` et `docs/odoo-mapping.md`, branche `etude/mob-odoo-hestim`, non fusionnée) : l'école n'utilise ni OpenEduCat ni le calendrier seul. C'est le **cas C, un module sur mesure**. La séance est une **tâche de projet** (`project.task` avec `is_edt_task`), une classe est un projet (`project_id`). Les autres objets viennent de modèles propres à l'école : `school.school.class`, `school.school.subject`, `school.school.module`, `school.school.period`, `school.room`, `school.teacher`, `school.student`, `school.tp.group`, `school.exam`, `school.absence`, `dh.project.task`, `dh.group`.

| Constat (571 séances) | Chiffre | Conséquence pour Planner |
|---|---|---|
| Heures stockées en UTC (la séance témoin : début 08:00 en base, « 09:00 » affiché) | toutes | convertir au fuseau de l'école à l'import, jamais l'inverse ; un décalage oublié déplace toutes les séances d'une heure |
| Séances en moitiés « (1/2) » et « (2/2) » d'un même bloc | 394 (69 %) | le bloc de 3 h 30 en deux parties de 1 h 45 est la forme normale : champs `is_first_session`, `is_last_session`, `grouped_task_ids`, `can_group_sessions`, `can_split_session` |
| Durées | 1 h 45 : 407 ; 1 h 30 : 124 ; 2 h : 25 ; autres : 15 | une grille de créneaux par type de séance, pas une durée unique |
| Débuts hors du pas de 15 minutes (9 h 59, 10 h 44, 15 h 14, 11 h 29) | 126 (22 %) | arrondi à la minute près dans Odoo : normaliser à la grille à l'import, en le signalant |
| Fin absente, ou fin à minuit avant le début | 10 et 57 | données incohérentes : à l'import, refuser la ligne ou recalculer la fin à partir des heures allouées, jamais en silence |
| Séances communes à deux classes | 122 (21 %) | une séance peut viser plusieurs classes : le modèle commun doit l'accepter |
| Conflits signalés par Odoo | 65 (classe 49, enseignant 45, salle 8) | une bonne part sont faux : deux matières à la même heure pour les mêmes deux classes (groupes de langue ou de TP), et un examen réparti en 11 salles compté comme 11 séances. Planner doit modéliser **les groupes** et **l'examen multi-salles** pour ne pas les reproduire |
| Statuts | finalisée 364, planifiée 186, confirmée 11, reportée 10 | correspondance proposée : planifiée → `planifie`, confirmée → `confirme`, finalisée → `realise`, reportée → `reporte` |
| Report | `seance_reported`, `date_initial`, `date_end_initial`, `x_studio_motif_de_report` | Odoo garde la date et la **fin initiales** d'une séance reportée, ainsi que son motif : c'est la même idée que la fin publiée conservée de l'avenant 0123 du retour sur une séance |
| Volume horaire du module (`vh`) | 24,5 h pour la séance témoin, égal à la somme de ses séances | suivi de l'avancement d'un module et contrôle « heures planifiées = heures dues » |
| Jours | lundi à vendredi, et 8 séances le samedi ; une séance planifiée le 1er janvier | samedi possible selon la filière ; la table des jours fériés (`specific.holidays`) doit être lue |
| Salle | « Salle par défaut » dans le nom, salle réelle dans `room_id`, liste des salles possibles dans `room_ids` | la salle choisie et les salles admissibles sont deux informations distinctes |

## 4. Pour la planification assistée par l'IA (IAG-02, MOT-14)

1. **Un banc réaliste.** Le moteur MOT-14 se mesure aujourd'hui sur des instances fictives (`solver/src/test/resources/n1/`). Proposition : un **générateur d'instances synthétiques au profil de ces données** (mêmes durées, même part de moitiés, de séances communes et de samedis, même densité par jour), versionné, sans aucune valeur réelle. Les fichiers réels servent seulement à vérifier le profil, en local, hors du dépôt (comme `donnees-terrain`).
2. **Contraintes à couvrir** avant de dire le moteur prêt pour une école de ce type : blocs en deux moitiés consécutives, séances communes à plusieurs classes, groupes parallèles sans faux conflit, examen dans plusieurs salles, samedi par filière, jours fériés, volume horaire par module.
3. **Assistant de réajustement (IAG-02)** : le report y est déjà un geste central. Les motifs de report d'Odoo (texte libre) peuvent nourrir les catégories proposées, une fois anonymisés et agrégés. Le report proposé doit garder la date et la fin initiales, comme Odoo.
4. **Mesure** : sur un semestre de ce profil, compter les conflits restants, les trous dans la journée de chaque classe, l'écart au volume horaire dû, et le nombre de séances déplacées par un réajustement.

## 5. Un modèle commun à toutes les écoles

Le constat principal : **chaque école décrit les mêmes objets avec ses propres noms**. Planner a besoin d'un **contrat d'entrée canonique**, et d'un **profil de source** par système d'école qui le remplit.

```mermaid
flowchart LR
  O[Odoo, module sur mesure] --> P1[Profil « Odoo école »]
  C[CSV ou tableur] --> P2[Profil « tableur »]
  X[Autre logiciel] --> P3[Profil à écrire]
  P1 --> K[Contrat canonique]
  P2 --> K
  P3 --> K
  K --> V[Validation : fuseau, grille, fin après début, jours fériés, doublons]
  V --> R[Rapport d'import : lignes refusées et corrigées]
  V --> B[(Base de l'école)]
```

| Objet canonique | Ce qu'il porte | Champ de l'école pilote |
|---|---|---|
| Période | année, semestre, parité | `seance_academic_year_id`, `period_id`, `semestre_parity` |
| Classe et groupe | classe, groupes de TP ou de langue, effectif | `class_ids`, `group_tp_ids`, `student_ids` |
| Enseignement | matière, module, type (CM, TD, TP), volume dû | `subject_ids`, `module_ids`, `seance_type_ids`, `vh` |
| Séance | début et fin en UTC, durée, bloc et rang dans le bloc, classes, enseignant, salle, salles admissibles, statut | `planned_date_begin`, `date_end`, `allocated_hours`, `is_first_session`, `grouped_task_ids`, `teacher_id`, `room_id`, `room_ids`, `stage_id` |
| Report | date et fin initiales, motif | `date_initial`, `date_end_initial`, `x_studio_motif_de_report` |
| Examen | épreuve, salles multiples | `is_exam`, `exam_id`, `exam_line_id` |
| Calendrier d'exceptions | jours fériés et fermetures | `specific.holidays` |

Ce contrat prolonge celui de l'étude du 7 décembre (`docs/data-contract.md`, branche `etude/mob-odoo-hestim`), qui décrivait ce que reçoit l'application ; celui-ci décrit **ce que la planification reçoit**. Il ne demande pas de livrable propre à une école (décision du 17 nov., schéma adaptable par structure) : seul le profil de source change.

## 6. Données réelles : règles proposées

- Fichiers de l'école hors du dépôt, sur le poste du chef ; jamais dans un message d'agent, une capture ou un ticket.
- Le dépôt reçoit seulement des structures, des chiffres agrégés et des données synthétiques au même profil.
- `scripts/verifier-sensible.mjs` (CI et crochet avant chaque commit) arrête tableurs, archives, exports d'Odoo et numéros de téléphone.
- Durée de conservation des fichiers sur le poste et finalité à confirmer avec l'école (question 4).

## 7. Questions au chef

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Où ranger la suite ? | Une fonction **ADM-03b « import d'un emploi du temps depuis Odoo »** (profil « Odoo école » + contrat canonique + rapport d'import), et une étape de MOT-14 pour le **générateur d'instances au profil réel** ; ouvertes quand un chantier se libère | **Retenue** (chef, 17 déc., vers 23 h 08). ADM-03b existe déjà (synchronisation avec Odoo, lot 6 de MOB-13, bloc D, plan à écrire) : le profil « Odoo école », le contrat canonique et le rapport d'import entrent dans son plan |
| 2 | Les fichiers réels peuvent-ils servir à un banc local du solveur, hors du dépôt ? | Oui, en local seulement, comme `donnees-terrain` ; le dépôt ne reçoit que le jeu synthétique | **Oui, en local seulement** (chef, 17 déc.) |
| 3 | Demander à l'école les tables qui manquent (salles et capacités, groupes de TP, jours fériés remplis, volumes par module, disponibilités des enseignants) ? | Oui, par un courriel préparé par le coordinateur, que le chef envoie || **Seulement l'essentiel, rien de ce qu'on peut fabriquer** (chef, 17 déc., vers 22 h). À demander, parce qu'on ne peut pas l'inventer : (a) **les salles** : nom, capacité, type (amphithéâtre, salle de TP, laboratoire) ; (b) **les effectifs** par classe, et le **découpage en groupes** de TP ou de langue (nombres seulement, aucun nom d'étudiant) : il explique les faux conflits. Non demandé, fabriqué ou déjà là : les disponibilités des enseignants (profils synthétiques, et donnée personnelle), les jours fériés (calendrier public), les volumes par module (champ `vh` déjà reçu), les noms |
| 4 | Accord de l'école sur l'usage de ces données | Demander une confirmation écrite : finalité (tests de planification), conservation de six mois sur le poste du chef, effacement ensuite | **Pas nécessaire** (chef, 17 déc.) : pas de demande d'accord écrit. Les fichiers restent hors du dépôt, sur le poste du chef |
| 5 | Faux conflits de groupes : Planner doit-il les signaler, les taire ou les classer à part ? | Les classer à part (« conflit apparent : groupes disjoints »), visibles, non bloquants | **Retenue** (chef, 17 déc.) |
| 6 | Arrondi des heures (10 h 44, 15 h 14) : normaliser à l'import ? | Oui, au quart d'heure le plus proche, chaque correction listée dans le rapport d'import | **Retenue** (chef, 17 déc.) |
