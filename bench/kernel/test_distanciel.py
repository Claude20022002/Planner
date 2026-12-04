"""Confronte Q40 au vérificateur après chaque ajout et retrait de salle."""

import pytest

from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents
from bench.verifier.tests.test_distanciel import a_m_b

from . import CODES
from .export import exporter
from .test_noyau import _java, dossier


REGLES = ("h12_travel", "s01_one_campus", "s09_room_change", "s07_remote_room")


def scores(dossier, probleme, etats):
    instance, _ = documents(probleme, [])
    fichier, trace = dossier / "instance.n1", dossier / "trace.n1"
    index = exporter(instance, fichier, "full")
    creneaux = {c: i for i, c in enumerate(index.creneaux)}
    salles = {s: i for i, s in enumerate(index.salles)}
    lignes, attendus = [str(len(etats))], []
    for valeurs in etats:
        par_lecon = {v["lesson_id"]: v for v in valeurs}
        affectations = [par_lecon[l] for l in index.lecons]
        lignes.append(" ".join(f"{creneaux.get(v['slot_id'], -1)} {salles.get(v['room_id'], -1)}" for v in affectations))
        rapport = verify(instance, documents(probleme, valeurs)[1])
        attendus.append(tuple((rapport["hard"] | rapport["soft"])[regle] for regle in REGLES))
    trace.write_text("\n".join(lignes) + "\n", encoding="ascii")
    positions = [3 + CODES.index(regle) for regle in REGLES]
    releves = [ligne.split() for ligne in _java(fichier, "--audit", trace).splitlines()]
    assert [tuple(int(ligne[i]) for i in positions) for ligne in releves] == attendus
    return attendus


@pytest.mark.parametrize("date", [False, True], ids=["hebdomadaire", "date"])
@pytest.mark.parametrize("cas", ["r10", "h12", "s01", "s01_deja_vu", "s09", "presentiel"])
def test_q40_topologie_des_seances(dossier, date, cas):
    distanciel = cas != "presentiel"
    instance, solution = a_m_b(distanciel)
    probleme, avec_salle = instance["problem"], solution["assignments"]
    if date:
        probleme["calendrier"] = {"semaines": 3}
        for lecon in probleme["lecons"]:
            lecon["enseignementId"] = 1
        probleme["lecons"][1]["semaines"] = [1, 3]

    if cas in ("h12", "s01", "s01_deja_vu"):
        # Les pauses longues isolent h12 ou s01 des changements de salle.
        for c, debut in zip(probleme["creneaux"], (480, 580, 680), strict=True):
            c.update(debut=debut, fin=debut + 60)
        probleme["parametres"]["trajets"] = {"1-2": 100} if cas == "h12" else {}
        if cas != "s01":
            probleme["salles"][2]["campusId"] = 1 if cas == "h12" else 2
    elif cas == "s09":
        # A et B sont voisines malgré M. A finit à 540 et B commence à 570.
        probleme["creneaux"][1].update(debut=550, fin=560)
        probleme["creneaux"][2].update(debut=570, fin=630)
        for salle in probleme["salles"]:
            salle["campusId"] = 1
        probleme["parametres"]["trajets"] = {}

    a, _, b = avec_salle
    absent = [a, assignment("M", None, None), b]
    if not distanciel:
        assert scores(dossier, probleme, [absent, avec_salle, absent]) == (
            [(2, 3, 0, 0), (2, 5, 4, 0), (2, 3, 0, 0)] if date
            else [(2, 1, 0, 0), (0, 2, 2, 0), (2, 1, 0, 0)]
        )
        return

    sans_salle = [a, assignment("M", 2, None), b]
    semaines = 3 if date else 1
    position = (2 if cas == "r10" else 0, 0 if cas == "s09" else semaines,
                semaines if cas == "s09" else 0)
    neutre, salle_distante = (*position, 0), (*position, 2 if date else 1)
    assert scores(dossier, probleme, [absent, sans_salle, avec_salle, sans_salle, absent]) == [
        neutre, neutre, salle_distante, neutre, neutre,
    ]
