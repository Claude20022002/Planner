"""Appel des validateurs officiels des jeux publics et lecture de leur verdict (MOT-16, plan § 4 et § 8).

ITC 2007 : `validator.cc` d'Udine, compilé chez nous hors du dépôt (`g++ -O2 -o validator validator.cc`), lancé en
`validator UD2 <instance.ectt> <solution>`. Le validateur n'est jamais copié dans le dépôt ni publié par nous.
`confronter_udine` compare son verdict, composante par composante, au coût d'`itc_cost` : 0 écart exigé (plan § 8).
    python -m bench.public.validateurs <validator> <instance.ectt> <solution>
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

# Nom de chaque coût souple dans la sortie du validateur → clé d'itc_cost
COMPOSANTES_UDINE = {"RoomCapacity": "capacity", "MinWorkingDays": "min_days", "IsolatedLectures": "isolated", "RoomStability": "stability"}


def lire_udine(sortie: str) -> dict:
    """Verdict du validateur d'Udine lu dans sa sortie : violations dures, coûts souples, total, avertissements."""
    total = re.search(r"Total Cost = (\d+)", sortie)
    if total is None:
        raise ValueError("sortie du validateur d'Udine sans « Total Cost »")
    dures = {nom: int(n) for nom, n in re.findall(r"Violations of (\w+) \(hard\) : (\d+)", sortie)}
    couts = {COMPOSANTES_UDINE.get(nom, nom): int(n) for nom, n in re.findall(r"Cost of (\w+) \(soft\) : (\d+)", sortie)}
    avertissements = re.search(r"There are (\d+) warnings", sortie)
    return {"faisable": not any(dures.values()), "dures": dures, "couts": couts, "total": int(total.group(1)),
            "avertissements": int(avertissements.group(1)) if avertissements else 0}


def valider_udine(commande: list[str], instance, solution: str, formulation: str = "UD2", delai: int = 120) -> dict:
    """Lance le validateur (`commande` = chemin du programme, éventuellement précédé d'un interprète) sur une solution en texte."""
    with tempfile.TemporaryDirectory(prefix="mot16-udine-") as dossier:
        fichier = Path(dossier) / "solution.sol"
        fichier.write_text(solution, encoding="utf-8")
        fini = subprocess.run([*commande, formulation, str(instance), str(fichier)], capture_output=True, text=True, timeout=delai)
    if fini.returncode != 0:
        raise RuntimeError(f"validateur d'Udine en échec (code {fini.returncode}) : {fini.stderr.strip()}")
    return lire_udine(fini.stdout)


def confronter_udine(verdict: dict, cout: dict) -> list[str]:
    """Écarts entre le validateur et `itc_cost` ; une liste vide veut dire accord complet (et aucune violation dure)."""
    ecarts = [f"{nom} : {n} violation(s) dure(s)" for nom, n in verdict["dures"].items() if n]
    ecarts += [f"{cle} : validateur {verdict['couts'].get(cle)}, itc_cost {cout[cle]}" for cle in COMPOSANTES_UDINE.values()
               if verdict["couts"].get(cle) != cout[cle]]
    if verdict["total"] != cout["total"]:
        ecarts.append(f"total : validateur {verdict['total']}, itc_cost {cout['total']}")
    return ecarts


if __name__ == "__main__":
    programme, instance, solution = sys.argv[1:4]
    print(json.dumps(valider_udine([programme], instance, Path(solution).read_text(encoding="utf-8")), ensure_ascii=False, indent=1))
