"""Analyse de la campagne `improve` selon les critères écrits avant la mesure (docs/REFERENCE_SOLVERS_STUDY.md, § 1 quater).

    python -m bench.analysis.improve results/raw/improve.serveur-1.jsonl
"""
from __future__ import annotations

import json
import math
import pathlib
import statistics
import sys
from collections import defaultdict

from scipy.stats import wilcoxon

from bench.analysis.starts import family

DEFAULT, OTHERS = "filtre", ("base", "etalonnage", "descente", "guide", "kempe")


def cost(row: dict) -> float:
    return row["objective"] if row["status"] == "feasible" and not row["invalid"] else math.inf


def ratios(pairs: list) -> list[float]:
    return [a / max(b, 1) for a, b in pairs if max(a, b) < math.inf]


def holm(values: dict) -> dict:
    """p ajustées de Holm."""
    out, worst = {}, 0.0
    for rank, (name, p) in enumerate(sorted(values.items(), key=lambda x: x[1])):
        worst = max(worst, min(1.0, p * (len(values) - rank)))
        out[name] = worst
    return out


def ablation(rows: list[dict]) -> list[str]:
    cells = defaultdict(dict)
    for row in rows:
        cells[row["spec"], row["seed"], row["run"]][row["variant"]] = row
    expected = {r["variant"] for r in rows}
    cells = {k: v for k, v in cells.items() if set(v) == expected}
    lines = [f"\n### Stratégies de CX-10 contre `{DEFAULT}` ({len(cells)} couples)\n",
             "| Stratégie | Résolues | Médiane C / filtre | Pire famille (médiane) | p (Holm) | Remplace ? |", "|---|---:|---:|---|---:|---|"]
    others = tuple(v for v in OTHERS if any(v in c for c in cells.values()))
    data, raw = {}, {}
    for name in others:
        pairs = [(cost(c[name]), cost(c[DEFAULT])) for c in cells.values()]
        families = defaultdict(list)
        for (spec, _, _), c in cells.items():
            families[family(spec)].extend(ratios([(cost(c[name]), cost(c[DEFAULT]))]))
        logs = [math.log(max(a, 1)) - math.log(max(b, 1)) if max(a, b) < math.inf else (0 if a == b else -9 if a < b else 9) for a, b in pairs]
        raw[name] = wilcoxon(logs).pvalue if any(logs) else 1.0
        worst = max(((statistics.median(v), f) for f, v in families.items() if v), default=(math.inf, "—"))
        data[name] = (pairs, statistics.median(ratios(pairs)) if ratios(pairs) else math.inf, worst)
    invalid = {name: sum(c[name]["invalid"] for c in cells.values()) for name in others}
    lost = {name: sum(cost(c[name]) == math.inf and cost(c[DEFAULT]) < math.inf for c in cells.values()) for name in others}
    for name, p in holm(raw).items():
        pairs, middle, worst = data[name]
        good = invalid[name] == 0 and lost[name] == 0 and middle <= 0.98 and p < 0.05 and worst[0] <= 1.02
        lines.append(f"| {name} | {sum(a < math.inf for a, _ in pairs)}/{len(pairs)} | {middle:.3f} | {worst[1]} {worst[0]:.3f} | {p:.2g} | {'oui' if good else 'non'} |")
    lines.append(f"\nRésolues par `{DEFAULT}` : {sum(cost(c[DEFAULT]) < math.inf for c in cells.values())}/{len(cells)}.")
    return lines


def margin(rows: list[dict]) -> list[str]:
    cells = defaultdict(dict)
    for row in rows:
        cells[row["factor"], row["spec"], row["seed"], row["run"]][row["margin"]] = row
    lines = ["\n### Marge de capacité\n", "| Places | Couples | Résolues sans | Résolues avec | Gagnées | Perdues | Médiane C avec / sans | Évitables | Pire dépassement | Invalides |",
             "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    for factor in sorted({k[0] for k in cells}, reverse=True):
        pairs = [c for k, c in cells.items() if k[0] == factor and len(c) == 2]
        without, with_ = [cost(c[False]) for c in pairs], [cost(c[True]) for c in pairs]
        values = ratios(list(zip(with_, without)))
        ok = [c[True] for c in pairs if cost(c[True]) < math.inf]
        lines.append(f"| × {factor} | {len(pairs)} | {sum(x < math.inf for x in without)} | {sum(x < math.inf for x in with_)} | "
                     f"{sum(a < math.inf <= b for a, b in zip(with_, without))} | {sum(b < math.inf <= a for a, b in zip(with_, without))} | "
                     f"{statistics.median(values) if values else math.nan:.3f} | {sum(r['avoidable'] for r in ok)} | {max((r['worst_pct'] for r in ok), default=0)} % | "
                     f"{sum(c[m]['invalid'] for c in pairs for m in (False, True))} |")
    return lines


def main() -> int:
    rows = [json.loads(x) for x in pathlib.Path(sys.argv[1]).read_text(encoding="utf8").splitlines()]
    print(f"{len(rows)} calculs, {sum(r['invalid'] for r in rows)} invalide(s), {sum(bool(r['error']) and r['status'] == 'error' for r in rows)} erreur(s).")
    print("\n".join(ablation([r for r in rows if r["set"] == "ablation"]) + margin([r for r in rows if r["set"] == "margin"])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
