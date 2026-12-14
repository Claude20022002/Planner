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

## État laissé

- VSC-08 → 2a acceptée ; 2b à confier à Codex.
- MOB-13 (version C) → 13p à 13r prêts ; 13s, 13t à relire ; 13u à planifier (plan court, visa du coordinateur).
- VSC-15b → prête, à pousser ; plan VSC-08 à pousser.
- Poste : deux émulateurs et le serveur de démo (5000) d'une autre session, laissés en place ; `planner_mobabc_mysql` et `planner_mobabc_minio` actifs. Jonctions : `vsc-15b-code` et `vsc-08-code` pointent vers `edt-evenement-fichiers`.

## Reste à faire, dans l'ordre

1. Confier l'étape 2b de VSC-08 à Codex (dossier `vsc-08-code`), puis relire, lancer les essais MySQL et commiter à sa place.
2. Relire 13s et 13t (`15383038` à `bde83e28`, fiches `-3` et `-4` de l'agent de Cursor).
3. Faire écrire le plan court de 13u par la session de la version C, le viser.
4. EXP-10 : faire écrire le plan (Matomo, réglage exempté, conteneur et base, script de la vitrine et du site, envoi depuis l'application, exclusion des mineurs, refus, registre, réécriture de `envois-sortants.md` et d'EP-13), à viser par le chef.
5. Le chef pousse VSC-15b, le plan VSC-08, la version C ; PR et fusions à CI verte.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vsc-15b-code" push -u origin feat/vsc-15b-livrables-equipes
git -C "..\travaux-planner\vsc-08-evaluations" push -u origin doc/vsc-08-evaluations-releves
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md,
docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et
docs/sessions/2026-12-14-doc-coordination-2026-12-14-soir.md sur la branche
doc/coordination-2026-12-14-soir (dossier ..\travaux-planner\coordination-2026-12-14-soir).
Applique les skills coordination et relecture-branche ; clos avec fin-de-session.

Où on en est :
- VSC-08 (Codex) : 2a acceptée (cd091e76, vsc-08-code). 2b à confier ou en cours chez Codex : saisie,
  mandats, jury, publication par semestre, API étudiante sans notes d'épreuve ni rang, droits du § 7,
  règles de calcul du 14 déc. Les essais MySQL, c'est toi.
- Version C (feat/mob-ab-c) : 13p-13r prêts ; 13s, 13t à relire ; 13u (cache vidé si session perdue au
  démarrage, filière sur Compte) : plan court à viser.
- VSC-15b et le plan VSC-08 : à pousser par le chef ; migrations 0117 et 0118 au déploiement.
- Poste : émulateurs et serveur de démo d'une autre session, à ne pas arrêter sans le chef.

Règles : celles de la fiche précédente (2026-12-14-doc-coordination-2026-12-14.md).
```
