"""Confirmation de CX-17 (coordinateur) : 15 blocs base, sans, 1 et 8 dates, à budget fixe ; puis profils JFR à part."""

import json
import sys
from pathlib import Path
from subprocess import run

from bench.kernel import commande, compiler
from bench.kernel import mesure_calendrier as mc

REPETITIONS, COUPS, COUPS_PROFIL = 15, 3_000_000, 20_000_000


def main(instances, base, dossier):
    dossier.mkdir()
    classes = compiler().name
    with (dossier / "mesures.jsonl").open("x", encoding="utf-8") as sortie:
        for scenario in mc.SCENARIOS:
            instance = json.loads((instances / f"{scenario}-{mc.GRAINE}.json").read_text(encoding="utf-8-sig"))
            entrees = mc.preparer(instance, dossier, scenario)
            for r in range(REPETITIONS):
                paires = [("base", 0, base), ("sans", 0, classes)], [(1, 1, classes), (8, 8, classes)]
                # Quatre ordres en rotation ; base et sans restent voisins dans le temps.
                if r % 2:
                    paires = [p[::-1] for p in paires]
                if r % 4 >= 2:
                    paires = paires[::-1]
                emp = set()
                for nom, entree, cl in (x for p in paires for x in p):
                    m = mc.mesurer(*entrees[entree], COUPS, cl)
                    if nom in ("base", "sans"):
                        emp.add(m["empreinte"])
                    sortie.write(json.dumps(dict(scenario=scenario, variante=nom, repetition=r, **m)) + "\n")
                    sortie.flush()
                assert len(emp) == 1, (scenario, r)
                print(scenario, r + 1, flush=True)
            for nom, entree, cl in (("base", 0, base), ("sans", 0, classes), ("1", 1, classes)):
                jfr = dossier / f"{scenario}-{nom}.jfr"
                cmd = commande(entrees[entree][0], "--moves", COUPS_PROFIL, "--seed", mc.GRAINE, "--stats")
                cmd[cmd.index("-cp") + 1] = str(cl)
                cmd.insert(1, f"-XX:StartFlightRecording=filename={jfr},settings=profile")
                run(cmd, check=True, capture_output=True, timeout=600)
                print("profil", jfr.name, flush=True)


main(*map(Path, sys.argv[1:4]))
