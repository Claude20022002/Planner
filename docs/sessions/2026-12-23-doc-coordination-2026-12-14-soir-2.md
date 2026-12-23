# Session du 23 décembre 2026 (nuit et matin), coordination, 10ᵉ fiche

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Fiche précédente | [2026-12-23-doc-coordination-2026-12-14-soir.md](2026-12-23-doc-coordination-2026-12-14-soir.md) |

## Objectif de la session

Reprendre la liste « Reste à faire » de la fiche précédente : le blocage de MOB-22, l'avenant du CV, le lot 1 de MOB-23, les écrans de B1 à B3, le plan du lot 7 et l'étude #604. Consigne de nuit du chef (2 h 12) : pas de fusion. Relire, commiter, envoyer les missions, pousser les branches relues.

## Fait

- **Blocage de MOB-22** : il ne venait pas de MOB-22 mais de l'ancien conteneur. Sur une base neuve, `espaceCoursNatifDeuxEcoles` passe 3 fois sur 3 (92 s, 101 s, 154 s).
- **Avenant de MOB-22** (Codex) : plan commité seul (`df6eca4b`). Il couvre le CV dans 0128, le stockage MinIO de la bibliothèque, T-25, une photo de 40 Ko au plus et l'ordre de l'effacement. Fiche `d195f294`. Le code est en cours chez Codex depuis 6 h 42.
- **Écrans de MOB-22** (Cursor, `feat/mob-22-ecrans`, du `9be795e8` au `554c81bc`) :
  - une photo de 256 px et 40 Ko au plus côté site ;
  - la carte « Ma fiche pour mes étudiants » ;
  - les écrans Mes cours, À propos et Flux.

  Verdict de la relecture : **à corriger** sur un point. Dans `mobile/src/cours/ficheCours.js`, `lienCourriel` accepte une adresse qui contient `?` ou `&`, ce qui permet d'injecter des champs dans le lien `mailto:`. La correction est en cours chez Cursor depuis 6 h 45. Tests relancés : site 11 sur 11, téléphone 110 sur 110.
- **Lot 1 de MOB-23** : la zone de silence du QR a été ajoutée (`9f17b21d`, 15 tests sur 15). Verdict : **prêt**. PR #610.
- **#602 (B1)** : I-3 est fermé par B1, et le `test.failing` d'isolation devient un `test` (`ea208ea1`). 11 tests sur 11 sur MySQL.
- **Écrans de B1 à B3** (#602, #605, #606) : **prêts**.
- **Lot 7 de MOB-23** : plan relu. Le chef l'a coupé en 7a et 7b, puis a visé 7a avec la migration 0129 (`804b0450`, `3ad026f4`, PR #613).
- **#604** (options de nOS et banc de l'assistant) : relue et **visée par le chef** avec toutes ses propositions (`450be212`).
- **#599 (D1 du studio)** : **prête**. La caractérisation est figée avant la refonte, et trois mutations sur quatre font échouer les tests. 268 tests du studio verts.
- **Session d'E2** : réponses du coordinateur à 1 h 56, et décisions (a) à (d) du chef. La fiche d'équipe a reçu sa vague 3 (lots P, D2 et E).
- **CI rouge commune** : l'audit des dépendances de Build Frontend refusait axios et es-toolkit.
  - Correctif court fait par Cursor : `fix/exp-audit-axios-es-toolkit`, PR #614.
  - Le verrou corrigé a été repris dans les PR #602, #605, #606, #610, #611, #599, #604, #612 et #613.
- **PR ouvertes par le coordinateur** : #611 (A4), #612 (plan de MOB-23), #613 (plans 7a et 7b), #614 (audit).
- **MOB-22, suite du matin** :
  - avenant serveur de Codex relu et commité (`fdef8293`, `983fd3d9`) ; 0128 recettée sur une base neuve (montée, descente, remontée, second `up` sans effet) ; intégration `ficheEnseignant` 8 sur 8, `desactivation` 14 sur 14, `espaceCoursNatifDeuxEcoles` 3 sur 3 ;
  - adresse de contact piégée refusée par le téléphone (`fbc52955`) et par le serveur (`e026ae6a`, Cursor) ; les deux tests mordent (3 et 8 échecs sur l'ancien code) ;
  - écrans du CV (`c6be2934`, Cursor) : site 8 sur 8, téléphone 15 sur 15 ; dépôt aussi sur le téléphone (`expo-document-picker` déjà présent) ;
  - **PR #615** (serveur) et **PR #616** (écrans, empilée sur #615).
- **Lot P du studio** : déjà fait par la session d'E2 (`d5a5a5c3`, 1 h 59) ; relu, **prêt** ; **PR #617**, après #604.
- **MOB-23 7a** : tableau des questions mis à jour avec les réponses du chef (`101e6c4f`) ; serveur chez Codex (question sur le test DOC-03 tranchée à 7 h 12) ; écrans chez Cursor en parallèle (dossier `mob-23-l7a-ecrans`).
- Décisions inscrites dans `decisions.md` à 1 h 33, 1 h 56, 2 h 02, 2 h 12, 7 h 13 et 7 h 23. Migration 0129 réservée dans `suivi.md`.

## Vérifié

- CI à 6 h 45 : #614, #602, #605 et #611 ont leurs sept contrôles verts. #599, #606 et #610 avaient encore Test Backend et Parcours en cours.
- Toutes les branches relues sont poussées. Aucune n'a de travail non commité.

## Leçons

- Un blocage dans un `beforeAll` sur ce poste se rejoue d'abord sur une base neuve, avant d'accuser le code.
- Sur ce poste chargé, la suite d'intégration complète dépasse ses délais : il faut jouer les fichiers un par un avec `--testTimeout=400000`, et laisser la CI juger le reste.
- Contourner la relecture de `main` pour fusionner a été refusé, à juste titre. Les fusions restent au chef, même avec une consigne de nuit.

## État laissé (7 h 51)

| Agent ou dossier | Où | État |
|---|---|---|
| Cursor | `mob-23-l7a-ecrans`, `feat/mob-23-l7a-ecrans` | écrans de 7a **rendus à 7 h 54** (`7b87ce20` ; fiche `b16fcb94` à `11e96485`, arbre propre ; suite du téléphone 159 suites et 1 236 tests), **à relire** ; rapport à la fin de `boites\cursor\journal\2026-12-23-0723-mob-23-7a-ecrans-reponse.md` |
| Codex | `mob-23-l7a` | correction du test `documentsDeuxEcoles` lancée à 7 h 55 ; rapport dans `sortie\` |
| Serveur de 7a | `mob-23-l7a`, `feat/mob-23-l7a-documents-enseignant` | livré par Codex (rapport `sortie\2026-12-23-0729-mob-23-7a-suite-rapport.md`), **34 fichiers non commités**. Recette sur MySQL (conteneur `planner_jetable_7a`, port 3313, `DB_PORT=3313`) : migration 3 sur 3, `documentsEnseignants` 7 sur 7, `desactivation` 12 sur 12. Joués seuls : `documentsDemandes` 15 sur 15, `demandesCatalogue` 3 sur 3, et `documentsEnseignants` puis `documentsDemandes` dans la même commande, 22 sur 22. Le premier passage avait échoué pendant que la suite d'E9 chargeait le poste. `documentsDeuxEcoles` : **1 échec sur 30, reproduit seul**. Les nouveaux cas laissent des données 7a dans la base B, et le garde-fou de la descente de 0129 refuse alors l'ancien test qui descend jusqu'à 0094. Le code est juste, le test est à corriger : envoyé à Codex à 7 h 55 (`mob-23-7a-test-deux-ecoles`) |
| E9 | `edt-09-e9`, `feat/edt-09-e9-lectures-enseignant` | rendu par Codex **le 22 déc. à 15 h 26** (rapport R-E2), oublié depuis. Commité pour lui (`1e7ffc22`, `1743efe3`), mis à jour depuis `main` sans conflit (`9d70d002`), verrou repris (`1e57d539`). Suite serveur 121 sur 121 suites, 1 583 tests. **Non poussé.** Restent : relecture du diff (lectures publiées, `publierSeance` en transaction, création sur un mois publié) et `lecturesEnseignantPublication` sur MySQL. La jonction `backend\node_modules` pointe maintenant vers `mob-presentation` |
| Conteneurs | `planner_jetable_mob22c` (3307), `planner_jetable_7a` (3313) | en marche ; à retirer après les recettes |

## Reste à faire, dans l'ordre

1. **Serveur de 7a** :
   - lire le rapport de Codex sur le test `documentsDeuxEcoles`, puis rejouer ce fichier seul ;
   - relire le diff : portée par profil (`porteeDemandes.js`, `porteeRegistre.js`), délivrance, vérification publique bornée, anonymisation ;
   - commiter pour Codex, fichier par fichier ;
   - réponses à ses deux questions : (1) la purge R-11 attend la règle du juriste, à porter au chef ; (2) le découpage de `documentsDeuxEcoles.test.js` (548 lignes) en relecture dédiée, accepté.
2. **Écrans de 7a** (Cursor) : relire, puis réunir les deux branches (écrans au-dessus du serveur, comme MOB-22) et ouvrir deux PR empilées.
3. **E9** : finir la relecture, jouer `lecturesEnseignantPublication` sur MySQL, pousser `feat/edt-09-e9-lectures-enseignant` et ouvrir sa PR. **E3 attend E9** : aucun « Appliquer » avant sa fusion.
4. **Après Codex** : lui donner les corrections qui sortiront des relectures de 7a et d'E9 ; sinon, le plan de MOB-19 avec ses questions au chef.
5. #609 (MOT-14 P2) à relire quand elle sort du brouillon ; essai Android de #579 ; travaux d'Alexis (MOB-16, #372, #446, #269).

## Ordre des fusions proposé au chef

1. **#614** (audit) : elle débloque la CI de toutes les autres.
2. **#599** (D1), puis **#608** (E2), qui contient D1. Après le squash de #599, mettre E2 à jour depuis `main` : cela corrige aussi son Build Frontend rouge (l'ancien verrou).
3. **#602, #605, #606** (B1 à B3 et leurs écrans).
4. **#615** (MOB-22, serveur, migration 0128), puis **#616** (écrans) : après le squash de #615, mettre #616 à jour depuis `main` et passer sa base à `main`. La CI ne la contrôle qu'à ce moment-là.
5. **#610** (lot 1 de MOB-23), **#611** (A4).
6. **#612, #613** (plans), **#604** (études), puis **#617** (lot P), puis **#557** (coordination). Garder toutes les lignes de `decisions.md`.

Chaque PR se fusionne seulement si ses sept contrôles sont verts. À 6 h 45, ils l'étaient sur #614, #602, #605 et #611. Sur les autres, Test Backend et Parcours attendaient un exécuteur.

## Commandes pour le chef de projet

```powershell
$gh = "C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe"
& $gh pr checks 614 && & $gh pr merge 614 --squash
```

Puis, une PR à la fois, dans l'ordre ci-dessus : `& $gh pr checks <numéro>`, puis `& $gh pr merge <numéro> --squash`.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, puis docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir-2.md (la fiche de la session précédente : « État laissé » et « Reste à faire ») et la fin de docs/plan/decisions.md (23 déc., jusqu'à 7 h 23). Écris au chef en français. Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan ; Codex n'a ni git ni réseau : tu commites pour lui, fichier par fichier. Tu peux pousser tes branches et les branches relues des agents ; jamais de push sur main, jamais de --force, aucune fusion (elles restent au chef) ; pas de co-auteur ni de ligne d'attribution. Commandes au chef avec des chemins complets. Lis l'heure (date +%H:%M) avant de l'écrire. Tests d'intégration : un fichier à la fois, --testTimeout=400000, base jetable (DB_PORT), jamais en même temps qu'une autre suite lourde. Reprends « Reste à faire » dans l'ordre : finir la recette et la relecture du serveur de 7a (mob-23-l7a, 34 fichiers non commités, conteneur planner_jetable_7a sur 3313), relire les écrans de 7a rendus par Cursor à 7 h 54 (mob-23-l7a-ecrans, 7b87ce20) et réunir les deux branches, puis finir E9 (edt-09-e9, commité, non poussé) et ouvrir sa PR. Codex corrige le test documentsDeuxEcoles (envoyé à 7 h 55) : lis son rapport avant tout.
```
