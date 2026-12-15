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

## Vérifié

- VSC-08 2a (`cd091e76`) : 41 tests unitaires, essai MySQL de 0119 6 sur 6, non-régression 40 sur 40.

## État laissé (15 déc., nuit)

- VSC-08 → 2b livrée par Codex (maquette, effectif, mandats, saisie, remise, jury, délibération, publication, correction, API étudiante, contrat `docs/api/evaluations.md`), **relue sur le fond, non commitée** dans `vsc-08-code` ; 7 cas unitaires et 5 scénarios MySQL écrits, **aucun lancé** (0,6 Go libres). Droits du chef de 22 h 15 en place.
- MOB-13 → 13u commité par Cursor (`9db68541`), accepté sur le fond ; tests ciblés 18/18 ; suite mobile à lancer. 13s, 13t encore à relire.
- EXP-10 → plan de Cursor (`bbf11492`, `doc/exp-10-mesure-audience`) **visé par le chef le 15 déc., 1 h 27** ; migration 0120 réservée ; Cursor doit reporter les réponses dans le plan (message `2026-12-15-0128-exp-10-visa.md`, non traité).
- Cursor ne range pas ses messages et ne dépose pas de rapport ; ses commits portent « Co-authored-by: Grok Build » (disparaît au squash).
- Poste : deux émulateurs et le serveur de démo d'une autre session tiennent la mémoire ; l'arrêt attend l'accord du chef.

## Reste à faire, dans l'ordre

1. Avec l'accord du chef, libérer la mémoire ; puis, un par un : unitaires VSC-08 (`npx jest tests/unit/evaluations*.test.js tests/habilitations/matrice.test.js -w 2`, `NODE_OPTIONS=--experimental-vm-modules`), essais MySQL `evaluations*` sur un conteneur de test (port 3317), suite mobile de `mob-ab-c` (`npx jest -w 2`).
2. Corriger ou renvoyer à Codex, puis commiter VSC-08 2b à sa place (deux commits : saisie, puis jury et publication).
3. Relire 13s et 13t ; relire le report du visa d'EXP-10 par Cursor.
4. Le chef pousse cette branche, VSC-15b, le plan VSC-08, `feat/mob-ab-c`, `doc/exp-10-mesure-audience`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vsc-15b-code" push -u origin feat/vsc-15b-livrables-equipes
git -C "..\travaux-planner\vsc-08-evaluations" push -u origin doc/vsc-08-evaluations-releves
git -C "..\travaux-planner\coordination-2026-12-14-soir" push -u origin doc/coordination-2026-12-14-soir
git -C "..\travaux-planner\exp-10-mesure-audience" push -u origin doc/exp-10-mesure-audience
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md,
docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et
docs/sessions/2026-12-14-doc-coordination-2026-12-14-soir.md (§ État laissé et Reste à faire) sur la branche
doc/coordination-2026-12-14-soir (dossier ..\travaux-planner\coordination-2026-12-14-soir).
Applique les skills coordination et relecture-branche ; clos avec fin-de-session.

Où on en est (15 déc., 2 h 47) :
- VSC-08 2b livrée par Codex dans vsc-08-code, relue sur le fond, NON commitée ni testée (mémoire) :
  lancer les unitaires puis les essais MySQL evaluations*, corriger ou renvoyer à Codex, commiter.
- Version C (feat/mob-ab-c) : 13p-13r prêts ; 13u (9db68541) accepté, suite mobile à lancer ; 13s, 13t à relire.
- EXP-10 (mesure d'audience, Matomo) : plan visé par le chef le 15 déc. à 1 h 27 (bbf11492),
  migration 0120 réservée ; Cursor reporte les réponses dans le plan.
- Poste : émulateurs et serveur de démo d'une autre session, à ne pas arrêter sans le chef.

Règles : celles de la fiche précédente (2026-12-14-doc-coordination-2026-12-14.md).
```
