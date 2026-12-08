# Session du 2026-12-07 · EDT-09 (vision du studio) · `etude/edt-09-studio-planification`

| | |
|---|---|
| Fait par | la session Claude Code de RLufwa (Claude Sonnet 5.5) |
| Chantier | EDT, bloc C du pilote ; conception seule, hors code |
| Dossier de travail | `..\travaux-planner\edt-09` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Livrable A de la mission du 7 déc. (RLufwa conçoit tout le studio) : la vision d'ensemble, à faire valider par le chef avant d'écrire B (EDT-09 repris), C (MOT-13c) et D (IAG-02 complété).

## Plan

[`docs/conception/emploi-du-temps/studio-planification.md`](../conception/emploi-du-temps/studio-planification.md), dans l'ordre demandé : audit, benchmark, conception, priorités, critères d'acceptation, risques et questions, découpage.

## Fait

- Branche mise à jour avec `origin/main` ; conflit dans `EDT-emploi-du-temps.md` résolu en gardant EDT-09 et EDT-10.
- Audit du code par deux lectures en parallèle (interface ; serveur et moteur), faits avec fichier et ligne, séparés des hypothèses.
- Vision écrite : un lot de changements pour trois sources (main, génération, assistant) ; appliquer distinct de publier ; verdict à trois états avec les raisons d'EDT-03 ; 17 questions numérotées avec proposition ; grille de relecture écran par écran.
- Ligne EDT-09 du module : lien vers la vision.

## Vérifié

- `node scripts/verifier-neutre.mjs` : passe.
- **Non fait** : l'application n'a pas été lancée ; aucun chiffre de temps mesuré ; aucune source nouvelle pour le benchmark (études 16 à 18 reprises) ; les skills `impeccable` et `unslop` ne sont pas installés, donc non utilisés (relecture manuelle des textes et de la grille de `regles-interface.md`).

## Choix faits sans le chef

| Choix | Pourquoi | Où |
|---|---|---|
| Le lot vit dans le navigateur ; le brouillon visible est l'écart vivant/publié, sans nouvelle table | S3 : il n'existe pas de brouillon de séances | § 3.3 |
| Un seul changement de schéma proposé : le verrou de séance | un verrou déduit change à chaque génération | question 9 |
| Rangement du verdict : bloquant → impossible, non bloquant → « possible, mais… » | codes de `validerAffectation` | § 3.5 |
| Le plafond de 5 commandes : les commandes retenues sont des hypothèses de fréquence | aucun entretien fait | § 3.15 |

## Questions

Les 17 questions sont au § 6.3 du plan. Les deux qui bloquent : 1 (lot sur emploi du temps non validé ou publié) et 2 (appliquer = construction ou publication).

## État laissé

- EDT-09 : vision écrite, à valider ; plans B, C et D non commencés (attendent le visa).

## Reste à faire, dans l'ordre

1. Le chef répond aux questions du § 6.3.
2. B : reprendre EDT-09 sur ces bases (RI-50 à RI-59, droits d'ADM-01, `backend/services/planning/studio/`, `/api/studio-planification/*`, verdict dans le navigateur).
3. C : plan de MOT-13c sur `etude/mot-13c-contraintes`, au modèle `conception.md`.
4. D : compléter IAG-02 sur `etude/iag-02-assistant-planification` (grille d'interface, appel au modèle hors de la transaction d'essai, même carte).

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/edt-09-studio-planification
git log --oneline -3
git push origin etude/edt-09-studio-planification   # met à jour la PR #381
```

La PR #381 est la seule touchée. Le visa se donne sur la vision : `docs/conception/emploi-du-temps/studio-planification.md` (§ 3.3, 3.5, 3.7, questions 18 à 21).

## Prompt de reprise

```text
Tu reprends la mission de RLufwa (conception du studio de planification, aucune ligne de code).
Lis AGENTS.md, docs/plan/missions/rlufwa.md, puis docs/conception/emploi-du-temps/studio-planification.md
et les réponses du chef à ses questions (§ 6.3, commentaires de la PR). Si le chef a visé la vision,
écris B (EDT-09) sur etude/edt-09-studio-planification, C (MOT-13c) sur etude/mot-13c-contraintes,
D (IAG-02) sur etude/iag-02-assistant-planification. Commits en local, pas de push, pas de suivi.md.
```
