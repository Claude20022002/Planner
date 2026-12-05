"""ITC 2019 : table de règles et rapport de couverture (MOT-16, plan court de la couverture d'ITC 2019, § 4).

Une seule table, `regles`, que lira la conversion de l'étape 4b : une distribution n'est jamais dite traduite sans l'être.
Ordre de préférence : règle native exacte, contrainte déclarée exacte, plus stricte (statut `approchee`), ignorée ; une
traduction moins stricte n'est jamais retenue pour une règle obligatoire (E4-8, E4-9). La décision vient en deux temps :
la structure (jours, semaines, étudiants, taille), puis chaque distribution. Les instances restent hors du dépôt.
    python -m bench.public.itc2019 ..\\instances-publiques\\itc2019 [--json <fichier hors dépôt>]
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys
from collections import Counter, defaultdict

from bench.public.couverture import contrainte, rapport, synthese
from bench.public.itc2019_lecture import Lue, Temps, combinaisons, lire, triangulaire

__all__ = ["BORNES", "couverture", "principal", "regles", "structure"]

BORNES = {"créneaux": 500, "leçons": 5000, "vœux": 200_000, "contraintes": 2000, "salles": 2000}  # contrat, § 2
DECLAREES = {"SameStart", "SameTime", "DifferentDays"}
SANS_CALENDRIER = "contraintes déclarées refusées avec calendrier (contrat v1.3, § 3.7)"


def _seul_jour(o: Temps) -> int | None:
    """Jour du contrat (1 à 6) d'une option à un seul jour, sinon None."""
    jours = o.indices_jours()
    return jours[0] + 1 if len(jours) == 1 and jours[0] < 6 else None


def _chevauche(a: tuple, b: tuple) -> bool:
    """(début, fin, masque des semaines) : même heure et au moins une semaine commune."""
    return a[0] < b[1] and b[0] < a[1] and bool(a[2] & b[2])


def structure(lue: Lue) -> dict:
    """Traits de structure : options gardées (un seul jour, du 1er au 6e), blocs utiles (E4-13), semaines, étudiants, tailles."""
    multi = septieme = 0
    gardees: dict[int, list[Temps]] = {}
    for c in lue.classes.values():
        multi += any(len(o.indices_jours()) > 1 for o in c.options)
        septieme += any(len(o.indices_jours()) == 1 and o.indices_jours()[0] >= 6 for o in c.options)
        gardees[c.id] = [o for o in c.options if _seul_jour(o)]
    a_choisir = sum(len({o.semaines for o in opts}) > 1 for opts in gardees.values())
    par_salle_jour: dict[tuple[int, int], set] = defaultdict(set)
    for c in lue.classes.values():
        for o in gardees[c.id]:
            for s in c.salles:
                par_salle_jour[(s, _seul_jour(o))].add((o.debut, o.debut + o.longueur, o.masque()))
    blocs, retires = [], 0
    for s, liste in lue.indisponibles.items():
        for b in liste:
            for j in b.indices_jours():
                cle = (b.debut, b.debut + b.longueur, b.masque())
                if j < 6 and any(_chevauche(cle, o) for o in par_salle_jour.get((s, j + 1), ())):
                    blocs.append((s, j + 1, b))
                else:
                    retires += 1
    creneaux = {(_seul_jour(o), o.debut, o.debut + o.longueur) for opts in gardees.values() for o in opts}
    creneaux |= {(j, b.debut, b.debut + b.longueur) for _, j, b in blocs}
    par_longueur = Counter(f - d for _, d, f in creneaux)
    voeux = 0
    for opts in gardees.values():
        propres = {(_seul_jour(o), o.debut, o.debut + o.longueur) for o in opts}
        if not propres:
            continue
        longueurs = {f - d for _, d, f in propres}
        voeux += (par_longueur[longueurs.pop()] if len(longueurs) == 1 else len(creneaux)) - len(propres)
    semaines = {opts[0].semaines for opts in gardees.values() if opts} | {b.semaines for _, _, b in blocs}
    multiples = sum(combinaisons(lue, k) > 1 for k in sorted(lue.cours_demandes))
    return {"multi": multi, "septieme": septieme, "sans_option": sum(not o for o in gardees.values()), "a_choisir": a_choisir,
            "blocs": blocs, "blocs_retires": retires, "calendrier": len(semaines) > 1, "cours_multiples": multiples,
            "taille": {"créneaux": len(creneaux), "leçons": len(lue.classes) + len(blocs), "vœux": voeux, "salles": len(lue.salles)}}


def _decision(statut: str, raison: str, traduction: str | None = None) -> dict:
    return {"statut": statut, "raison": raison, "traduction": traduction}


def _salles_de(lue: Lue, d) -> set[int]:
    return {s for c in d.classes for s in lue.classes[c].salles}


def _trajet_entre_classes(lue: Lue, d, voisins: dict) -> bool:
    """Deux classes différentes de la distribution peuvent-elles occuper deux salles à trajet non nul ?"""
    salles = [set(lue.classes[c].salles) for c in d.classes]
    for i, si in enumerate(salles):
        proches = set().union(*(voisins.get(s, ()) for s in si))
        if proches and any(proches & sj for j, sj in enumerate(salles) if j != i):
            return True
    return False


def _une(lue: Lue, d, calendrier: bool, triangle: dict, voisins: dict) -> dict:
    if d.type == "SameAttendees":
        if not d.obligatoire:
            return _decision("ignoree", "souple : aucune règle souple équivalente")
        salles = frozenset(_salles_de(lue, d))
        if salles not in triangle:
            triangle[salles] = triangle.get("tout", False) or triangulaire(lue, salles)
        if triangle[salles]:
            return _decision("traduite", "enseignant fictif propre à la contrainte (h02, h12), trajets triangulaires", "enseignant")
        return _decision("ignoree", "trajets non triangulaires (E4-8)")
    if d.type == "NotOverlap":
        if not d.obligatoire:
            return _decision("ignoree", "souple : aucune règle souple équivalente")
        if _trajet_entre_classes(lue, d, voisins):
            return _decision("approchee", "plus stricte : enseignant fictif, h12 s'applique aussi aux trajets (E4-8)", "enseignant")
        return _decision("traduite", "enseignant fictif propre à la contrainte (h02), sans trajet", "enseignant")
    if d.type in DECLAREES and calendrier:
        return _decision("ignoree", SANS_CALENDRIER)
    if d.type in ("SameStart", "SameTime"):
        return _decision("approchee", "plus stricte : d_ensemble EN_MEME_TEMPS exige aussi le même jour", "ensemble")
    if d.type == "DifferentDays":
        if d.obligatoire:
            return _decision("traduite", "d_ensemble JAMAIS_LE_MEME_JOUR sur toutes les classes", "jamais_le_meme_jour")
        return _decision("ignoree", "souple : couples comptés deux fois")
    return _decision("ignoree", "aucun équivalent")


def regles(lue: Lue, calendrier: bool) -> list[dict]:
    """Décision de la table pour chaque distribution, dans l'ordre de l'instance (E4-8, E4-9, § 4)."""
    triangle = {"tout": triangulaire(lue, lue.salles)} if any(d.type == "SameAttendees" and d.obligatoire for d in lue.distributions) else {}
    voisins: dict[int, set] = defaultdict(set)
    for (a, b), v in lue.trajets.items():
        if v:
            voisins[a].add(b)
            voisins[b].add(a)
    poids = lue.poids.get("distribution", 0)
    return [{**_une(lue, d, calendrier, triangle, voisins), "distribution": d, "type": d.type, "obligatoire": d.obligatoire,
             "poids": 0 if d.obligatoire else d.penalite * poids} for d in lue.distributions]


def _milliers(n: int) -> str:
    return f"{n:,}".replace(",", " ")


def couverture(lue: Lue) -> dict:
    s = structure(lue)
    decisions = regles(lue, s["calendrier"])
    lignes = [contrainte(d["type"], d["obligatoire"], d["statut"], d["poids"], d["raison"]) for d in decisions]
    taille = {**s["taille"], "contraintes": sum(d["traduction"] in ("ensemble", "jamais_le_meme_jour") for d in decisions)}
    hors = [nom for nom, borne in BORNES.items() if taille[nom] > borne]
    autres = (["semaines à choisir : options d'une classe aux semaines différentes (E4-5)"] * bool(s["a_choisir"])
              + ["répartition des étudiants : cours demandé à plusieurs combinaisons de classes (E4-7)"] * bool(s["cours_multiples"])
              + [f"hors des bornes du service : {nom}" for nom in hors])
    raisons = (["options de temps à plusieurs jours (E4-6)"] * bool(s["multi"])
               + ["options de temps au 7e jour (E4-6)"] * bool(s["septieme"]) + autres)
    notes = ([f"{s['multi']} classes avec une option à plusieurs jours"] * bool(s["multi"])
             + [f"{s['septieme']} classes avec une option au 7e jour"] * bool(s["septieme"])
             + [f"{s['a_choisir']} classes aux semaines à choisir"] * bool(s["a_choisir"])
             + [f"{s['cours_multiples']} cours demandés à plusieurs combinaisons"] * bool(s["cours_multiples"]))
    if not lue.etudiants:
        notes.append("aucun étudiant")
    elif not s["cours_multiples"]:
        notes.append(f"combinaison unique pour chaque cours demandé : inscription imposée au retour, conflits d'étudiants non modélisés (poids {lue.poids.get('student', 0)}) (E4-7)")
    sans_salle = sum(c.sans_salle for c in lue.classes.values())
    notes += ([f"{sans_salle} classes sans salle : distanciel (E4-3)"] * bool(sans_salle)
              + [f"{len(s['blocs'])} leçons fictives épinglées pour les salles indisponibles (E4-4)"] * bool(s["blocs"])
              + [f"{s['blocs_retires']} jours de blocs d'indisponibilité retirés : aucune option touchée (E4-13)"] * bool(s["blocs_retires"])
              + [f"calendrier nécessaire ({lue.nr_semaines} semaines) (E4-5)"] * s["calendrier"]
              + [f"pénalités des options de temps et des salles ignorées (poids {lue.poids.get('time', 0)} et {lue.poids.get('room', 0)}) (E4-2, E4-3, E4-11)",
                 "taille : " + ", ".join(f"{_milliers(taille[n])} {n}" for n in BORNES) + " ; corps de 5 Mio à mesurer en 4b (E4-12)",
                 "coût du banc différent du coût ITC : seul le validateur officiel donne ce dernier (E4-2)"])
    if s["multi"] or s["septieme"]:  # E4-6 : note seulement, la règle du plan tient
        restent = (["classes sans option"] * bool(s["sans_option"]) + autres
                   + sorted({f"{d['type']} obligatoire" for d in decisions if d["obligatoire"] and d["statut"] == "ignoree"}))
        notes.append("mesurable si l'on retirait ces options : " + (f"non ({' ; '.join(restent)})" if restent else "oui"))
    return rapport(f"itc2019-{lue.nom}", "itc2019", lignes, raisons, notes)


def principal(arguments=None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    analyseur.add_argument("dossier", type=pathlib.Path)
    analyseur.add_argument("--json", type=pathlib.Path, help="fichier hors du dépôt : synthèse et rapports")
    options = analyseur.parse_args(arguments)
    if options.json:
        from bench.public.telecharger import verifier_dossier  # refuse une destination dans le dépôt
        verifier_dossier(options.json.parent)
    rapports = []
    for xml in sorted(options.dossier.glob("*.xml")):
        r = couverture(lire(xml))
        rapports.append(r)
        print(f"{r['instance']:<26} {r['verdict']:<20} souple ignoré {r['poids_souple_ignore_pct']:>5} % · approché {r['poids_souple_approche_pct']:>5} %  {' ; '.join(r['raisons'])}", flush=True)
    resume = synthese(rapports)
    print(json.dumps(resume, ensure_ascii=False, indent=1))
    if options.json:
        options.json.write_text(json.dumps({"synthese": resume, "instances": rapports}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(principal())
