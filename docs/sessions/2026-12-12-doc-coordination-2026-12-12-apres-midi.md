# Session du 2026-12-12 · coordination (après-midi) · `doc/coordination-2026-12-12-apres-midi`

| | |
|---|---|
| Fait par | le coordinateur |
| Chantier | coordination (mobile d'abord, MOB-13) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-12-apres-midi` |
| Dernier commit | voir `git log -1` sur la branche |

## Objectif de la session

Relire #504, #505 et les étapes 1 à 3 de la version C ; inscrire les décisions du chef sur le studio, l'autonomie de RLufwa, le code moderne et les tickets ; relancer Codex.

## Fait

- **#504 et #505 relues : à corriger** (huit et cinq points, en commentaire). Version C, étapes 1 à 3 : acceptées.
- **Studio** : ce que le chef veut voir, décrit avec nos mots dans la [mission de RLufwa](../plan/missions/iag-02-edt-09-planification-assistee.md), d'après 50 captures qui restent hors du dépôt.
- **RLufwa** : [mission de contribution continue](../plan/missions/rlufwa-contribution-continue.md), avec son prompt.
- **[Code moderne et sécurité](../plan/code-moderne.md)**, cité par `AGENTS.md` (point 8) ; télémétrie de l'outil de Google coupée (`.mwgrc`).
- **RES-01** (tickets) : [plan court](../conception/ressources/res-01-tickets.md), à viser.
- **Codex** lancé à 13 h 57 : G6-9, puis `lienNatif`, puis le plan du délai de lecture.
- **#391** : le commit `dff019b9` relu, bon.

## Vérifié

- Serveur de la version C démarré sur la base de démo : schéma à jour, réponse sur l'adresse du Wi-Fi ; arrêté ensuite.
- L'outil de Google répond en version 1.0.4.
- **Non vérifié** : l'application sur un téléphone ; le site web depuis le dossier de la version C (ses dépendances ne sont pas installées) ; les suites de #391 après `dff019b9`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Report « plus tard » quand aucun créneau sans conflit n'existe | permis dans ce seul cas, avec une date limite | à porter dans le plan d'EDT-09 |
| 2 | RES-01 : rôle « service technique », étudiants, calendrier | voir le plan, § 6 | au chef |
| 3 | `mobile/__tests__/barre-onglets.test.js` modifié par un auteur inconnu dans le dossier de la version C | revenir à la version commitée : le test ajouté est un double et ne se lit pas | au chef |
| 4 | Dépôt privé : `main` sans protection, minutes de CI comptées | le savoir avant d'ouvrir la contribution continue ; protéger `main` si l'offre GitHub change | au chef |

## État laissé

- MOB-12 → en cours, lots 3 à 5 à relire. EDT-02a → PR ouverte, à envoyer. IAG-02, EDT-09 → à corriger. RES-01 → plan à viser.

## Reste à faire, dans l'ordre

1. Relire les lots 3 à 5 de la version C, puis les lots 6 à 9 ; l'échelle du mobile au lot 12.
2. Rapport de Codex : G6-9, `lienNatif`, plan du délai de lecture (au chef).
3. #391 : CI après l'envoi par le chef, fusion ; puis EDT-03.
4. #504 et #505 corrigées : relire, porter au chef.
5. #437 après sa correction : relire, porter au chef (droits). Puis la pile ADM-01.
6. Plan d'ADM-03b, visa de MOT-13c.

## Commandes pour le chef de projet

Aucune pour cette branche : le coordinateur la pousse et ouvre sa PR. Envoi de #391, depuis son dossier : `git push`.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, docs/plan/suivi.md (l'état en tête) et docs/sessions/2026-12-12-doc-coordination-2026-12-12-apres-midi.md, puis applique le skill coordination. Commence par les boîtes et le journal de Codex, puis relis les lots 3 à 5 de la version C (dossier mob-ab-c). Cap du chef : finir la version C, puis la planification avec l'IA.
```
