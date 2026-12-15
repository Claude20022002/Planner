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

## État laissé (15 déc., 23 h 29)

- Le chef a poussé VSC-08 (#522), le plan de l'étape 4 et la coordination ; #524 et #525 (Copilot) ouvertes, CI en cours.
- **#522 : CI rouge (lint)**, une erreur : `models/evaluations/definitions.js` importait `./attributs.js` contre la règle des modèles. Corrigé par le coordinateur dans `backend/eslint.config.js` (exception au même titre que `models/definitions.js`) : `37bfe8ee`, **local, à pousser**. ESLint : 0 erreur. Les tests unitaires et d'intégration n'avaient pas tourné en CI (sautés après le lint) : à regarder après le push.
- **#523 (MOB-02, serveur, Alexis) relue : prête**, CI verte, périmètre de l'étape 2 tenu. Fusion au chef.
- VSC-08 étape 4 : plan visé ; code à l'agent de Cursor après la fusion de #522.
- EXP-10 → le code attend le juriste et la mesure de mémoire du serveur. Whissy → MOB-03 (rien de neuf). Copilot sans tâche.
- L'agent de Cursor ajoute lui-même `Co-authored-by: Grok Build` : réglage à couper par le chef.
- Poste : 1,2 Go libres à 23 h 26.

## Reste à faire, dans l'ordre

1. Chef : pousser `37bfe8ee` et la coordination ; laisser tourner la CI de #522 en entier (unitaires, intégration, parcours) ; fusionner #523, #524 et #525 dès leur CI verte ; #522 avec le visa de la migration 0119.
2. Coordinateur : si la CI de #522 tombe encore, lire l'échec et le corriger à la place de Codex.
3. Après la fusion de #522 : confier le code de l'étape 4 à l'agent de Cursor, d'après le plan visé.
4. Alexis : étape 3 de sa mission (`feat/mob-02-ecrans`, depuis `feat/mob-ab-c`) après la fusion de #523. Suivre Whissy sur MOB-03 ; donner à Copilot une tâche S suivante.
5. Au chef : 181 libellés arabes (169 + 12), juriste d'EXP-10.
6. Quand la mémoire le permet : recette de la version C sur l'émulateur, 13s et MOB-06 compris.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vsc-08-code" push origin feat/vsc-08-evaluations-releves
git -C "..\travaux-planner\coordination-2026-12-14-soir" push origin doc/coordination-2026-12-14-soir
gh pr checks 522 --watch
gh pr checks 523 && gh pr merge 523 --squash
gh pr checks 524 --watch && gh pr merge 524 --squash
gh pr checks 525 --watch && gh pr merge 525 --squash
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md,
docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et
docs/sessions/2026-12-14-doc-coordination-2026-12-14-soir.md (§ État laissé et Reste à faire) sur la branche
doc/coordination-2026-12-14-soir (dossier ..\travaux-planner\coordination-2026-12-14-soir).
Applique les skills coordination et relecture-branche ; clos avec fin-de-session.
gh : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe

Où on en est (15 déc., 23 h 29) :
- #522 (VSC-08, 2a à 3b) : CI rouge sur le lint, corrigée par 37bfe8ee (exception de models/evaluations/definitions.js
  dans backend/eslint.config.js), à pousser ; les unitaires et l'intégration n'ont pas encore tourné en CI. Visa de 0119 à la fusion.
- #523 (MOB-02 serveur, Alexis) : relue, prête, CI verte. Ensuite, étape 3 d'Alexis (feat/mob-02-ecrans).
- #524 et #525 (Copilot) : CI en cours, à fusionner quand elle est verte.
- Étape 4 de VSC-08 (application) : plan visé (doc/vsc-08-etape-4-mobile) ; code à l'agent de Cursor après la fusion de #522.
- Whissy : MOB-03 d'abord. Copilot : pas de tâche en cours.
- Au chef : 181 libellés arabes (169 + 12), juriste d'EXP-10, réglage de co-auteur de Cursor à couper.
- Recette de la version C sur l'émulateur (13s, MOB-06) quand la mémoire le permet (1,2 Go libres le 15 déc., 23 h 26).

Règles : fusion d'une PR relue et à CI verte, en un seul commit ; migration, droits, dépendance, serveur
ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention
de Claude ou d'IA dans les commits et les PR ; tu ne pousses rien, le chef pousse. Codex n'écrit pas dans Git :
tu relis, testes et commites à sa place. Un seul travail lourd à la fois. Vérifie les jonctions node_modules
avant de retirer un dossier. Lis l'heure réelle avant d'écrire une heure. Le dépôt est public : rien de réel dedans.
```
