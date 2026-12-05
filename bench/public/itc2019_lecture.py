"""ITC 2019 : lecture d'une instance (MOT-16, plan court de la couverture d'ITC 2019, § 5).

Lit le XML par flux (les plus grosses instances pèsent 45 Mo) : salles, trajets, blocs d'indisponibilité, cours
(configurations, sous-parties, classes, options de temps et de salle), distributions et cours demandés par les étudiants.
Répond aux deux questions de structure que la table de règles (`itc2019`) pose au jeu : combien de combinaisons de
classes un cours admet (E4-7), et si les trajets respectent l'inégalité triangulaire (E4-8). Aucune décision ici.
"""
from __future__ import annotations

import math
import xml.etree.ElementTree as ET
from collections import defaultdict
from dataclasses import dataclass, field

import numpy as np


@dataclass(frozen=True)
class Temps:
    """Option de temps d'une classe, ou bloc d'indisponibilité d'une salle : chaînes de bits telles que dans le XML."""

    jours: str
    debut: int  # en créneaux de 5 min
    longueur: int
    semaines: str
    penalite: int = 0

    def indices_jours(self) -> list[int]:
        return [i for i, b in enumerate(self.jours) if b == "1"]

    def masque(self) -> int:
        return int(self.semaines, 2)


@dataclass
class Classe:
    id: int
    cours: int
    config: int
    sous_partie: int
    parent: int | None
    sans_salle: bool
    salles: dict[int, int] = field(default_factory=dict)  # salle → pénalité
    options: list[Temps] = field(default_factory=list)


@dataclass
class Distribution:
    type: str  # sans paramètres : « MaxDays », pas « MaxDays(2) »
    parametres: str
    obligatoire: bool
    penalite: int
    classes: list[int]


@dataclass
class Lue:
    nom: str = ""
    nr_jours: int = 7
    nr_semaines: int = 1
    poids: dict[str, int] = field(default_factory=dict)
    salles: dict[int, int] = field(default_factory=dict)  # salle → capacité
    trajets: dict[tuple[int, int], int] = field(default_factory=dict)  # (plus petite, plus grande) → créneaux
    indisponibles: dict[int, list[Temps]] = field(default_factory=lambda: defaultdict(list))
    classes: dict[int, Classe] = field(default_factory=dict)
    distributions: list[Distribution] = field(default_factory=list)
    etudiants: int = 0
    cours_demandes: set[int] = field(default_factory=set)
    classes_du_cours: dict[int, list[Classe]] = field(default_factory=lambda: defaultdict(list))

    def trajet(self, a: int, b: int) -> int:
        return 0 if a == b else self.trajets.get((min(a, b), max(a, b)), 0)


def _temps(e: ET.Element) -> Temps:
    return Temps(e.get("days"), int(e.get("start")), int(e.get("length")), e.get("weeks"), int(e.get("penalty") or 0))


def lire(chemin) -> Lue:
    lue, pile = Lue(), []
    cours = config = sous_partie = None
    classe: Classe | None = None
    for evenement, e in ET.iterparse(chemin, events=("start", "end")):
        if evenement == "start":
            parent = pile[-1] if pile else None
            pile.append(e.tag)
            if e.tag == "problem":
                lue.nom, lue.nr_jours, lue.nr_semaines = e.get("name"), int(e.get("nrDays")), int(e.get("nrWeeks"))
            elif e.tag == "optimization":
                lue.poids = {k: int(v) for k, v in e.attrib.items()}
            elif e.tag == "room" and parent == "rooms":
                salle = int(e.get("id"))
                lue.salles[salle] = int(e.get("capacity"))
            elif e.tag == "travel":
                a, b = salle, int(e.get("room"))
                lue.trajets[(min(a, b), max(a, b))] = int(e.get("value"))
            elif e.tag == "course" and parent == "courses":
                cours = int(e.get("id"))
            elif e.tag == "config":
                config = int(e.get("id"))
            elif e.tag == "subpart":
                sous_partie = int(e.get("id"))
            elif e.tag == "class" and parent == "subpart":
                classe = Classe(int(e.get("id")), cours, config, sous_partie, int(e.get("parent")) if e.get("parent") else None,
                                e.get("room") == "false")
                lue.classes[classe.id] = classe
            elif e.tag == "student":
                lue.etudiants += 1
            continue
        pile.pop()
        parent = pile[-1] if pile else None
        if e.tag == "unavailable":
            lue.indisponibles[salle].append(_temps(e))
        elif e.tag == "room" and parent == "class":
            classe.salles[int(e.get("id"))] = int(e.get("penalty") or 0)
        elif e.tag == "time" and parent == "class":
            classe.options.append(_temps(e))
        elif e.tag == "course" and parent == "student":
            lue.cours_demandes.add(int(e.get("id")))
        elif e.tag == "distribution":
            type_, _, reste = e.get("type").partition("(")
            lue.distributions.append(Distribution(type_, reste.rstrip(")"), e.get("required") == "true", int(e.get("penalty") or 0),
                                                  [int(c.get("id")) for c in e.findall("class")]))
        if e.tag in ("room", "class", "distribution", "student") and parent in ("rooms", "subpart", "distributions", "students"):
            e.clear()
    for c in lue.classes.values():  # une classe sans salle listée se tient sans salle, comme `room="false"`
        c.sans_salle = c.sans_salle or not c.salles
        lue.classes_du_cours[c.cours].append(c)
    return lue


def combinaisons(lue: Lue, cours: int) -> int:
    """Nombre de façons de suivre le cours : une configuration, une classe par sous-partie, liens parent-enfant tenus."""
    par_config: dict[int, list[Classe]] = defaultdict(list)
    for c in lue.classes_du_cours.get(cours, ()):
        par_config[c.config].append(c)
    total = 0
    for classes in par_config.values():
        enfants: dict[int | None, dict[int, list[int]]] = defaultdict(lambda: defaultdict(list))
        for c in classes:
            enfants[c.parent][c.sous_partie].append(c.id)
        memo: dict[int, int] = {}

        def facons(c: int) -> int:
            if c not in memo:
                memo[c] = math.prod(sum(facons(d) for d in ds) for ds in enfants[c].values())
            return memo[c]

        n = 1
        for racines in enfants[None].values():
            n *= sum(facons(c) for c in racines)
        total += n
    return total


def triangulaire(lue: Lue, salles) -> bool:
    """Vrai si t(a, c) ≤ t(a, b) + t(b, c) pour toutes les salles a, b, c données (trajet absent : 0)."""
    ids = sorted(set(salles))
    rang = {s: i for i, s in enumerate(ids)}
    t = np.zeros((len(ids), len(ids)), dtype=np.int64)
    for (a, b), v in lue.trajets.items():
        if a in rang and b in rang:
            t[rang[a], rang[b]] = t[rang[b], rang[a]] = v
    return not any((t[:, b, None] + t[None, b, :] < t).any() for b in range(len(ids)))
