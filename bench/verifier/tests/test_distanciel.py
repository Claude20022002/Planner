"""Q40 : une séance à distance ne situe personne (h12, s01, s09), même si elle porte une salle."""

import pytest

from bench.verifier import verify

from .fixtures import assignment, documents, lesson, room, slot


def a_m_b(distanciel=True):
    """Contre-exemple A, M, B de R10 § 2 : M, à distance, porte une salle du campus 3."""
    lecons = [lesson("A"), lesson("M"), lesson("B")]
    lecons[1]["distanciel"] = distanciel
    probleme = dict(
        creneaux=[slot(1, 1, 1, 480), slot(2, 1, 2, 560), slot(3, 1, 3, 640)],
        salles=[room(1, campus=1), room(2, campus=2), room(3, campus=3)],
        lecons=lecons, voeux=[],
        ressources=[dict(nature="ENSEIGNANT", id=1), dict(nature="GROUPE", id=1)],
        parametres=dict(maxMinutesJourGroupe=480, maxMinutesJourEnseignant=480, trajetDefautMinutes=0,
                        trajets={"1-2": 121, "1-3": 10, "2-3": 10}),
    )
    return documents(probleme, [assignment("A", 1, 1), assignment("M", 2, 3), assignment("B", 3, 2)])


@pytest.mark.parametrize("distanciel,h12,s01,s09", [(True, 2, 1, 0), (False, 0, 2, 2)])
def test_seance_a_distance_ignoree_par_les_trajets_et_les_campus(distanciel, h12, s01, s09):
    rapport = verify(*a_m_b(distanciel))
    assert rapport["hard"]["h12_travel"] == h12
    assert rapport["soft"]["s01_one_campus"] == s01
    assert rapport["soft"]["s09_room_change"] == s09
    assert rapport["soft"]["s07_remote_room"] == int(distanciel)
    assert rapport["feasible"] is (h12 == 0)
