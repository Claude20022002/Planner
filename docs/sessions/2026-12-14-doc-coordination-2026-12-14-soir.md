# Session du 2026-12-14 · coordination · `doc/coordination-2026-12-14-soir`

| | |
|---|---|
| Fait par | coordinateur (session Claude) |
| Chantier | coordination |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Dernier commit | voir `git log` de la branche |

## Objectif de la session

Après la fusion de #521 : inscrire l'état du soir, la décision du chef sur le lot 13u de la version C, puis conduire VSC-08 2b et la relecture de 13s et 13t.

## Fait

- #521 fusionnée (`afbc3ab2`).
- `suivi.md` : état du 14 déc., 20 h 29 (VSC-08 2a acceptée, version C 13p à 13t, lot 13u, VSC-15b et plan VSC-08 à pousser, poste).
- `decisions.md` : décision du chef du 14 déc., 20 h 15 (lot 13u : cache vidé quand la session est perdue au démarrage, nom de la filière sur Compte ; pastille de la cloche à 200 % et illustrations grises hors réseau notées sans lot) ; acceptation de VSC-08 2a.

- 20 h 34 : VSC-08 2b confiée à Codex (boîte `codex\entree\2026-12-14-2034-vsc-08-etape-2b.md`) ; lot 13u confié à l'agent de Cursor (`cursor\entree\2026-12-14-2034-mob-13u-plan-court.md`). Le chef leur dit de lire leur boîte.
- Mesure d'audience : décisions du chef (outil de questions, 21 h) inscrites ; nouvelle fonction **EXP-10** (Matomo sur notre serveur, agrégé, actif par défaut, refus possible, mineurs exclus), plan d'abord.

Le 15 décembre (matinée) :

- Mémoire libérée avec l'accord du chef (émulateurs, serveur de démo, adb).
- VSC-08 : 2b commitée à la place de Codex (`ec61991d`, avec la création séquentielle des comptes dans `tests/integration/helpers/evaluations.js`) ; 3a (écrans du site) commitée à sa place (`16dd3fed`, 66 fichiers, deux libellés du parcours corrigés). Décisions du chef : route des candidats bornée (10 h 48), noms dans les dossiers du jury et les mandats ; seuils d'alerte proportionnels (0,25 sur 20).
- Copilot : instructions (`.github/copilot-instructions.md`, `4f970bca`), boîte `boites\copilot\`, `envoyer.ps1 -Agent copilot`. Tâches S livrées : `test/qua-compteur-comptes` (`870bfeb4`, `8f7788af`, compteur des comptes de test) et `doc/qua-roles-routes` (5 commits, ligne `// Rôle :` sur 68 fichiers de routes).
- Crochets co-author de Cursor désactivés (préfixe `desactive.`, décision du chef de 10 h 15).
- MOB-13 : 13s et 13t acceptés (retouche 13t `abaf8b85`, `31c87840`).
- EXP-10 : droit `parametres.modifier` pour la direction, chaque changement journalisé (chef, 10 h 46) ; `dfcdaf47`.
- Whissy : retour de séance MOB-03/01, puis rappel que MOB-03 passe d'abord (chef, 11 h 28).
- Confiés : VSC-08 3b (relevé DOC-01) à Codex (`codex\entree\2026-12-15-1144-vsc-08-etape-3b-go.md`) ; plan de l'étape 4 (application) à l'agent de Cursor, dossier `vsc-08-etape-4-mobile`, branche `doc/vsc-08-etape-4-mobile` (`cursor\entree\2026-12-15-1140-vsc-08-etape-4-plan.md`).
- `suivi.md` (état du 15 déc., 9 h 56, lignes VSC-08 et EXP-10) et `decisions.md` tenus ; le tout poussé jusqu'à `93c00933`.

Le 15 décembre (soir, reprise à 23 h 04) :

- VSC-08 3b relue contre le plan visé (`bd2b59e9`) : le droit `notes.releve.delivrer` (scolarité) est au § 7 ; raccordement conforme au § 4.3 et à Q12 ; pas de migration ni de changement du sceau. Commitée à la place de Codex, sans co-auteur (`cdf419c2`, 29 fichiers, recette ajoutée à la fiche de VSC-08). Rapports de Codex de 12 h 02 et 12 h 04 rangés ; son message de 11 h 44 l'était déjà.
- Plan de l'étape 4 (agent de Cursor) relu et **visé** (`0ba77861`) ; ligne `Co-authored-by: Grok Build` retirée du message du commit du plan avant tout push (`98b84a31`). Message de 11 h 40 rangé dans la boîte de Cursor.
- `suivi.md` (état du 15 déc., 23 h 15) et `decisions.md` tenus.

## Vérifié

- VSC-08 2a (`cd091e76`) : 41 tests unitaires, essai MySQL de 0119 6 sur 6, non-régression 40 sur 40.
- VSC-08 2b : unitaires 64/64 ; MySQL `evaluations*` 11/11 (4 échecs d'abord : `numero_etudiant` en double, corrigé) ; droits 49/49 (avec `--testTimeout=180000`, faute de mémoire).
- VSC-08 3a : unitaires 74/74, suites voisines 342/342, 62/62 et 15/15 ; parcours Playwright `evaluations.spec.cjs` vert au troisième essai (1,7 min).
- Version C : suite mobile 1087/1087 ; 13t ciblé 18/18. 13s non vu sur l'émulateur.
- Copilot : MySQL 21/21 et 37/37 après le correctif du compteur.
- VSC-08 3b (soir) : unitaires `relevesAcademiquesRendu` 2/2, évaluations et matrice 74/74, `tests/utils/documents` 16/16 ; MySQL 8.4.13 sur conteneur jetable (port 3318, `--testTimeout=180000`) : `evaluationsPublication`, `evaluationsDeuxEcoles`, `documentsDeuxEcoles` 33/33, `documentsDemandes`, `evaluationsSaisie` 25/25 ; parcours Playwright `evaluations.spec.cjs` vert au premier essai (1,6 min) ; ESLint des fichiers du site sans erreur. Conteneur arrêté.
- Non lancé : PR ouvertes (`gh` introuvable dans cette session) ; recette de la version C sur l'émulateur (MOB-06 en mode avion compris).

## Tour du 15 déc., 23 h 59

- Le chef a poussé `37bfe8ee` et la coordination, puis lancé les fusions. **Aucune n'est passée** : les quatre PR sont `BLOCKED / REVIEW_REQUIRED`. Depuis la protection de `main` (13 déc.), une fusion demande `--admin`, et les commandes de 23 h 29 l'avaient omis. C'était une erreur du coordinateur.
- CI : #523, #524 et #525 vertes. #522 : lint, Test Backend (unitaires et intégration), Mobile, Solveur et Build verts ; le parcours de démonstration tournait encore.
- **Conflit entre #522 et #525** sur `backend/routes/documentRoutes.js` : chacune ajoute sa propre première ligne de commentaire. Corrigé sur #522 par `f1e0716d` (local, à pousser), qui reprend la ligne `// Rôle :` de #525. Simulation (`git merge-tree`) : #523, #524, #525, #522, #437 et #426 passent sans conflit, l'une après l'autre.
- **#437 (ADM-01b, Alexis)** : `5f336f1c` (15 déc., 16 h 31) corrige le dernier point de la relecture du 12 déc. Les imports d'enseignants et d'étudiants refusent la ligne quand le rôle d'un compte géré changerait. Deux tests d'intégration. Les autres écritures de `Users.role` sont gardées (`userController`, `filiereController`, `attribution.js`) ; le rôle de `serviceController` est un rôle d'enseignement, sans rapport. CI verte sur `263640b0`. **Relue : prête** ; droits, donc visa du chef.
- **#426 (VIT-30, Whissy)** : les deux captures pleine page sont jointes (`08468f55`, 12 h 15), et c'était la seule condition. Rien de réel n'y paraît. Conflit de `vitrine/tests/accueil.test.js` résolu en gardant les tests de `main`. CI verte. **Prête.** Whissy y a travaillé à 12 h 15, après le rappel « MOB-03 d'abord » de 11 h 28 : à lui rappeler.
- #450 (plan MOB-02, Alexis) : visa du 12 déc. inscrit (`89095f09`), CI verte.
- Boîtes : rien de neuf en sortie (Codex, Cursor, Copilot) depuis le dernier tour.
## Tour du 16 déc., de 1 h à 9 h 37

- **Fusionnées** : #522 (VSC-08, 2a à 3b, `738b2d2c`), #526 (filtre des résultats par année et semestre, serveur), #528 (plan de l'étape 4 de VSC-08, avenant 1), #527 (l'application : résultats et filtre, sur `feat/mob-ab-c`, `6d2dc792`), #529 (pastilles de notifications, serveur : `badge` dans chaque push, `PATCH /api/notifications/lire`, `094a38c0`).
- #522 : l'échec du parcours venait de la filière fictive `FICWEB0`, triée avant les autres sur la page des groupes ; corrigée par le préfixe `ZEV` (`1e08713d`).
- **Décisions du chef** (toutes dans `decisions.md`) : DOC-03 avenant 1 visé, la scolarité délivre sous `documents.demandes.delivrer` (toute la file) ; PDF seul, 20 Mio ; geste « reprendre » ; corrections de Codex (transaction partagée avec le relevé, anciens modèles sous le droit de la file) ; **documents soumis au règlement des frais** (réglable par l'école, échéances échues, confirmation manuelle avant FIN-01, l'étudiant demande et voit « Frais de scolarité à régulariser… ») ; schéma 0121 visé ; **pastilles** de notifications (icône aussi appli fermée, tuiles, ouvrir un module marque lu, Planning sur l'onglet, annonces dans la cloche, activités sans pastille).
- **Décisions du coordinateur** : réglages des frais nés vides (une ligne absente vaut non, `baseNeuve.test.js` intact) ; `documents.*` admis à trois segments dans le test de la matrice ; pastilles : « 99+ » à la cloche, « 9+ » aux tuiles, rien hors réseau, pas d'envoi silencieux, 100 identifiants.
- **VSC-15b** : découpage du test commité (`bd7210ef`), `main` réuni après #522 (`a0f8fbc7`), unitaires 1 279/1 279 ; poussée ; **MySQL et parcours pas lancés** (Docker arrêté).
- **DOC-03 avenant 1, lot A (Codex)** : commité par le coordinateur (`f1a16734`, fiche `729d8716`) sur `feat/doc-03-avenant-1` ; relu (gardes, lecture du PDF, signature, réglages) ; unitaires 99/99, 1 287/1 287 ; fusion avec `main` simulée sans conflit. Non poussé.
- **Pastilles, application (agent de Cursor)** : `feat/mob-ab-c-pastilles-app` (`f2027513`, fiche `a613911d`), suite mobile 141/141, 1 108 essais ; s'appuie sur `GET /notifications/user/:id/non-lues` (sur `main`). `donnees.js` passe de 352 à 355 lignes (déjà au-dessus de 300 avant : à découper plus tard). Non poussé.
- Jonctions : `vsc-08-filtre-resultats` et `doc-03-avenant-1-code` repointées vers `edt-evenement-fichiers\backend\node_modules` (celle du dépôt principal n'a pas `@aws-sdk/client-s3`). Dossier de démo `demo-16dec` (détaché sur `094a38c0`), jonctions vers `mob-ab-c\backend` et le site du dépôt principal.
- Correction : un commit avait reçu une ligne de co-auteur ; refusé, refait sans.

## État laissé (16 déc., 9 h 37)

- **À pousser** : `feat/doc-03-avenant-1` (lot A, PR vers `main`, visa de 0121 déjà donné) ; `feat/mob-ab-c-pastilles-app` (PR vers `feat/mob-ab-c`, pas de CI sur cette base : suite mobile verte en local).
- **VSC-15b** : PR à ouvrir après MySQL et parcours, ou ouvrir la PR et laisser la CI les lancer.
- **DOC-03 lots B (site) et C (application)** : à l'agent de Cursor après la fusion du lot A.
- Codex et l'agent de Cursor : aucun lancement en cours.
- Dossiers à retirer (PR fusionnées) : `vsc-08-code`, `vsc-08-filtre-resultats`, `mob-ab-c-resultats`, `vsc-08-etape-4-mobile`, `mob-ab-c-pastilles`, `pastilles-serveur` ; enlever d'abord leurs jonctions `node_modules` (`cmd /c rmdir`).

## Reste à faire, dans l'ordre

1. Chef : pousser le lot A de DOC-03 et ouvrir sa PR ; pousser les pastilles de l'application et ouvrir leur PR vers `feat/mob-ab-c`.
2. Coordinateur : suivre la CI du lot A (quatre suites MySQL : 0121, délivrance et concurrence du bulletin, frais, base neuve) ; renvoyer à Codex s'il y a un échec.
3. Après la fusion du lot A : lots B (site) et C (application) de DOC-03 à l'agent de Cursor, contrat `frais_regles` du § 3, ligne 14.
4. VSC-15b : PR, CI, puis étape 4 (dépôt par le chef de groupe dans l'application) à Codex.
5. Plans à écrire : avenant de FIN-01 (vue de l'étudiant, coordonnées bancaires de l'école ; migration, visa du chef) ; signatures de service (carte composée de champs ; migration). Réserver les numéros 0122 et suivants ici.
6. Recette sur téléphone de la version C (résultats, filtre, pastilles) avec la démo locale.
7. Au chef : 181 libellés arabes, juriste d'EXP-10, réglage de co-auteur de l'agent de Cursor (le CLI ajoute encore `Grok Build`).

## Commandes pour le chef de projet

```powershell
$gh="C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe"
git -C "..\travaux-planner\coordination-2026-12-14-soir" push origin doc/coordination-2026-12-14-soir
git -C "..\travaux-planner\doc-03-avenant-1-code" push -u origin feat/doc-03-avenant-1 && & $gh pr create --repo Claude20022002/Planner --base main --head feat/doc-03-avenant-1 --title "DOC-03 avenant 1, lot A : catalogue de l'école, délivrance par PDF ou guichet, documents soumis au règlement des frais" --body "Plan visé : doc/doc-03-avenant-1 (eac6aaf0). Migration 0121 (visée). La scolarité tient la file sous documents.demandes.delivrer. Bulletin délivré dans la transaction de la demande. Réglage des frais par l'école, confirmation manuelle avant FIN-01."
git -C "..\travaux-planner\pastilles-app" push -u origin feat/mob-ab-c-pastilles-app && & $gh pr create --repo Claude20022002/Planner --base feat/mob-ab-c --head feat/mob-ab-c-pastilles-app --title "Pastilles de notifications dans l'application" --body "Plan doc/mob-ab-c-pastilles (b172987e). Cloche, tuiles Cours, Examens, Absences, Documents et onglet Planning ; nombre sur l'icône ; ouvrir un module marque ses alertes lues (PATCH /api/notifications/lire, #529)."
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md,
docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et
docs/sessions/2026-12-14-doc-coordination-2026-12-14-soir.md (§ Tour du 16 déc., État laissé et Reste à faire)
sur la branche doc/coordination-2026-12-14-soir (dossier ..\travaux-planner\coordination-2026-12-14-soir).
Applique les skills coordination et relecture-branche ; clos avec fin-de-session.
gh : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe

Où on en est (16 déc., 9 h 37) :
- Fusionnées le 16 déc. : #522, #526, #527 (sur feat/mob-ab-c), #528, #529. Fusions : --admin obligatoire vers main.
- DOC-03 avenant 1, lot A (Codex) : commité (f1a16734, fiche 729d8716) sur feat/doc-03-avenant-1, migration 0121 visée ;
  à pousser et en PR ; la CI lance les quatre suites MySQL. Ensuite lots B (site) et C (application) à l'agent de Cursor.
- Pastilles, application (agent de Cursor) : feat/mob-ab-c-pastilles-app (f2027513), à pousser, PR vers feat/mob-ab-c.
- VSC-15b (Codex) : poussée (a0f8fbc7), PR à ouvrir, MySQL et parcours par la CI ; puis étape 4 (application).
- Plans à écrire : avenant FIN-01 (vue étudiant, coordonnées bancaires) et signatures de service (migrations, visa du chef).
- Règle du chef : certains documents exigent le règlement des frais (decisions.md, 16 déc., 7 h 15).
- Jonctions node_modules à jour : backend -> travaux-planner\mob-ab-c\backend\node_modules (ou edt-evenement-fichiers) ;
  celle du dépôt principal est ancienne (pas de @aws-sdk/client-s3).
- Dossiers à retirer après avoir enlevé leurs jonctions : vsc-08-code, vsc-08-filtre-resultats, mob-ab-c-resultats,
  vsc-08-etape-4-mobile, mob-ab-c-pastilles, pastilles-serveur.
- Au chef : 181 libellés arabes, juriste d'EXP-10, co-auteur Grok Build du CLI de Cursor.

Règles : fusion d'une PR relue et à CI verte, en un seul commit ; migration, droits, dépendance, serveur
ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention
de Claude ou d'IA dans les commits et les PR ; tu ne pousses rien, le chef pousse. Codex n'écrit pas dans Git :
tu relis, testes et commites à sa place. Un seul travail lourd à la fois. Vérifie les jonctions node_modules
avant de retirer un dossier. Lis l'heure réelle avant d'écrire une heure. Le dépôt est public : rien de réel dedans.
```
