# Plan court : absences avec heures et type de séance, « Semestre en cours », Mes documents hors du Compte

| | |
|---|---|
| Fonction | Version C de l'application (MOB-ab-c), avec un ajout au serveur de VSC-03a |
| Demande | Chef, 16 déc. 2026, vers 20 h 10 (outil de questions), d'après des captures d'un portail d'école |
| Taille | S (serveur) + S (application) ; ni migration, ni droit nouveau, ni dépendance |
| Visa | Coordinateur, 16 déc. 2026 (fonction S, sans migration ni enjeu de sécurité) |
| Agent | agent de Cursor |

## 1. Ce que le chef a décidé

1. Chaque absence montre l'**heure de début et l'heure de fin** de la séance, et le **type de séance** (CM, TD, TP, Projet).
2. L'écran Absences a un bouton **« Semestre en cours »** qui remet le filtre sur l'année et le semestre du jour.
3. **« Mes documents » quitte le Compte.** La tuile Documents de la feuille Applications reste le seul chemin (décision du 13 déc. révisée).
4. Pas d'enseignant ni de salle sur la ligne d'absence (non retenus).

## 2. Serveur (branche `feat/vsc-03a-absences-type-seance`, depuis `main`)

- `backend/services/absences/etatAbsence.js`, `absencesDe` : chaque ligne gagne `type_seance`.
  - Source : la composante de l'enseignement de la séance (`Affectation.id_enseignement` → `Enseignement` → `CoursComposante.type`, valeurs de `TYPES_COMPOSANTE` : `CM`, `TD`, `TP`, `Projet`).
  - À défaut, `Cours.type_cours` s'il vaut l'une de ces valeurs ; sinon `null`. Jamais de texte libre.
  - Une seule requête de plus au plus (inclusion dans `seancesAttendues`), pas une par séance.
- La route du guichet (`/api/justificatifs/guichet/absences`) lit la même fonction : elle reçoit le champ aussi, sans autre changement.
- `docs/api/` : ajouter `type_seance` à la réponse si le contrat y est décrit.
- Tests : un test qui prouve le champ pour une séance de TD, un pour le repli sur `type_cours`, un pour `null` ; la suite `justificatifs*` existante reste verte.

## 3. Application (branche `feat/mob-ab-c-absences-documents`, depuis `feat/mob-ab-c` **après la fusion de #536**)

- `src/etudes/absences.js` : `ligneAffichee` garde `type_seance` (liste blanche : `CM`, `TD`, `TP`, `Projet`, sinon vide).
- `src/etudes/LigneAbsence.jsx` : la ligne dit `date, 08:00 – 09:45, cours` ; le type suit le cours en petit (`TD`) ; une heure absente laisse l'autre seule, sans tiret orphelin. Le libellé lu par le lecteur d'écran dit « de 8 h à 9 h 45 ».
- Bouton « Semestre en cours » (`src/etudes/FiltreAnneeSemestre.jsx`, par une option que seul l'écran Absences active ; Mes notes inchangé) :
  - il choisit l'année et le semestre que `periodesFiltre` prend par défaut le jour même ;
  - il est masqué quand ce choix est déjà le choix affiché, et quand l'école n'a pas de semestre pour aujourd'hui ;
  - cible de doigt de 48 points au moins, texte du vocabulaire commun (`docs/conception/application/vocabulaire-ecoles.md`).
- Compte : retirer `GroupeScolarite` de `src/app/(onglets)/compte.jsx`. Supprimer `src/documents/GroupeScolarite.jsx` s'il n'a plus d'usage ; garder les textes de `demandes.js` encore lus par l'écran `/documents` et la tuile.
- Textes en français et en anglais ; en arabe seulement si la clé existe déjà.

## 4. Tests de l'application

- `absences` : la ligne avec début et fin, avec une seule heure, avec et sans type ; un type inconnu n'est pas affiché.
- Filtre : le bouton apparaît hors du semestre du jour, remet le choix, disparaît ensuite ; absent sur Mes notes.
- Compte : plus de ligne « Mes documents » ; la tuile Documents ouvre toujours `/documents`.
- Suite mobile complète verte (une seule suite lourde à la fois).

## 5. Hors périmètre

Enseignant et salle sur la ligne ; refonte du dépôt de justificatif ; notes et épreuves (avenant de VSC-08, mission à part).
