# Session du 2026-12-29 · QUA · `doc/qua-skills-obligatoires`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session de coordination |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\qua-skills-obligatoires` |
| Dernier commit | celui qui porte cette fiche |

## Objectif de la session

Demande du chef du 29 décembre : une règle pour que les agents utilisent les skills à chaque fois, avec un contrôle ; `unslop` vaut pour tout ce qu'on écrit, code compris.

## Plan

Plan court. Constat : sur 7 jours, 7 sessions de code sur 15 ont lancé un skill, et 4 sessions d'écran sur 12 un skill d'interface. Les consignes existaient, dispersées et sans contrôle. Une seule règle les réunit. Un script la contrôle dans la CI, et la relecture vérifie que les skills ont vraiment servi.

## Fait

- `AGENTS.md` : section « Les skills, à chaque session ».
- Modèle de fiche : section « Skills appliqués ».
- Skill `relecture-branche` : contrôle 15.
- Modèle de PR : la case de la fiche cite les skills.
- `scripts/verifier-skills.mjs` et ses tests : skills attendus d'après les fichiers touchés. Rappel avant chaque commit, contrôle bloquant dans « Scripts d'exploitation ».
- Limites : une PR sans fiche reçoit un avertissement ; le script voit qu'un skill est cité, la relecture juge s'il a servi. Les fiches d'avant le 30 décembre ne sont pas contrôlées.

## Skills appliqués

- `unslop` : phrases raccourcies dans la règle, un seul mot par chose dans le script.
- Aucun écran, aucune route, aucune donnée personnelle : les autres ne servaient pas.

## Vérifié

- Tests du script : 14 sur 14. `verifier-neutre` et `verifier-sensible` : verts.
- Essai sur des branches ouvertes : skills attendus justes, fiches anciennes laissées de côté.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| — | aucune | | |

## État laissé

- `suivi.md` : rien à changer. Décision du chef du 29 décembre à reporter dans `decisions.md` par le coordinateur.

## Reste à faire, dans l'ordre

1. Fusion, puis chaque branche ouverte reçoit la règle en réunissant `main`.
2. Réinstaller le crochet sur chaque poste : `sh scripts/hooks/installer.sh`.

## Prompt de reprise

```text
Rien à reprendre : la règle est écrite. Pour la modifier, partir de AGENTS.md, « Les skills, à chaque session ».
```
