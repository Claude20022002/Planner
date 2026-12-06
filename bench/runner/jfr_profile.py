"""Profil du solveur par Java Flight Recorder : échantillons par méthode pendant une résolution.

    python -m bench.runner.jfr_profile <probleme.json> <secondes> <sortie.json> [chemin de jfr]
"""
from __future__ import annotations

import collections
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import time

from bench.adapters.timefold.service import SolverService

JFR = r"C:\Program Files\Java\jdk-23\bin\jfr.exe"
GROUPS = [("règles du projet", r"ma\.hestim\.solver\.contraintes"), ("domaine (Lecon, Creneau…)", r"ma\.hestim\.solver\.domain"),
          ("moteur de règles Timefold", r"ai\.timefold\.solver\.core\.impl\.(bavet|score)"), ("recherche Timefold", r"ai\.timefold"),
          ("collections Java", r"java\.util")]


def main() -> int:
    problem = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf8"))
    seconds, jfr = int(sys.argv[2]), sys.argv[4] if len(sys.argv) > 4 else JFR
    options = f"-XX:MaxRAMPercentage=75 -XX:StartFlightRecording=duration={seconds + 12}s,filename=/tmp/p.jfr,settings=profile"
    with SolverService(java_opts=options) as service, tempfile.TemporaryDirectory() as folder:
        started = time.perf_counter()
        service.solve(problem, seconds)
        time.sleep(max(0.0, seconds + 20 - (time.perf_counter() - started)))
        target = pathlib.Path(folder) / "p.jfr"
        subprocess.run(["docker", "cp", f"{service.name}:/tmp/p.jfr", str(target)], check=True, capture_output=True)
        text = subprocess.run([jfr, "print", "--events", "jdk.ExecutionSample", "--stack-depth", "40", str(target)],
                              capture_output=True, text=True, encoding="utf8", errors="replace").stdout
        gc = subprocess.run([jfr, "summary", str(target)], capture_output=True, text=True, errors="replace").stdout
    top, inclusive, groups, total = collections.Counter(), collections.Counter(), collections.Counter(), 0
    for event in text.split("jdk.ExecutionSample")[1:]:
        frames = re.findall(r"^\s+([\w.$<>]+)\(.*?line: (\d+)", event, re.M)
        if not frames or not any("timefold" in f or "hestim" in f for f, _ in frames):
            continue
        total += 1
        top[frames[0][0]] += 1
        for name in {f for f, _ in frames if f.startswith("ma.hestim")}:
            inclusive[name] += 1
        first = next((f for f, _ in frames if f.startswith(("ma.hestim", "ai.timefold"))), frames[0][0])
        groups[next((label for label, pattern in GROUPS if re.match(pattern, first)), "autre")] += 1
    share = lambda counter, n: [[k, round(100 * v / max(1, total), 1)] for k, v in counter.most_common(n)]  # noqa: E731
    result = {"echantillons": total, "par_groupe_pct": share(groups, 6), "feuilles_pct": share(top, 15), "inclus_projet_pct": share(inclusive, 25)}
    pathlib.Path(sys.argv[3]).write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps(result, ensure_ascii=True, indent=0)[:5000], len(gc))
    return 0


if __name__ == "__main__":
    sys.exit(main())
