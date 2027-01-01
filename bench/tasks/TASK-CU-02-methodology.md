# TASK-CU-02 — Page méthodologie

| | |
|---|---|
| Objectif | Expliquer comment lire chaque graphique, et ce que veulent dire gap, P95 et PAR10 |
| Agent | agent de Cursor (dans l'éditeur) |
| Branche, dossier | `etude/mot-14-tableau`, `..\travaux-planner\mot-14-tableau` |
| Contrat | [BENCHMARK_CONTRACT.md](../BENCHMARK_CONTRACT.md) v1.0, § 4 à § 6 |
| Dépend de | CU-01, et `docs/PROTOCOL.md` figé (l'agent principal prévient). Avant cela : structure et données factices |
| Fichiers permis | `dashboard/**`, `docs/sessions/<fiche>` |
| Fichiers interdits | tout le reste |

## Ce qu'il faut construire

1. `dashboard/methodologie.html`, générée par `dashboard/outils/methodologie.mjs` depuis `docs/PROTOCOL.md` (titres et paragraphes) et depuis
   `definitions`, `protocol`, `environment` de `summary.v1`. Mise en forme commune au tableau de bord.
2. Pour chaque vue : ce qu'on voit, comment le lire, ce qu'il ne faut **pas** en conclure (par exemple : un gap nul sans borne ne prouve rien).
3. Les limites de l'étude, lues du protocole, en bonne place, pas en note.
4. **Aucun chiffre en dur** : tout vient de `summary.json` ou du protocole ; une valeur absente s'affiche « — ».

## Acceptation

- `node --test dashboard/tests/` vert, dont un test qui change une valeur du résumé et la retrouve dans la page régénérée, et un test qui
  échoue si un nombre de résultat est écrit dans le gabarit.
- La page s'ouvre hors ligne, clair et sombre.

## Rapport

Boîte `sortie\` : commits, chiffres, captures, questions.
