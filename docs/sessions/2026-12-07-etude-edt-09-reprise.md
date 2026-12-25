# Session du 2026-12-07 (2) · EDT-09 repris (livrable B) · `etude/edt-09-studio-planification`

| | |
|---|---|
| Fait par | la session Claude Code de RLufwa (Claude Sonnet 5.5) |
| Chantier | EDT, bloc C du pilote ; conception seule |
| Dossier de travail | `..\travaux-planner\edt-09` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Livrable B : reprendre le plan d'EDT-09 sur la vision d'ensemble. **Écrit à la demande de RLufwa avant le visa du chef sur la vision** : le plan suppose donc les propositions des questions 1 à 17 et le dit en tête.

## Plan

[`docs/conception/emploi-du-temps/edt-09-studio-planification.md`](../conception/emploi-du-temps/edt-09-studio-planification.md), au modèle `conception.md`.

## Fait

- Verdict dans le navigateur (module partagé `shared/planning/verdict/`, jeu de données de la semaine, test de parité avec `validerAffectation`) ; le brouillon le calculait au serveur.
- Droits et portée d'ADM-01 (rôle 9), services dans `backend/services/planning/studio/`, routes `/api/studio-planification/*`.
- Raisons de refus : catalogue d'EDT-03, plus de `raisons.js`.
- « À placer » et verrou (RI-57, RI-58), tableau RI-50 à RI-59 règle par règle.
- Appliquer distinct de publier ; format de carte de changement détaillé, partagé avec IAG-02.
- Contrat attendu du moteur décrit ; huit étapes au plus M ; une migration (verrou, E5).

## Vérifié

Relecture seule. **Non fait** : aucune mesure, application non lancée. Le test de parité et le seuil du jeu de données sont des critères, pas des résultats.

## Choix faits sans le chef

| Choix | Pourquoi | Où |
|---|---|---|
| Module d'évaluation dans `shared/planning/verdict/` | `shared/` existe déjà ; évite une dépendance | question 18 |
| Couche clavier sur FullCalendar, repli sur une grille propre | aucune dépendance nouvelle d'abord | question 20 |
| Textes en trois langues dès E2, affichage RTL avec UIX-04 | RI-28 est bloquante | question 22 |
| Écriture du journal : liste fermée de `journalSecurite.js` ou `HistoriqueAffectation` | à trancher en E3 | § 7 |

## Questions

Questions 1 à 17 de la vision, plus 18 à 24 du plan (§ 3). Bloquantes : 1 et 2.

## État laissé

- EDT-09 : plan repris, **à valider** (vision d'abord).

## Reste à faire, dans l'ordre

1. Visa du chef sur la vision, puis sur ce plan.
2. C : MOT-13c sur `etude/mot-13c-contraintes`.
3. D : IAG-02 complété sur `etude/iag-02-assistant-planification`, avec le même format de carte.

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/edt-09-studio-planification
git log --oneline -3
git push origin etude/edt-09-studio-planification   # met à jour la PR #381
```

Le plan se valide dans `docs/conception/emploi-du-temps/edt-09-studio-planification.md` ; la migration du verrou demande un numéro au coordinateur, pas avant le code.

## Prompt de reprise

```text
Tu reprends la mission de RLufwa. Lis AGENTS.md, docs/plan/missions/rlufwa.md, la vision
docs/conception/emploi-du-temps/studio-planification.md et le plan edt-09-studio-planification.md,
puis les réponses du chef. Écris C (MOT-13c) puis D (IAG-02), commits en local, pas de push, pas de suivi.md.
```
