"""Analyse de la campagne des départs : faisabilité, coût, règles de choix rejouées sur les courbes, bruit.

    python -m bench.analysis.starts results/raw/starts.serveur-1.jsonl design
Une règle se choisit sur `design` ; `confirm` ne se lit qu'une fois la règle écrite dans docs/. Aucun échec n'est écarté.
"""
from __future__ import annotations

import json
import math
import pathlib
import statistics
import sys
from collections import defaultdict

from scipy.stats import wilcoxon

STRATEGIES = ("alone", "exact", "kernel_start", "kernel")
BUDGET = 60


def family(spec: str) -> str:
    return "supérieur privé" if spec.startswith("private") else ("réelles ITC-2007" if spec.startswith("comp") else "synthétiques")


def read(path: str, label: str) -> dict:
    """{(spec, graine): {stratégie: ligne}} pour un jeu."""
    cells = defaultdict(dict)
    for line in pathlib.Path(path).read_text(encoding="utf8").splitlines():
        row = json.loads(line)
        if row["set"] == label:
            cells[row["spec"], row["seed"]][row["strategy"]] = row
    return {k: v for k, v in cells.items() if len(v) == len(STRATEGIES)}


def at(row: dict, moment: float) -> float:
    """Meilleur coût connu à cet instant (infini si rien)."""
    values = [c for t, c in row["curve"] if t <= moment]
    return min(values) if values else math.inf


def final(row: dict) -> float:
    return row["objective"] if row["status"] == "feasible" and row["objective"] is not None else math.inf


def rules(cell: dict) -> dict:
    """Coût de chaque règle à budget égal. attendre-t : Timefold jusqu'à t ; toujours rien ? on repart du planning valide pour le reste."""
    out = {s: final(cell[s]) for s in STRATEGIES}
    for wait in (5, 15):
        early = at(cell["alone"], wait)
        out[f"attendre-{wait}"] = final(cell["alone"]) if early < math.inf else at(cell["exact"], BUDGET - wait)
    out["les deux départs (deux fils)"] = min(out["alone"], out["exact"])
    return out


def summary(cells: dict) -> list[str]:
    lines = []
    for name in ("supérieur privé", "réelles ITC-2007", "synthétiques", "toutes"):
        chosen = [rules(c) for (spec, _), c in cells.items() if name in (family(spec), "toutes")]
        if not chosen:
            continue
        lines += [f"\n### {name} ({len(chosen)} instances)\n", "| Règle | Résolues | Médiane de C / meilleur | Pire | Gagne ou égale |", "|---|---:|---:|---:|---:|"]
        best = [min(r.values()) for r in chosen]
        solvable = [i for i, b in enumerate(best) if b < math.inf]
        for rule in chosen[0]:
            solved = [i for i in solvable if chosen[i][rule] < math.inf]
            ratios = sorted(chosen[i][rule] / max(best[i], 1) for i in solved)
            wins = sum(chosen[i][rule] <= best[i] for i in solved)
            mid = f"{statistics.median(ratios):.2f}" if ratios else "—"
            lines.append(f"| {rule} | {len(solved)}/{len(solvable)} | {mid} | {f'{ratios[-1]:.2f}' if ratios else '—'} | {wins} |")
    return lines


def tests(cells: dict) -> list[str]:
    """Wilcoxon apparié du noyau contre chaque stratégie, échecs comptés comme pire que tout ; delta de Cliff apparié (signe)."""
    lines = ["\n### Noyau contre les autres (toutes les instances)\n", "| Contre | Mieux | Égal | Moins bien | p (Wilcoxon, log du rapport) |", "|---|---:|---:|---:|---:|"]
    for other in STRATEGIES[:-1]:
        pairs = [(final(c["kernel"]), final(c[other])) for c in cells.values()]
        pairs = [p for p in pairs if min(p) < math.inf]
        better, equal = sum(a < b for a, b in pairs), sum(a == b for a, b in pairs)
        logs = [math.log(max(a, 1)) - math.log(max(b, 1)) if max(a, b) < math.inf else (-9 if a < b else 9) for a, b in pairs]
        p = wilcoxon(logs).pvalue if any(logs) else 1.0
        lines.append(f"| {other} | {better} | {equal} | {len(pairs) - better - equal} | {p:.2g} |")
    return lines


def noise(path: str) -> list[str]:
    """Dispersion à l'identique : répétitions 1 (design) à 5 (noise)."""
    groups = defaultdict(list)
    for line in pathlib.Path(path).read_text(encoding="utf8").splitlines():
        row = json.loads(line)
        groups[row["spec"], row["seed"], row["strategy"]].append(row)
    lines = ["\n### Bruit (répétitions ; Timefold a une graine fixe, le noyau une graine par répétition)\n", "| Instance | Stratégie | n | Résolues | Médiane C | Étendue / médiane |",
             "|---|---|---:|---:|---:|---:|"]
    for (spec, seed, strategy), rows in sorted(groups.items()):
        if len(rows) < 3:
            continue
        values = [final(r) for r in rows if final(r) < math.inf]
        mid = statistics.median(values) if values else None
        spread = f"{(max(values) - min(values)) / mid:.1%}" if mid else "—"
        lines.append(f"| {spec} | {strategy} | {len(rows)} | {len(values)} | {mid if mid is not None else '—'} | {spread} |")
    return lines


def main() -> int:
    path, label = sys.argv[1], sys.argv[2]
    cells = read(path, label)
    invalid = [r for c in cells.values() for r in c.values() if r["invalid"]]
    errors = [r for c in cells.values() for r in c.values() if r["error"]]
    text = [f"Jeu `{label}` : {len(cells)} instances, {len(invalid)} exécution(s) invalide(s), {len(errors)} erreur(s)."]
    text += summary(cells) + tests(cells) + (noise(path) if label == "design" else [])
    print("\n".join(text))
    return 0


if __name__ == "__main__":
    sys.exit(main())
