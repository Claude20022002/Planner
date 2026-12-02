# MOT-14 · État des tâches déléguées

Tenu par l'agent principal. Un « fait » n'est écrit qu'après que l'agent principal a relancé lui-même les tests d'acceptation.

| Id | Agent | État | Branche | Bloquants |
|---|---|---|---|---|
| CX-01 | Codex | importée (`30cbba4b`), tests relancés : 8 sur 8 ; **à corriger** (CX-01b : types, hiérarchie, 2 campus) | `etude/mot-14-generateur` | — |
| CX-02 | Codex | **faite** (`0dcb0a49`) : 12 tests relancés, 0 écart sur 100 confrontations au solveur corrigé | `etude/mot-14-verificateur` | — |
| CX-03 | Codex | importée (`0654b100`), 11 tests relancés ; **à corriger** (CX-03b : CP-SAT trop faible pour servir de borne) | `etude/mot-14-adaptateurs` | CX-01b |
| CU-01 | agent de Cursor | confiée (R0) | `etude/mot-14-tableau` | quota : dans l'éditeur seulement |
| CU-02 | agent de Cursor | confiée (R0) | `etude/mot-14-tableau` | CU-01, `docs/PROTOCOL.md` figé |
