# MOT-14 · État des tâches déléguées

Tenu par l'agent principal. Un « fait » n'est écrit qu'après que l'agent principal a relancé lui-même les tests d'acceptation.

| Id | Agent | État | Branche | Bloquants |
|---|---|---|---|---|
| CX-01 | Codex | confiée (R0) | `etude/mot-14-generateur` | — |
| CX-02 | Codex | confiée (R0) | `etude/mot-14-verificateur` | — |
| CX-03 | Codex | confiée (R0) | `etude/mot-14-adaptateurs` | CX-01, CX-02 |
| CU-01 | agent de Cursor | confiée (R0) | `etude/mot-14-tableau` | quota : dans l'éditeur seulement |
| CU-02 | agent de Cursor | confiée (R0) | `etude/mot-14-tableau` | CU-01, `docs/PROTOCOL.md` figé |
