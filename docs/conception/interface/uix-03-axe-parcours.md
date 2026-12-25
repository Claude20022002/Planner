# UIX-03 · Parcours axe-core des pages non couvertes — conception

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) · fonction en partie |
| Branche | `test/uix-03-axe-parcours` |
| Rédigé par | agent de Cursor, le 2026-12-14 |
| **Validé** | par le coordinateur de nuit le 24 déc. 2026 à 1 h 29 (taille S/M, sans migration ni sécurité ni choix de produit) ; questions 1 à 3 selon les propositions ; en plus du § 12 : une violation dont le correctif tombe dans un fichier d'une autre équipe passe en `test.fixme` avec un constat au coordinateur |

Relevé sur `origin/main` (`d3d6f65f`). Aucun code tant que la ligne « Validé » est vide. La recette de la version C reste après le lot 13e.

## 1. Objet et critère de « terminé »

UIX-03 : axe-core sans violation dans les parcours (WCAG A et AA). Aujourd'hui, seuls certains écrans sont ouverts avec axe-core.

À la fin de la vague 1 : chaque page de la section 4 a un parcours qui ouvre `main`, lance les mêmes étiquettes que le référentiel (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`), et ce parcours est vert. Une violation se corrige dans le même commit, dans `frontend/src/`, avec la charte déjà en place. Une page, un commit.

## 2. Ce qui existe

axe-core `4.10.3` est déjà dans `frontend/package.json`. Chaque parcours recopie une fonction `verifierAccessibilite` (modèle : `frontend/tests/parcours/referentiel-filieres.spec.cjs`). Rien de neuf à installer.

### Pages dont `main` (ou le document) est déjà audité

| Page | Route | Parcours |
|---|---|---|
| `Applications.jsx` | `/applications` | `applications.spec.cjs` (document entier) |
| `ParametresPlanning.jsx` | `/gestion/configuration` | `configuration.spec.cjs`, `configurationRegles.spec.cjs` (`main` et dialogue) |
| `Calendrier.jsx` | `/gestion/calendrier` | `ressources-calendrier.spec.cjs` ; des dialogues en plus dans `horaires-saisonniers.spec.cjs` et `evenements-fichiers.spec.cjs` |
| `Filieres.jsx` | `/gestion/filieres` | `referentiel-filieres.spec.cjs` (`main` et dialogue) |
| `Groupes.jsx` | `/gestion/groupes` | `referentiel-groupes.spec.cjs` (`main` seul) |
| `Cours.jsx` | `/gestion/cours` | `referentiel-modules.spec.cjs` (`main` seul) |
| `Enseignements.jsx` | `/gestion/enseignements` | `referentiel-enseignements.spec.cjs` (`main` et dialogue) |
| `Salles.jsx`, `Campus.jsx`, `Creneaux.jsx` | `/gestion/salles`, `/gestion/campus`, `/gestion/creneaux` | parcours `ressources-*` (`main` et dialogue) |
| `AdminDashboard.jsx` | `/dashboard/admin` | `tableauDeBord.spec.cjs` (clair et sombre) |
| `MesExamens.jsx` | `/mes-examens` | `convocations.spec.cjs` |
| `DevoirsFichier.jsx`, `DevoirFichier.jsx` | liste sur `/jeux` et `/quiz` | `devoirs-fichier.spec.cjs`, sauté sans `PARCOURS_DEVOIRS_FICHIER` |
| Espace de classe (questions) | `/mes-cours/…` et `/mes-classes/…` | `questionsClasse/parcours-web.spec.cjs`, région `[lang][dir]`, API simulée |

### Audit partiel (le dialogue ou le menu, pas la page)

| Page | Route | Ce qui est audité |
|---|---|---|
| `Examens.jsx` | `/gestion/examens` | menu d'impression et dialogue (`convocations.spec.cjs`) |
| `ProjetsFiliere.jsx` | `/projets-filiere` | dialogue (`projetsFiliere.spec.cjs`) |

### Hors de ce lot

Connexion, mot de passe oublié, réinitialisation, changement de mot de passe, et `frontend/src/components/auth/` : réservés à Whissy. Les cartes, formulaires et fichiers de test sous `pages/` ne sont pas des routes : ils suivent la page qui les affiche.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | L'ordre « plus utilisées » | Le quotidien des trois rôles, d'après le cœur du pilote (7 déc.) : emplois du temps, appel, listes de personnes, affectations, notifications, tableaux enseignant et étudiant. Le studio, les jeux et le reste après. | | oui |
| 2 | Les trois listes Personnes sont un seul test | Un seul commit pour utilisateurs, enseignants et étudiants : le test les ouvre déjà ensemble, en clair, en sombre, à 390 et 1 280 px. | | oui |
| 3 | Emploi du temps admin, tableaux enseignant et étudiant : aucun parcours ne reste sur la page | Un parcours court par page : ouvrir le jeu d'essai, auditer `main`, rien d'autre. | | oui |
| 4 | Devoirs fichier | Le contrôle est écrit mais absent de la CI par défaut. On ne rallume pas le drapeau. | | non |
| 5 | Largeur et thème | On garde ceux du parcours qui ouvre déjà la page. On n'ajoute ni 390, ni 1 440, ni le sombre, si ce parcours ne le fait pas. | | non |
| 6 | Étiquettes axe | Les quatre du référentiel. Pas WCAG 2.2. | | non |

## 4. Solution

On n'écrit pas un nouveau moteur d'audit. On appelle la même fonction que le référentiel, sur `main`, dans le parcours qui ouvre déjà la page. Les trois pages sans parcours (question 3) reçoivent un fichier de parcours qui ne fait que ça.

Une violation se corrige dans le même commit : nom accessible (RI-05), contraste (RI-15), focus visible (RI-16). Le clavier (RI-17) et les cibles (RI-18) se corrigent seulement si axe-core les relève (`target-size`, ordre, nom). Pas de couleur hors charte, pas de dépendance, pas de fichier de `mobile/`.

```mermaid
sequenceDiagram
    participant Parcours
    participant Page
    participant Axe
    Parcours->>Page: ouvre la route du jeu d'essai
    Parcours->>Axe: main, WCAG A et AA
    Axe-->>Parcours: aucune violation, ou les cibles à corriger
```

### Vague 1, dans l'ordre

| # | Page | Route | Où ajouter l'audit |
|---|---|---|---|
| 1 | `EmploiDuTempsEtudiant.jsx` | `/emploi-du-temps/etudiant` | `edtPdf.spec.cjs` |
| 2 | `EmploiDuTempsEnseignant.jsx` | `/emploi-du-temps/enseignant` | `entreRoles.spec.cjs` |
| 3 | `EmploiDuTempsAdmin.jsx` | `/gestion/emplois-du-temps` | parcours nouveau |
| 4 | `Appel.jsx` | `/appel/:id` | `appelHorsLigne.spec.cjs` |
| 5 | `MesClasses.jsx` | `/mes-classes` | `appel.spec.cjs` |
| 6 | `Utilisateurs.jsx`, `Enseignants.jsx`, `Etudiants.jsx` | `/gestion/utilisateurs`, `/gestion/enseignants`, `/gestion/etudiants` | `personnes.spec.cjs` (un commit, question 2) |
| 7 | `Affectations.jsx` | `/gestion/affectations` | `affectations.spec.cjs` |
| 8 | `Notifications.jsx` | `/notifications` | `entreRoles.spec.cjs` |
| 9 | `EnseignantDashboard.jsx` | `/dashboard/enseignant` | parcours nouveau |
| 10 | `EtudiantDashboard.jsx` | `/dashboard/etudiant` | parcours nouveau |

### Vague 2, après la vague 1

D'abord les pages qu'un parcours ouvre déjà sans axe sur `main` : identité de l'école, emploi du temps mensuel, annuaire et fiche ancien, avis de stage, accueil des jeux, studio et quiz, conventions, disponibilités, paramètres, liste « Mes cours », génération, idées de projet, offres de stage et fiche publique, demandes de report, réservations, suivi de stage public, session de jeu, page Examens, page Projets de filière. Les dialogues de Groupes et de Modules, non audités, viennent avec.

Ensuite les routes sans parcours : accueil public, documents et vérification, projection de l'appel, présence, annonces, sécurité, statistiques, affectations et services de l'enseignant, conflits, imprévus, suivi, préparation, signalements, justificatifs (si le drapeau est allumé), journal de sécurité, éditeur et direct du studio, autres jeux, liens de l'école, page introuvable.

## 5. Fichiers créés ou modifiés

Aucun dans ce document. Après le visa, chaque commit de la vague 1 ne touche que le parcours nommé ci-dessus et, s'il y a une violation, les fichiers de `frontend/src/` que cette violation impose.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| parcours nommé dans la vague 1 | modifié, ou créé pour les trois pages sans parcours | appel d'axe sur `main` | le parcours reste sous 300 lignes |
| fichiers de `frontend/src/` désignés par une violation | modifiés | nom, contraste, focus | le correctif seul |

## 6. Données et migration

Aucune. Lecture du jeu d'essai déjà utilisé par les parcours.

## 7. Sécurité, isolation et exigences produit

Aucun droit nouveau, aucun canal d'isolation touché. EP-2 et EP-11 : l'écran déjà livré devient mesurable par axe-core. Une couleur nouvelle passe par la charte (RI-15). `docs/plan/code-moderne.md` : avant de corriger un composant, le guide du web moderne, après les règles d'interface et la charte. Pas de dépendance nouvelle.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (étape 3), sur les écrans que l'administration, l'enseignant et l'étudiant ouvrent pour la planification, l'appel et les personnes. Le contrôle reste neutre : il ne nomme ni une école, ni un pays.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M14 | [14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | axe-core sans violation sur les pages de la vague 1 ; le contraste reste celui de la charte |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Rien de nouveau à l'écran. L'enseignant et le papier restent le relais. Le contrôle rend les pages projetées et saisies plus lisibles. | le parcours de la page |
| **B. Connexion lente ou coupée** | axe-core ne part pas dans le navigateur de l'école. Aucun octet de plus sur la page. | pas de dépendance ajoutée au bundle |
| **C. Ordinateur et projecteur, ou rien dans la salle** | Le focus et le contraste servent la page projetée. Rien ne s'imprime de plus. | axe sur `main` |

Aucun pays, aucune devise, aucun fuseau écrit par ce lot.

## 8. Tests

Le parcours modifié ou créé, lancé seul, doit finir vert. Les autres suites ne se lancent pas en local en même temps. La CI relance l'ensemble. Un correctif de violation a le parcours qui l'a révélée comme régression.

## 9. Étapes de livraison

1. Ce document, sans code. Visa du coordinateur.
2. Vague 1, une page par commit (les trois listes Personnes ensemble si la question 2 est acceptée).
3. Rapport en boîte après chaque groupe de trois commits, ou plus tôt si une violation demande un choix.
4. Vague 2 seulement après la vague 1, avec le même visa si l'ordre du reste change.

## 10. Risques et retour arrière

Un parcours vert aujourd'hui peut devenir rouge dès qu'axe-core regarde la page. On corrige dans le commit, ou on s'arrête et on demande si la correction sort du périmètre (auth, charte, dépendance). Retirer le commit retire l'audit et le correctif ensemble. Rien n'est migré.

## 11. Hors périmètre

Recette de la version C (après le lot 13e). Tout fichier de `mobile/`. Connexion et `frontend/src/components/auth/`. Dépendance, couleur hors charte, WCAG 2.2, rallumage du drapeau des devoirs fichier, `suivi.md`.

**Écart accepté (relecture du coordinateur, 24 déc. au matin).** La fonction commune `verifierAxe(page, selecteur = "main")` de `frontend/tests/parcours/outils.cjs` (#633) reste : elle charge axe-core 4.10.3, lance les étiquettes `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` et attend que la liste des violations soit vide (`expect.poll`). Les parcours qui restent l'appellent au lieu de recopier l'appel. Ce qui reste hors périmètre : en changer la signature ou les étiquettes sans relire tous les parcours qui l'appellent.

## 12. Relevé repris le 24 déc. (équipe 7, nuit)

Relevé refait sur `origin/main` (`9a646b43`), branche mise à jour par fusion.

- Les douze pages de la vague 1 existent toujours aux chemins attendus.
- Les six parcours nommés (`edtPdf`, `entreRoles`, `appelHorsLigne`, `appel`, `personnes`, `affectations`) n'appellent toujours pas axe-core.
- Depuis le 14 déc., cinq parcours appellent axe en plus : `demandes-documents`, `evaluations`, `livrablesProjets`, `monStage`, `questionnaireEditeur`. Ils couvrent des pages de la vague 2, que leur relevé retirera.

**Règle de propriété de la nuit.** Les pages 1 à 3 (`frontend/src/pages/emploi-du-temps/`) appartiennent cette nuit à Codex, à Cursor puis à l'équipe Studio (fiche d'équipe, § 3). Pour elles, l'équipe 7 ajoute l'audit au parcours. Si axe-core y relève une violation, elle n'écrit pas le correctif dans la page : elle marque l'audit `test.fixme` avec la règle en cause et envoie le constat au coordinateur. Le correctif viendra après la remise d'E3. Les pages 4 à 10 suivent le § 4 tel quel.

Réponses proposées aux questions bloquantes 1 à 3 : celles de la colonne « Proposition », sans changement.

## 13. Relevé de la vague 2 (24 déc., après-midi)

**Visé par le coordinateur de Cursor, le 24 déc. dans l'après-midi** : les pages déjà auditées sortent de la vague, les audits partiels sont complétés, et l'ordre de 1 à 12 est retenu tel que proposé. La vague 2 part sur une branche neuve, après la fusion de celle-ci.

Relevé sur `origin/main` (`bcc2ce20`), branche `test/uix-03-vague-1-fin`. On retire de la liste du § 4 ce qu'un parcours audite déjà sur `main` (`verifierAxe` ou un appel d'axe-core de même étiquettes), et on dit ce qui n'est audité qu'en partie.

### Déjà audité : sort de la vague 2

| Page | Route | Parcours qui l'audite |
|---|---|---|
| Génération | `/gestion/generation-automatique` | `generation` (`main`) |
| Studio des quiz, liste et éditeur | `/studio-quiz` | `questionnaireEditeur` (`main`, trois états) |
| Accueil des jeux, côté enseignant | `/jeux` | `devoirs-fichier` (`main` et la fenêtre) |
| Quiz, côté élève | `/quiz` | `devoirs-fichier` (`main`) |
| Vérification d'un document | `/verifier-document` | `demandes-documents` (page entière) |
| Paramètres du planning | `/gestion/parametres-planning` | redirige vers `/gestion/configuration`, auditée par `configuration` |

### Audité en partie : on complète le parcours existant

| Page | Route | Ce qui est audité | Ce qui manque |
|---|---|---|---|
| Conventions | `/conventions-stage` | la fenêtre de déclaration (`monStage`) | `main`, côté étudiant et côté administration |
| Page Examens | `/gestion/examens` | le menu d'impression et la fenêtre (`convocations`) | `main` |
| Projets de filière | `/projets-filiere/:id` | les fenêtres de livrables (`livrablesProjets`), une fenêtre ouverte depuis `/applications` (`projetsFiliere`) | `main` de la fiche |
| Documents | `/documents` | rien sur `main` (`demandes-documents` n'audite que `/verifier-document`) | `main` |
| Groupes, Modules | `/gestion/groupes`, `/gestion/cours` | `main` (`referentiel-groupes`, `referentiel-modules`) | les fenêtres de création et de modification |

### Reste, ouvert par un parcours sans axe (ordre proposé)

1. Disponibilités `/disponibilites` (`horlogeEcole`).
2. Mes cours `/mes-cours` (`espaceCours`).
3. Demandes de report `/demandes-report` et `/gestion/demandes-report` (`report`).
4. Réservations `/reservations` (`reservations`).
5. Offres de stage `/offres-stage` et fiche publique `/offres-stage/p/:jeton` (`offresStage`, `offrePublique`).
6. Suivi de stage public `/suivi-stage/p/:jeton` (`suiviStage`).
7. Avis de stage `/avis-stage` (`avisStage`).
8. Annuaire et fiche d'ancien `/anciens`, `/anciens/ma-fiche` (`annuaire`).
9. Idées de projet `/idees-projet` (`ideesProjet`).
10. Session de jeu `/jeux/session/:code` (`sessionsJeu`).
11. Identité de l'école `/gestion/identite` (`adm-11-feries-pays`).
12. Emploi du temps mensuel `/emploi-du-temps/mensuel` (`publication`) : page de `frontend/src/pages/emploi-du-temps/`, même règle que les pages 1 à 3 (§ 12), après la remise d'E3.

### Routes sans parcours (inchangé, après la liste ci-dessus)

Accueil public, projection de l'appel, présence, annonces, sécurité, statistiques, affectations et services de l'enseignant, conflits, imprévus, suivi, préparation, signalements, justificatifs (si le drapeau est allumé), journal de sécurité, direct du studio, autres jeux, liens de l'école, page introuvable. Elles gardent le nouveau parcours du § 4, un par page.

### Règles de la vague 2

- Chaque audit appelle `verifierAxe` d'`outils.cjs` (§ 11), une page par commit, le correctif dans le même commit (§ 4).
- Une page qui appartient à une autre équipe cette nuit reçoit l'audit en `test.fixme` avec la règle en cause, et le constat part au coordinateur (§ 12).
- Chaque parcours touché se lance seul, sous le verrou de tests, sur une base jetable. Le relevé ci-dessus a été fait sans rien lancer : il lit les parcours, il ne mesure pas les pages.
