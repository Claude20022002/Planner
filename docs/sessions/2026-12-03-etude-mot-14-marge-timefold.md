# Session du 2026-12-03 · MOT-14 · `etude/mot-14-marge-timefold`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), agent principal de MOT-14 |
| Dossier de travail | `..\travaux-planner\mot-14-marge-timefold` (depuis `fix/mot-14-score-stable`) |
| Plan | `docs/PARAMETER_CATALOG.md` § D et contrat v1.2 § 3.6 (`etude/mot-14-banc-solveur`), validés par le chef le 3 déc. (valeurs, coûts, passe finale, périmètre) |
| Statut | **essai mesuré, sans fusion** : le déploiement et la saisie refusent encore les dépassements (plan à part, avec migration) |

**Fait** : `Salle.tolerance`, `hard_cap`, `Tolerance`, règle dure sur la limite, règle souple « Places en trop » (coût fixe, hors `poidsDesRegles`), `MargeFinale` (créneaux figés, plus gros effectif d'abord, même
campus), refus 400 des champs hors bornes, `depassements` dans la réponse. Image locale `planner-solver:mot-14-marge`.

**Vérifié** : 66 tests Java (60 existants, 6 nouveaux). Noté contre le noyau (`etude/mot-14-marge-noyau`, `bench/runner/margin_cross.py`) : même coût et mêmes dépassements sur 5 plannings.

**Limites** : la passe finale n'est pas un couplage optimal, elle déplace leçon par leçon ; mesures avant/après après CX-12 (vérificateur v1.2). `violations` de la réponse peut nommer la règle nouvelle : Planner ne la connaît pas.

## Prompt de reprise

```text
Lis AGENTS.md, puis docs/PARAMETER_CATALOG.md § D (etude/mot-14-banc-solveur). Branche etude/mot-14-marge-timefold, jamais fusionnée sans décision du chef.
Reste : mesurer avant/après avec le vérificateur v1.2 (CX-12), puis le plan du déploiement et de la saisie.
```
