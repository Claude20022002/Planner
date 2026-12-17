"""Micro-instances tirées au sort, optimum énuméré par le vérificateur seul : trois séances, quatre ou cinq créneaux, deux ou trois salles.

    python -m proto.micro <nombre> <solveur>...          (graines 1 à nombre)
    python -m proto.micro 101-160 <solveur>...        (une plage)
Couvrent deux campus et un trajet, séances doubles, distanciel, types, équipements, marge de capacité, vœux, CM et TD, plafonds. L'énumération n'utilise ni le prototype ni les autres oracles.
"""
from __future__ import annotations

import json
import random
import sys
from itertools import product

from bench.adapters.milp_model import profile_instance
from bench.verifier import verify
from bench.verifier.tests.fixtures import documents
from proto.valider import SORTIE, jouer


def tirer(graine: int) -> dict:
    """Graines 1 à 99 : serrées (souvent infaisables) ; 100 et plus : lâches (effectifs, plafonds, indisponibilités relâchés)."""
    h, lache = random.Random(graine), graine >= 100
    n, deux = h.choice((4, 5)), h.random() < 0.6
    creneaux = []
    for i in range(1, n + 1):
        jour, rang = (1, i) if i <= 3 else (2, i - 3)
        debut = 480 + 90 * (rang - 1) + (30 * (rang - 1) if h.random() < 0.3 else 0)
        creneaux.append({"id": 10 + i, "jour": jour, "debut": debut, "fin": debut + 60, "rang": rang, "regime": "initiale", "suivantId": None, "finAvecSuivant": None})
    for a, b in zip(creneaux, creneaux[1:]):
        if a["jour"] == b["jour"] and b["debut"] - a["fin"] <= 30 and h.random() < 0.8:
            a.update(suivantId=b["id"], finAvecSuivant=b["fin"])
    salles = [{"id": 20 + i, "nom": f"s{i}", "capacite": h.choice((18, 20, 45)), "type": h.choice(("salle", "salle", "labo")), "equipements": ["video"] if h.random() < 0.5 else [],
               "campusId": (1 + i % 2) if deux else 1, **({"tolerance": {"relative_pct": 10, "places": 5}} if h.random() < 0.5 else {})} for i in range(h.choice((2, 3)))]
    lecons = []
    for i in range(3):
        feuilles = sorted(h.sample((1, 2, 3), h.choice((1, 1, 2))))
        lecons.append({"id": f"l{i}", "enseignementId": h.choice((1, 2)), "coursId": h.choice((1, 1, 2)), "type": h.choice(("CM", "TD", "TP")), "regime": "initiale", "longueur": h.choice((1, 1, 2)),
                       "enseignants": [h.choice((1, 2))], "groupes": feuilles, "groupesDirects": feuilles, "feuilles": feuilles, "effectif": h.choice((10, 12, 15, 18) if lache else (15, 17, 19, 20)),
                       "typeSalleRequis": "labo" if h.random() < (0 if lache else 0.15) else None, "equipementsRequis": ["video"] if h.random() < (0.05 if lache else 0.2) else [], "distanciel": h.random() < 0.15, "epinglee": False})
    voeux = [{"enseignantId": t, "creneauId": c["id"], "type": h.choice(("EVITER", "EVITER", "PREFERE", "PREFERE") if lache else ("INDISPONIBLE", "EVITER", "EVITER", "PREFERE", "PREFERE"))} for t in (1, 2) for c in creneaux if h.random() < 0.35]
    probleme = {"creneaux": creneaux, "salles": salles, "voeux": voeux, "ressources": [{"nature": "GROUPE", "id": g} for g in (1, 2, 3)] + [{"nature": "ENSEIGNANT", "id": t} for t in (1, 2)],
                "parametres": {"maxMinutesJourGroupe": h.choice((240, 480) if lache else (120, 240, 480)), "maxMinutesJourEnseignant": h.choice((240, 480) if lache else (120, 480)), "trajetDefautMinutes": h.choice((0, 25, 45)), "trajets": {}},
                "lecons": lecons, "poidsDesRegles": {}}
    instance, _ = documents(probleme, [])
    instance["meta"]["scenario"] = "micro"
    return instance


def optimum(instance: dict, profil: str) -> int | None:
    """Énumération complète, jugée par le vérificateur."""
    vue = profile_instance(instance, profil)
    p, meilleur = vue["problem"], None
    choix = list(product([c["id"] for c in p["creneaux"]], [r["id"] for r in p["salles"]] + [None]))
    for essai in product(choix, repeat=len(p["lecons"])):
        solution = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": "enum",
                    "assignments": [{"lesson_id": x["id"], "slot_id": s, "room_id": r} for x, (s, r) in zip(p["lecons"], essai)]}
        rapport = verify(vue, solution)
        if rapport["feasible"] and (meilleur is None or rapport["objective"] < meilleur):
            meilleur = rapport["objective"]
    return meilleur


def main() -> int:
    debut, _, fin = sys.argv[1].rpartition("-")
    solveurs, lignes = sys.argv[2:], []
    for graine in range(int(debut or 1), int(fin) + 1):
        instance, profil = tirer(graine), "full" if graine % 2 else "core"
        attendu = optimum(instance, profil)
        for solveur in solveurs:
            ligne = jouer(f"tirage-{graine}", instance, profil, solveur, 30)
            ligne.update(campagne="tirages", optimum_enumere=attendu,
                         accord=ligne["ecart"] is None and ligne["statut"] == ("infeasible" if attendu is None else "optimal") and ligne["objectif"] == attendu)
            lignes.append(ligne)
            if not ligne["accord"]:
                print(json.dumps(ligne, ensure_ascii=False), flush=True)
    with SORTIE.open("a", encoding="utf8", newline="\n") as sortie:
        for ligne in lignes:
            sortie.write(json.dumps(ligne, ensure_ascii=False) + "\n")
    print(len(lignes), "exécutions ;", sum(not x["accord"] for x in lignes), "désaccord(s) ;", sum(x["optimum_enumere"] is None for x in lignes) // len(solveurs), "infaisable(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
