"""XHSTT (archive XHSTT-2014) : lecture d'une instance et découpe des événements en leçons (MOT-16, plan court de la conversion).

`Lue` développe les appartenances (temps → groupes de temps et jours, ressources → groupes, événements → groupes et cours ;
ressources d'un événement données par groupe) et répond aux questions communes de la table de règles et de la conversion.
`decoupe` applique la règle E3-5 : morceaux de 1 et 2 créneaux, `SplitEvents` et `DistributeSplitEvents` obligatoires
respectés, puis le plus petit coût de leurs versions souples, puis le moins de morceaux. Aucune décision par instance.
"""
from __future__ import annotations

import pathlib
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict


def lire_archive(chemin) -> ET.Element:
    chemin = pathlib.Path(chemin)
    if chemin.suffix == ".zip":
        with zipfile.ZipFile(chemin) as archive:
            (nom,) = [n for n in archive.namelist() if n.endswith(".xml")]
            return ET.fromstring(archive.read(nom))
    return ET.parse(chemin).getroot()


def _refs(element, chemin: str) -> list[str]:
    return [] if element is None else [x.get("Reference") for x in element.findall(chemin)]


def _type(element) -> str | None:
    t = element.find("ResourceType")
    return None if t is None else t.get("Reference")


class Lue:
    """Une instance XHSTT lue, appartenances développées."""

    def __init__(self, xml: ET.Element):
        self.xml, self.id = xml, xml.get("Id")
        temps = xml.find("Times")
        self.temps = [t.get("Id") for t in temps.findall("Time")]
        self.jours = [g.get("Id") for g in temps.find("TimeGroups") if g.tag == "Day"]
        self.groupes_temps: dict[str, set] = defaultdict(set)
        self.jour_de: dict[str, str] = {}
        for t in temps.findall("Time"):
            for chemin in ("Day", "Week", "./TimeGroups/TimeGroup"):
                for ref in _refs(t, chemin):
                    self.groupes_temps[ref].add(t.get("Id"))
            if t.find("Day") is not None:
                self.jour_de[t.get("Id")] = t.find("Day").get("Reference")
        self.type_de = {r.get("Id"): _type(r) for r in xml.find("Resources").findall("Resource")}
        self.groupes_ressources: dict[str, list] = defaultdict(list)
        for r in xml.find("Resources").findall("Resource"):
            for ref in _refs(r, "./ResourceGroups/ResourceGroup"):
                self.groupes_ressources[ref].append(r.get("Id"))
        self.type_groupe = {g.get("Id"): _type(g) for g in xml.iter("ResourceGroup") if g.get("Id")}
        self.evenements: dict[str, dict] = {}
        self.groupes_evenements: dict[str, list] = defaultdict(list)
        for e in xml.find("Events").findall("Event"):
            ressources = [(r.get("Reference"), r.findtext("Role"), self.type_de.get(r.get("Reference")) if r.get("Reference") else _type(r))
                          for r in e.findall("./Resources/Resource")]
            ressources += [(m, None, self.type_de.get(m)) for g in _refs(e, "./ResourceGroups/ResourceGroup") for m in self.groupes_ressources[g]]
            self.evenements[e.get("Id")] = {"id": e.get("Id"), "duree": int(e.findtext("Duration") or 1), "ressources": ressources,
                                            "heure": e.find("Time").get("Reference") if e.find("Time") is not None else None}
            for ref in _refs(e, "Course") + _refs(e, "./EventGroups/EventGroup"):
                self.groupes_evenements[ref].append(e.get("Id"))

    def contraintes(self) -> list[ET.Element]:
        return list(self.xml.find("Constraints"))

    def evenements_de(self, c, par_groupe: bool = False):
        """Événements visés (ordre de l'instance, sans doublon) ; avec `par_groupe`, la liste de chaque groupe visé."""
        cible = c.find("AppliesTo")
        groupes = [self.groupes_evenements[g] for g in _refs(cible, "./EventGroups/EventGroup")]
        if par_groupe:
            return groupes
        return list(dict.fromkeys(_refs(cible, "./Events/Event") + [e for g in groupes for e in g]))

    def ressources_de(self, c) -> list[str]:
        cible = c.find("AppliesTo")
        return list(dict.fromkeys(_refs(cible, "./Resources/Resource") + [m for g in _refs(cible, "./ResourceGroups/ResourceGroup")
                                                                          for m in self.groupes_ressources[g]]))

    def types_vises(self, c) -> set:
        """Types de ressources visés : ceux du rôle (`Role`), sinon ceux des ressources et groupes de `AppliesTo`."""
        if c.findtext("Role"):
            return {t for e in self.evenements_de(c) for _, role, t in self.evenements[e]["ressources"] if role == c.findtext("Role")} or {None}
        cible = c.find("AppliesTo")
        return {self.type_de.get(r) for r in _refs(cible, "./Resources/Resource")} | {self.type_groupe.get(g) for g in _refs(cible, "./ResourceGroups/ResourceGroup")}

    def temps_de(self, c) -> set:
        return set(_refs(c, "./Times/Time")) | {t for g in _refs(c, "./TimeGroups/TimeGroup") for t in self.groupes_temps[g]}

    def groupes_de_temps(self, c) -> list[tuple[set, int, int]]:
        """(temps, minimum, maximum) de chaque groupe de temps ; bornes propres au groupe, sinon celles de la contrainte."""
        bas, haut = int(c.findtext("Minimum") or 0), int(c.findtext("Maximum") or 10**6)
        return [(self.groupes_temps[g.get("Reference")], int(g.findtext("Minimum") or bas), int(g.findtext("Maximum") or haut))
                for g in (c.find("TimeGroups") if c.find("TimeGroups") is not None else [])]

    def salles_a_choisir(self) -> bool:
        return any(r is None and t == "Room" for e in self.evenements.values() for r, _, t in e["ressources"])

    def roles_facultatifs(self) -> int:
        """Rôles de salle à choisir qu'aucune `AssignResource` obligatoire ne vise : XHSTT permet de les laisser vides."""
        vises = {(e, c.findtext("Role")) for c in self.contraintes() if c.tag == "AssignResourceConstraint" and c.findtext("Required") == "true"
                 for e in self.evenements_de(c)}
        return sum(1 for e, ev in self.evenements.items() for r, role, t in ev["ressources"] if t == "Room" and r is None and (e, role) not in vises)

    def ensembles_jours(self) -> list[set]:
        return [self.groupes_temps[j] for j in self.jours]


def fonction(c) -> str:
    return c.findtext("CostFunction") or "Linear"


def cout(c, ecart: int) -> int:
    """Coût XHSTT d'un écart : poids × fonction (linéaire, quadratique, en marche)."""
    f = fonction(c)
    return int(c.findtext("Weight") or 0) * (ecart if f == "Linear" else ecart * ecart if f == "Quadratic" else int(ecart > 0))


def ecart_decoupe(c, morceaux: list[int]) -> int:
    n = len(morceaux)
    if c.tag == "SplitEventsConstraint":
        hors = sum(1 for m in morceaux if not int(c.findtext("MinimumDuration")) <= m <= int(c.findtext("MaximumDuration")))
        return hors + max(0, int(c.findtext("MinimumAmount")) - n) + max(0, n - int(c.findtext("MaximumAmount")))
    k = sum(1 for m in morceaux if m == int(c.findtext("Duration")))
    return max(0, int(c.findtext("Minimum")) - k) + max(0, k - int(c.findtext("Maximum")))


def decoupe(lue: Lue) -> tuple[dict[str, list[int]], list[str]]:
    """Morceaux de chaque événement (doubles d'abord) et événements sans découpe possible (E3-5, E3-2)."""
    regles = defaultdict(list)
    for c in lue.contraintes():
        if c.tag in ("SplitEventsConstraint", "DistributeSplitEventsConstraint"):
            for e in lue.evenements_de(c):
                regles[e].append(c)
    morceaux, impossibles = {}, []
    for e, ev in lue.evenements.items():
        possibles = [[2] * k + [1] * (ev["duree"] - 2 * k) for k in range(ev["duree"] // 2, -1, -1)]
        permis = [m for m in possibles if all(ecart_decoupe(c, m) == 0 for c in regles[e] if c.findtext("Required") == "true")]
        if not permis:
            impossibles.append(e)
            continue
        souple = lambda m: sum(cout(c, ecart_decoupe(c, m)) for c in regles[e] if c.findtext("Required") != "true")  # noqa: E731
        morceaux[e] = min(permis, key=lambda m: (souple(m), len(m)))
    return morceaux, impossibles
