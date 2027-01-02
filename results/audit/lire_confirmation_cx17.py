"""Lecture de la confirmation de CX-17 (coordinateur) : critères du § 1 septies, intervalles sans seuil."""

import json
import sys
from random import Random
from statistics import median


def lire(chemin):
    blocs = {}
    for ligne in open(chemin, encoding="utf-8"):
        r = json.loads(ligne)
        blocs.setdefault(r["scenario"], {}).setdefault(r["repetition"], {})[r["variante"]] = r
    return blocs


def debit(r, mesure):
    return r["coups"] / r["secondes"] if mesure == "coups/s" else r["debit"]


def rapports(blocs, mesure):
    m = {v: [debit(b[v], mesure) for b in blocs] for v in ("base", "sans", "1", "8") if v in blocs[0]}
    return {"sans/base, médianes": median(m["sans"]) / median(m["base"]),
            "sans/base, appariée": median(s / b for s, b in zip(m["sans"], m["base"])),
            "8 dates / 1": median(m["8"]) / median(m["1"]),
            "1 date / sans (hors critère)": median(m["1"]) / median(m["sans"])}


def main(chemin):
    tenu = True
    for scenario, par_rep in lire(chemin).items():
        blocs = [{str(v): r for v, r in b.items()} for _, b in sorted(par_rep.items())]
        assert len(blocs) == 15 and all(len(b) == 4 for b in blocs), (scenario, len(blocs))
        assert all(b["base"]["empreinte"] == b["sans"]["empreinte"] for b in blocs), scenario
        hasard = Random(1)
        for mesure in ("éval./s", "coups/s"):
            ref = rapports(blocs, mesure)
            tirages = [rapports(hasard.choices(blocs, k=15), mesure) for _ in range(10_000)]
            for nom, valeur in ref.items():
                t = sorted(x[nom] for x in tirages)
                seuil = 0.95 if nom.startswith("sans") else 0.50 if nom.startswith("8") else None
                ok = "" if seuil is None else "tenu" if (valeur >= seuil if seuil == 0.95 else valeur > seuil) else "NON TENU"
                tenu &= ok != "NON TENU"
                print(f"{scenario:20} {mesure:8} {nom:30} {valeur:7.1%} [{t[249]:.1%} ; {t[9749]:.1%}] {ok}")
    print("CX-17", "CONFIRMÉE" if tenu else "NON CONFIRMÉE")


main(sys.argv[1])
