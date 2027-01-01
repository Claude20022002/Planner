"""Traduit une instance.v1 en données JSON du prototype MiniZinc : domaines filtrés, listes de conflits, coûts unitaires.

Écrit d'après le contrat (§ 3) ; n'importe ni le noyau ni les modèles CP-SAT et MILP du banc, pour rester une écriture indépendante. Les coûts de salle suivent le § 3.6.
"""
from __future__ import annotations

from bench.adapters.milp_model import profile_instance
from bench.verifier.inputs import WEIGHTS

HALF_DAY = 1440


class Refus(ValueError):
    """Instance hors du périmètre du prototype, dite clairement."""


class SansValeur(ValueError):
    """Une leçon n'a aucun créneau ou aucune salle recevable : infaisable, prouvé par le domaine."""


def limite(salle: dict) -> tuple[int, int]:
    """(limite, marge) du § 3.6."""
    tolerance, marges = salle.get("tolerance") or {}, []
    if tolerance.get("relative_pct") is not None:
        marges.append(salle["capacite"] * tolerance["relative_pct"] // 100)
    if tolerance.get("places") is not None:
        marges.append(tolerance["places"])
    marge = min(marges, default=0)
    plafond = salle.get("hard_cap")
    return (salle["capacite"] + marge if plafond is None else min(salle["capacite"] + marge, plafond)), marge


def surplus(effectif: int, salle: dict) -> int:
    exces, marge = effectif - salle["capacite"], limite(salle)[1]
    if exces <= 0:
        return 0
    a, b = -(-marge // 3), -(-2 * marge // 3)
    return 2 * min(exces, a) + 6 * max(0, min(exces, b) - a) + 18 * max(0, exces - b)


def preparer(instance: dict, profil: str = "core", drapeaux: dict | None = None) -> tuple[dict, dict]:
    """(données MiniZinc, index pour relire la solution)."""
    p = profile_instance(instance, profil)["problem"]
    if p.get("contraintesDeclarees"):
        raise Refus("contraintes déclarées : module à écrire")
    w = {code: p.get("poidsDesRegles", {}).get(nom, defaut) for code, (nom, defaut) in WEIGHTS.items()}
    creneaux, salles, lecons = p["creneaux"], p["salles"], p["lecons"]
    rang_s = {s["id"]: i for i, s in enumerate(creneaux, 1)}
    campus = {}
    for salle in salles:
        campus.setdefault(salle["campusId"], len(campus) + 1)
    voeux = {}
    for v in p["voeux"]:
        voeux.setdefault((v["type"], v["creneauId"]), set()).add(v["enseignantId"])

    def touche(genre: str, lecon: dict, occ: tuple) -> int:
        return sum(len(voeux.get((genre, s), set()) & set(lecon["enseignants"])) for s in occ)

    parametres = p["parametres"]
    durees = [s["fin"] - s["debut"] for s in creneaux]
    if w["s09_room_change"] and min(durees, default=99) <= 30:
        raise Refus("créneau de 30 min ou moins avec s09")
    trajet = [[0] * len(campus) for _ in campus]
    for x, i in campus.items():
        for y, n in campus.items():
            if x is not None and y is not None and x != y:
                trajet[i - 1][n - 1] = (parametres.get("trajets") or {}).get(f"{min(x, y)}-{max(x, y)}", parametres["trajetDefautMinutes"])
    if max((t for ligne in trajet for t in ligne), default=0) >= min(durees, default=1):
        raise Refus("trajet plus long qu'un créneau : la règle sur les voisines ne vaut plus pour toutes les paires")

    d = {"L": len(lecons), "S": len(creneaux), "R": len(salles), "K": max(1, len(campus)),
         "jour": [s["jour"] for s in creneaux], "rang": [s["rang"] for s in creneaux], "debut": [HALF_DAY * s["jour"] + s["debut"] for s in creneaux],
         "campus": [0] + [campus[r["campusId"]] for r in salles], "trajet": trajet or [[0]],
         "plafond_groupe": parametres["maxMinutesJourGroupe"], "plafond_enseignant": parametres["maxMinutesJourEnseignant"],
         "w_campus": w["s01_one_campus"], "w_jours": w["s02_distinct_days"], "w_cm": w["s03_cm_first"], "w_trous": w["s04_gaps"], "w_changement": w["s09_room_change"],
         **{f: True for f in ("h_personnes", "h_salles", "h_journee", "h_trajet")}, **(drapeaux or {})}
    possibles_c, possibles_s, fin, occupes, cout_c, cout_s, meilleur = [], [], [], [], [], [], 0
    for x in lecons:
        admis, fins, couts, gain = [], [], [], 0
        for i, s in enumerate(creneaux, 1):
            double = x["longueur"] == 2 and s["suivantId"] is not None
            occ = (s["id"], s["suivantId"]) if double else (s["id"],)
            fins.append(HALF_DAY * s["jour"] + (s["finAvecSuivant"] if double else s["fin"]))
            regime = x.get("regime") in (None, s["regime"]) and (x["longueur"] == 1 or double)
            prefere = touche("PREFERE", x, occ)
            couts.append(w["s05_avoid"] * touche("EVITER", x, occ) - w["s06_preferred"] * prefere)
            if regime:
                gain = max(gain, prefere)
            if regime and not touche("INDISPONIBLE", x, occ) and (not x["epinglee"] or s["id"] == x["creneau"]["id"]):
                admis.append(i)
        meilleur += gain
        rooms, prix = [0] if x["distanciel"] else [], [0]
        for i, salle in enumerate(salles, 1):
            vide = max(0, (salle["capacite"] - x["effectif"] - 1) // 10)
            prix.append(w["s07_remote_room"] * x["distanciel"] + w["s08_room_size"] * vide + surplus(x["effectif"], salle))
            if x.get("typeSalleRequis") in (None, salle["type"]) and x["effectif"] <= limite(salle)[0] and set(x["equipementsRequis"]) <= set(salle["equipements"]):
                rooms.append(i)
        if x["epinglee"]:
            voulue = (x.get("salle") or {}).get("id")
            rooms = [i for i in rooms if (salles[i - 1]["id"] if i else None) == voulue]
        if not admis or not rooms:
            raise SansValeur(f"leçon {x['id']} sans valeur recevable")
        possibles_c.append({"set": admis})
        possibles_s.append({"set": rooms})
        fin.append(fins)
        occupes.append(x["longueur"])
        cout_c.append(couts)
        cout_s.append(prix)
    # Cases : intervalles élémentaires entre deux bornes consécutives de la grille ; deux leçons se chevauchent si elles ont une case commune
    bornes = sorted({b for s in creneaux for b in (HALF_DAY * s["jour"] + s["debut"], HALF_DAY * s["jour"] + s["fin"])} | {f for ligne in fin for f in ligne})
    d["A"] = max(1, len(bornes) - 1)
    d["cases"] = [[{"set": [i for i, (b, e) in enumerate(zip(bornes, bornes[1:]), 1) if depart <= b and e <= f]} for depart, f in zip(d["debut"], ligne)] for ligne in fin]
    feuilles, profs, enseignements, cm, autres = {}, {}, {}, {}, {}
    for i, x in enumerate(lecons, 1):
        for g in set(x["feuilles"] or x["groupesDirects"]):
            feuilles.setdefault(g, []).append(i)
        for t in set(x["enseignants"]):
            profs.setdefault(t, []).append(i)
        enseignements.setdefault(x["enseignementId"], []).append(i)
        (cm if x["type"] == "CM" else autres).setdefault(x["coursId"], []).append(i)
    paires = [[a, b] for cours, liste in cm.items() for a in liste for b in autres.get(cours, [])
              if set(lecons[a - 1]["groupesDirects"]) & set(lecons[b - 1]["groupes"]) or set(lecons[b - 1]["groupesDirects"]) & set(lecons[a - 1]["groupes"])]
    ressources = [*feuilles.values(), *profs.values()]
    d.update(U=len(ressources), NG=len(feuilles), de=[{"set": v} for v in ressources], creneaux_possibles=possibles_c, salles_possibles=possibles_s, fin=fin, occupes=occupes,
             cout_creneau=cout_c, cout_salle=cout_s, decalage=w["s06_preferred"] * meilleur, NE=len(enseignements), seances=[{"set": v} for v in enseignements.values()],
             NC=len(paires), cm_puis=paires, sans_type=[x.get("typeSalleRequis") is None for x in lecons])
    return d, {"lecons": [x["id"] for x in lecons], "creneaux": [s["id"] for s in creneaux], "salles": [None] + [r["id"] for r in salles], "rangs": rang_s}


def relire(index: dict, c: list[int], r: list[int]) -> list[dict]:
    return [{"lesson_id": x, "slot_id": index["creneaux"][a - 1], "room_id": index["salles"][b]} for x, a, b in zip(index["lecons"], c, r)]
