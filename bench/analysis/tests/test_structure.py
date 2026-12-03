"""La borne ne dépasse jamais le coût d'une solution vérifiée ; DSatur et les composantes sont cohérents."""
import pytest

from bench.adapters.milp_model import profile_instance
from bench.analysis.structure import Structure
from bench.generator import generate
from bench.verifier import verify


@pytest.mark.parametrize("spec", ["S1-easy", "S2-easy", "S2-tight", "S3-medium"])
def test_bound_below_planted_solution(spec):
    instance = generate(spec, seed=7)
    report = verify(profile_instance(instance, "core"), instance["planted"])
    assert report["feasible"]
    data = Structure(instance)
    assert data.rooms_bound() + data.times_bound() <= report["objective"]


def test_rooms_bound_on_a_forced_case():
    """Une seule salle de 100 places : chaque leçon paie exactement sa salle trop grande."""
    instance = generate("S1-easy", seed=7)
    room = next(r for r in instance["problem"]["salles"])
    instance["problem"]["salles"] = [dict(room, capacite=1000, equipements=[e for r in instance["problem"]["salles"] for e in r["equipements"]])]
    for lesson in instance["problem"]["lecons"]:
        lesson.update(typeSalleRequis=None, equipementsRequis=[])
    data = Structure(instance)
    expected = sum(max(0, (1000 - x["effectif"] - 1) // 10) * data.weights["s08_room_size"] for x in data.lessons.values() if not x["distanciel"])
    assert data.rooms_bound() == expected


def test_components_cover_every_lesson():
    data = Structure(generate("S3-medium", seed=7))
    assert sum(data.components(data.neighbours())) == len(data.lessons)
