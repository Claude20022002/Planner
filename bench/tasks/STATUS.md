# MOT-14 · État des tâches déléguées

Tenu par l'agent principal. Un « fait » n'est écrit qu'après que l'agent principal a relancé lui-même les tests d'acceptation.

| Id | Agent | État | Branche | Bloquants |
|---|---|---|---|---|
| CX-01, CX-01b | Codex | **faite** (`9f081809`) : tests relancés, 60 confrontations sans écart | `etude/mot-14-generateur` | — |
| CX-02 | Codex | **faite** (`0dcb0a49`) : 12 tests relancés, 0 écart sur 100 confrontations au solveur corrigé | `etude/mot-14-verificateur` | — |
| CX-03, CX-03b | Codex | **faite** (`57950f58`) : tests relancés (43, avec `--basetemp`) ; HiGHS et CBC trop lents au-delà de S1 | `etude/mot-14-adaptateurs` | — |
| CU-01 | agent de Cursor | intégrée (`384d519c`), 14 tests relancés ; **à corriger** (sept points en boîte) | `etude/mot-14-tableau` | — |
| CU-02 | agent de Cursor | confiée (R0) | `etude/mot-14-tableau` | CU-01, `docs/PROTOCOL.md` figé |
| CX-06 | Codex (recherche web) | **en cours** depuis le 3 déc. 0 h 43 | hors du dépôt | — |
