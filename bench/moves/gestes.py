"""Construit les gestes de calibration à partir du planning courant."""

from collections import defaultdict
from random import Random

from bench.generator.instance import assemble

TYPES = ("hasard", "prefere", "occupee", "non_rouge")
NOMBRE_GESTES = 20
SCENARIOS = ("S3-tight", "S4-tight", "S5-tight", "private-300-tight",
             "private-800-medium", "private-2000-tight")


def specification(scenario, profil):
    """Reprend les tailles et tensions de l'étude R3."""
    if scenario not in SCENARIOS:
        raise ValueError(f"Scénario de déplacement inconnu : {scenario}.")
    if not scenario.startswith("private-"):
        return scenario
    _, taille, tension = scenario.split("-")
    return dict(scenario="private_higher_ed", students=int(taille), tension=tension, profile=profil)


def calibration(graine):
    """Réserve les gestes synthétiques aux graines de calibration."""
    if type(graine) is not int or not 1 <= graine <= 99:
        raise ValueError("Une graine de calibration entre 1 et 99 est requise.")
    return graine


def ajouter_voeux_prives(instance, graine):
    """Complète le générateur privé, qui fournit seulement des indisponibilités."""
    probleme = instance["problem"]
    if any(v["type"] == "PREFERE" for v in probleme["voeux"]):
        return instance
    affectations = instance["planted"]["assignments"]
    poses = {a["lesson_id"]: a["slot_id"] for a in affectations}
    bloques = {(v["enseignantId"], v["creneauId"]) for v in probleme["voeux"] if v["type"] == "INDISPONIBLE"}
    choix = defaultdict(set)
    for lecon in probleme["lecons"]:
        for creneau in probleme["creneaux"]:
            c, suivant = creneau["id"], creneau["suivantId"]
            if c == poses[lecon["id"]] or lecon["regime"] not in (None, creneau["regime"]):
                continue
            if lecon["longueur"] == 2 and suivant is None:
                continue
            occupes = (c, suivant) if lecon["longueur"] == 2 else (c,)
            if any((t, s) in bloques for t in lecon["enseignants"] for s in occupes):
                continue
            for enseignant in lecon["enseignants"]:
                choix[enseignant].add(c)
    hasard = Random(graine)
    voeux = [dict(enseignantId=t, creneauId=hasard.choice(sorted(creneaux)), type="PREFERE")
             for t, creneaux in sorted(choix.items())]
    resultat = assemble(dict(probleme, voeux=[*probleme["voeux"], *voeux]), instance["meta"]["spec"],
                        affectations, expected=instance["expected_feasibility"])
    resultat["meta"]["context"] = instance["meta"]["context"]
    return resultat


class Gestes:
    """Tire des cibles de déplacement à partir du planning courant."""

    def __init__(self, instance, placements, positions, hasard):
        probleme = instance["problem"]
        self.placements, self.positions, self.hasard = placements, positions, hasard
        self.mobiles = sorted(l["id"] for l in probleme["lecons"] if not l["epinglee"])
        self.creneaux = {c["id"]: c for c in probleme["creneaux"]}
        self.longueurs = {l["id"]: l["longueur"] for l in probleme["lecons"]}
        voeux = defaultdict(set)
        for v in probleme["voeux"]:
            if v["type"] == "PREFERE":
                voeux[v["enseignantId"]].add(v["creneauId"])
        self.preferes = {}
        for l in probleme["lecons"]:
            cibles = set().union(*(voeux[t] for t in l["enseignants"]))
            self.preferes[l["id"]] = frozenset(c for c in self.creneaux
                                               if cibles.intersection(self._creneaux_occupes(l["id"], c)))

    def _creneaux_occupes(self, lecon, creneau):
        suivant = self.creneaux[creneau]["suivantId"]
        if self.longueurs[lecon] == 2 and suivant is not None:
            return creneau, suivant
        return (creneau,)

    def ordre_mobile(self):
        """Rend les séances mobiles dans un ordre aléatoire reproductible."""
        return self.hasard.sample(self.mobiles, len(self.mobiles))

    def cible_non_rouge(self, lecon, grille):
        """Tire une nouvelle position verte ou orange dans la grille de la séance."""
        ancienne = self.placements[lecon]
        cibles = [case for case, verdict in grille.items() if case != ancienne and verdict.couleur != "rouge"]
        return self.hasard.choice(cibles) if cibles else None

    def tirer(self, type_geste):
        """Tire une séance mobile et une cible différente de sa position actuelle."""
        if type_geste == "occupee":
            cases = [(autre, (c, salle)) for autre, (creneau, salle) in self.placements.items() if salle is not None
                     for c in self._creneaux_occupes(autre, creneau)]
        if type_geste not in TYPES or type_geste == "non_rouge":
            raise ValueError(f"Type de geste inconnu : {type_geste}.")
        for lecon in self.ordre_mobile():
            ancienne = self.placements[lecon]
            if type_geste == "prefere":
                cibles = [(c, ancienne[1]) for c in self.creneaux
                          if c in self.preferes[lecon] and c != ancienne[0]]
            elif type_geste == "occupee":
                cibles = [case for autre, case in cases if autre != lecon and case != ancienne]
            else:
                cibles = [case for case in self.positions[lecon] if case != ancienne]
            if cibles:
                return lecon, self.hasard.choice(cibles)
        raise ValueError(f"Aucune cible pour un geste {type_geste}.")
