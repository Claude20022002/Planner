"""Les anciens adaptateurs refusent v1.4 avant de lancer un calcul."""

import pytest

from bench.adapters import cbc, cpsat, highs, proto, scip, timefold
from bench.adapters.pinned import refus_epinglees
from bench.generator import generate
from bench.generator.specs import PINNED_VARIANTS, normalize
from bench.verifier.tests.fixtures import documents, example


@pytest.fixture(params=PINNED_VARIANTS, scope="module")
def instance(request):
    return generate(dict(normalize("S1-easy"), variant=request.param), seed=1)


@pytest.mark.parametrize("adapter", [cbc, cpsat, highs, proto, scip, timefold])
def test_adaptateur_refuse_les_variantes_v14(adapter, instance):
    rapport, solution = adapter.solve(instance, 5, 1, 1)
    assert rapport["status"] == "error" and "v1.4" in rapport["error"]
    assert rapport["objective"] is None and solution is None


def test_anciennes_epinglees_saines_acceptees_mais_collision_fixe_refusee():
    probleme, valeurs = example()
    for lecon, valeur in zip(probleme["lecons"], valeurs):
        lecon.update(epinglee=True, creneau={"id": valeur["slot_id"]}, salle={"id": valeur["room_id"]})
    assert refus_epinglees(documents(probleme, valeurs)[0]) is None
    probleme["lecons"][1]["creneau"]["id"] = 1
    assert "v1.4" in refus_epinglees(documents(probleme, valeurs)[0])
