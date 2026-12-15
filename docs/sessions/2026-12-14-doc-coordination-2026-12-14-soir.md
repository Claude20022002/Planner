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

## Vérifié

- VSC-08 2a (`cd091e76`) : 41 tests unitaires, essai MySQL de 0119 6 sur 6, non-régression 40 sur 40.
- VSC-08 2b : unitaires 64/64 ; MySQL `evaluations*` 11/11 (4 échecs d'abord : `numero_etudiant` en double, corrigé) ; droits 49/49 (avec `--testTimeout=180000`, faute de mémoire).
- VSC-08 3a : unitaires 74/74, suites voisines 342/342, 62/62 et 15/15 ; parcours Playwright `evaluations.spec.cjs` vert au troisième essai (1,7 min).
- Version C : suite mobile 1087/1087 ; 13t ciblé 18/18. 13s non vu sur l'émulateur.
- Copilot : MySQL 21/21 et 37/37 après le correctif du compteur.
- Non lancé : recette de la version C sur l'émulateur (MOB-06 en mode avion compris).

## État laissé (15 déc., 11 h 47)

- VSC-08 → 2a, 2b, 3a acceptées et poussées sur `feat/vsc-08-evaluations-releves` ; 3b chez Codex (doit s'arrêter si elle demande une migration ou une clé de scellement) ; plan de l'étape 4 chez Cursor. 169 libellés arabes provisoires.
- `test/qua-compteur-comptes` et `doc/qua-roles-routes` (Copilot) poussées, prêtes pour une PR.
- EXP-10 → plan visé, droit tranché ; le code attend le juriste et la mesure de mémoire du serveur.
- Whissy → MOB-03.
- Poste : 0,7 à 1,1 Go libres avec Cursor et VS Code ouverts ; Jest en `--runInBand`.

## Reste à faire, dans l'ordre

1. Relire le rapport de Codex sur 3b (`boites\codex\sortie\`), lancer unitaires, MySQL (conteneur de test, port 3318) et le parcours Playwright, puis commiter à sa place.
2. Relire le plan de l'étape 4 de Cursor ; le viser (S/M sans migration ni sécurité) ou le remonter au chef.
3. Suivre Whissy sur MOB-03 ; donner à Copilot la tâche suivante s'il a fini.
4. Pour le chef : PR des deux branches de Copilot et de `feat/vsc-08-evaluations-releves` (migration 0119 : visa du chef à la fusion) ; libellés arabes ; juriste d'EXP-10.
5. Quand la mémoire le permet : recette de la version C sur l'émulateur, 13s et MOB-06 compris.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\coordination-2026-12-14-soir" push origin doc/coordination-2026-12-14-soir
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md,
docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et
docs/sessions/2026-12-14-doc-coordination-2026-12-14-soir.md (§ État laissé et Reste à faire) sur la branche
doc/coordination-2026-12-14-soir (dossier ..\travaux-planner\coordination-2026-12-14-soir).
Applique les skills coordination et relecture-branche ; clos avec fin-de-session.

Où on en est (15 déc., 11 h 47) :
- VSC-08 (feat/vsc-08-evaluations-releves, dossier vsc-08-code) : 2a, 2b (ec61991d), 3a (16dd3fed) acceptées
  et poussées. 3b (relevé DOC-01) chez Codex : relire son rapport dans boites\codex\sortie\, tester
  (unitaires, MySQL sur conteneur jetable port 3318, parcours Playwright evaluations.spec.cjs), commiter à sa place.
  Il s'arrête si 3b demande une migration ou une clé de scellement : alors, au chef.
- Étape 4 (application) : plan confié à l'agent de Cursor (doc/vsc-08-etape-4-mobile) ; le relire, le viser ou le remonter.
- Copilot (tâches S, boîte boites\copilot\) : test/qua-compteur-comptes et doc/qua-roles-routes prêtes pour une PR.
- Whissy : MOB-03 d'abord (décision du chef, 15 déc. 11 h 28).
- Au chef : PR des branches prêtes, visa de 0119 à la fusion, 169 libellés arabes, juriste d'EXP-10.
- Recette de la version C sur l'émulateur (13s, MOB-06) quand la mémoire le permet (0,7 à 1,1 Go libres).

Règles : fusion d'une PR relue et à CI verte, en un seul commit ; migration, droits, dépendance, serveur
ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention
de Claude ou d'IA dans les commits et les PR ; tu ne pousses rien, le chef pousse. Codex n'écrit pas dans Git :
tu relis, testes et commites à sa place. Un seul travail lourd à la fois. Vérifie les jonctions node_modules
avant de retirer un dossier. Lis l'heure réelle avant d'écrire une heure. Le dépôt est public : rien de réel dedans.
```
