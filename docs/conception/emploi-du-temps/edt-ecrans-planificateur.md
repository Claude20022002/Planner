# Les écrans du planificateur · étude d'écart

| | |
|---|---|
| Demande du chef | 7 décembre 2026 : six écrans « que l'on doit retrouver dans le planificateur », liste non exhaustive |
| Branche | `etude/edt-ecrans-planificateur` |
| Rédigé par | Claude Code, le 7 décembre 2026 |
| Méthode | lecture du plan et du code d'`origin/main` (`86900605`), des branches EDT et de la coordination du 7 décembre. **L'application n'a pas été lancée** |
| Nature | étude, sans code. Elle n'attribue aucun numéro et ne modifie ni `suivi.md` ni les fichiers des modules |

## 1. Réponses du chef (7 décembre, outil de questions)

1. De cette liste, faire une **étude d'écart**.
2. Le choix des cours par les élèves se limite aux **options** : la classe garde son tronc commun.
3. Manques qui comptent, tous les quatre : déplacer une séance à la souris, expliquer les conflits, le choix des cours, les ajustements.

## 2. En bref

Quatre écrans sur six existent, au moins en partie, et leurs manques ont déjà une fonction au plan, presque toutes dans le **bloc C** du pilote. Les deux autres (demandes de cours, affectation des élèves) n'existent pas et sont prévus **après le pilote**.

| Écran | Aujourd'hui | Ce qui manque | Fonction et état |
|---|---|---|---|
| Schedule Builder (construire et voir) | vues par groupe, enseignant et campus ; génération ; PDF | déplacer une séance dans la grille | EDT-09 : conception en brouillon (#381), à reprendre |
| Constraints (contraintes) | onglet « Règles de génération » : règles du profil, six modèles, vérification, contrôle de place | à préciser (§ 3.2) | ADM-02c fusionnée (#303) |
| Conflict Analysis (conflits) | page Conflits : salle, enseignant, groupe ; marquer « résolu » | la règle, la cible et la solution | EDT-03 : plan visé le 5 décembre, code à faire |
| Schedule Management (ajuster) | préparation, publication, reports, imprévus, remplaçants, suivi | horaires saisonniers ; prévenir l'enseignant remplacé | EDT-02a en PR (#391, CI rouge) ; EDT-02b à faire |
| Course Requests (demandes) | rien | tout | VSC-12, étape 5 |
| Student Scheduling (affectation) | l'étudiant voit l'emploi du temps de ses groupes | l'affectation aux options sans conflit | VSC-07 et MOT-06, étape 5 |

Les noms anglais viennent de la demande. Les écrans de Planner gardent leurs noms français et anglais traduits.

## 3. Écran par écran

### 3.1 Construire et voir

La grille de la semaine est en lecture seule. « Déplacer » existe par une boîte de dialogue depuis la liste des séances. Le serveur sait déjà vérifier un placement sans l'écrire (`validerAffectation`).

EDT-09 répond à la demande : glisser, verdict avant écriture, lot de changements, réarrangement local. Le coordinateur l'a renvoyé à reprendre (règles d'interface RI-50 à RI-59, droits d'ADM-01, EDT-10, motifs d'EDT-03). Deux points de ces règles ne sont pas dans le brouillon lu (`6b132cfc`) :

- la liste « À placer », visible tant qu'il reste une séance à placer (RI-57) ;
- la séance verrouillée, avec son cadenas et le refus expliqué (RI-58).

Ses quinze questions au chef n'ont pas de réponse.

### 3.2 Contraintes

L'écran existe. Une limite connue : une contrainte datée du futur n'apparaît que dans l'historique. Le suivi du 7 décembre place pourtant **MOT-13c (« écran des contraintes »)** dans le bloc C, alors qu'ADM-02c est fusionnée. Soit il reste quelque chose à faire, qui n'est écrit nulle part dans ce que j'ai lu, soit la ligne est à corriger (question 1).

Les règles nouvelles (examens dans le calcul, matériel) sont MOT-11, étape 7.

### 3.3 Conflits

EDT-03 est conçue : une explication par refus ou conflit, avec la règle, la cible et la solution, tirée d'un catalogue fermé de motifs. Aucune migration.

**Ordre à tenir : EDT-03 avant EDT-09.** Le brouillon d'EDT-09 prévoit sa propre table de raisons (`raisons.js`) si EDT-03 n'est pas là. Deux tables divergeraient ; le studio doit lire le catalogue d'EDT-03.

### 3.4 Ajuster et gérer

- **Remplaçant** : MOT-09 est notée « à faire », étape 6, mais une première version est dans le code (`services/planning/imprevus.js`, page Imprévus). Elle propose cinq enseignants libres, les compétents puis les moins chargés d'abord, et l'administration valide. Écart avec le critère de MOT-09 : la notification part au remplaçant et aux étudiants, **pas à l'enseignant remplacé** (`remplacerEnseignant`, `notifierChangementSeance`).
- **Horaires saisonniers** : EDT-02a (une période) est en PR ; EDT-02b (hiver, été) attend, migration 0110.
- **Changement de structure après génération** : fait (EDT-01, #425).
- **Validation par la direction avant publication** : EDT-10, à faire. Aujourd'hui un déplacement manuel publie aussitôt (décision du 21 octobre) ; EDT-09 et EDT-10 doivent dire la même chose.

### 3.5 Demandes de cours et affectation des élèves

Aucune table ni aucun écran ne recueille un choix de cours. Les conflits se calculent par hiérarchie de groupes, **pas par étudiant** (limite F-5 du solveur) : si deux options placées à la même heure ont un étudiant commun, rien ne le garantit dans le calcul.

Avec la réponse « options seulement », le chemin déjà au plan suffit :

| Ordre | Fonction | Ce qu'elle apporte | Dépend de |
|---|---|---|---|
| 1 | VSC-07 | affecter les élèves aux groupes d'option, avec un effectif plafonné | VSC-01, MOT-05 |
| 2 | MOT-06 | le calcul évite les conflits par élève | MOT-03, MOT-05 |
| 3 | VSC-12 | l'élève ou sa famille choisit, avec quotas et date limite | VSC-02, MOT-06 |

VSC-12 est l'écran « Course Requests » ; VSC-07 et MOT-06 forment « Student Scheduling ».

**Obstacle** : ces fonctions sont conçues pour le scolaire, le chantier VSC est fermé depuis le 7 décembre et le pilote est une école du supérieur. Si le pilote a des modules au choix, il faut le savoir avant son ouverture (question 2).

## 4. Ordre proposé

Rien ici n'ouvre un chantier. Dans le bloc C :

1. finir **EDT-02a** (CI rouge) ;
2. coder **EDT-03** ;
3. reprendre le plan d'**EDT-09**, avec RI-57, RI-58 et le catalogue d'EDT-03, puis le faire viser ;
4. coder EDT-09 après le lot c2 d'ADM-01, comme le demande la coordination.

Hors bloc : prévenir l'enseignant remplacé (correctif court) ; le choix des options après le pilote.

## 5. Questions au chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Que reste-t-il à faire sous MOT-13c, et l'écran des contraintes actuel répond-il à « Constraints » ? | faire essayer l'onglet « Règles de génération » par le chef ; s'il suffit, fermer MOT-13c |
| 2 | L'école pilote a-t-elle des modules au choix ? | le demander à l'école ; sans réponse positive, options après le pilote |
| 3 | Prévenir l'enseignant remplacé maintenant, alors qu'aucune fonction neuve n'est permise hors des blocs ? | oui, en correctif avec son test de régression |
| 4 | La liste du chef est « non exhaustive » : quels autres écrans attend-il ? | les ajouter à cette étude avant de toucher au plan |
