"""Les anciens adaptateurs refusent v1.4 avant de lancer un calcul."""

import pytest

from bench.adapters import cbc, cpsat, highs, proto, scip, timefold
from bench.adapters.common import reconcile
from bench.adapters.pinned import REFUS_EPINGLEES, refus_epinglees
from bench.adapters.records import initial, validate_record
from bench.adapters.timefold.engine import _judge, _Watcher
from bench.generator import generate
from bench.generator.specs import PINNED_VARIANTS, normalize
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson


@pytest.fixture(params=PINNED_VARIANTS, scope="module")
def instance(request):
    return generate(dict(normalize("S1-easy"), variant=request.param), seed=1)


@pytest.mark.parametrize("adapter", [cbc, cpsat, highs, proto, scip, timefold])
def test_adaptateur_refuse_les_variantes_v14(adapter, instance):
    rapport, solution = adapter.solve(instance, 5, 1, 1)
    assert rapport["status"] == "error" and "v1.4" in rapport["error"]
    assert rapport["objective"] is None and solution is None
    assert "placed_share" not in rapport


def test_anciennes_epinglees_saines_acceptees_mais_collision_fixe_refusee():
    probleme, valeurs = example()
    for lecon, valeur in zip(probleme["lecons"], valeurs):
        lecon.update(epinglee=True, creneau={"id": valeur["slot_id"]}, salle={"id": valeur["room_id"]})
    assert refus_epinglees(documents(probleme, valeurs)[0]) is None
    probleme["lecons"][1]["creneau"]["id"] = 1
    assert "v1.4" in refus_epinglees(documents(probleme, valeurs)[0])


def test_occupation_avec_tous_les_champs_historiques_refusee():
    probleme, valeurs = example()
    probleme["lecons"][0].update(type="occupation", epinglee=True, creneau={"id": 1}, salle={"id": 1})
    instance, solution = documents(probleme, valeurs)
    assert verify(instance, solution)["feasible"]
    assert refus_epinglees(instance) == REFUS_EPINGLEES


@pytest.fixture
def trajet_herite():
    probleme, _ = example()
    probleme["salles"][1]["campusId"] = 2
    probleme["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    probleme["lecons"][1].update(epinglee=True, creneau={"id": 2}, salle={"id": 2}, feuilles=[2])
    probleme["lecons"].append(lesson("c"))
    instance, solution = documents(probleme, [assignment("a", 1), assignment("b", 2, 2), assignment("c", 4)])
    instance["meta"]["scenario"] = "miniature"
    assert refus_epinglees(instance) is None
    rapport = verify(instance, solution)
    assert rapport["feasible"]
    assert rapport["hard_total"] == 1 and rapport["inherited_violations"] == {"h12_travel": 1}
    return instance, solution["assignments"]


def test_reconcile_refuse_un_trajet_herite_apres_calcul(trajet_herite):
    instance, affectations = trajet_herite
    rapport = initial(instance, "cpsat", "core", 1, 1, 5, None)
    solution = reconcile(rapport, dict(status_claimed="feasible", assignments=affectations), instance, None, False)
    assert rapport["status"] == "error" and rapport["error"] == REFUS_EPINGLEES
    assert rapport["placed_share"] == dict(total=[180, 180], worst_leaf=[120, 120])
    assert solution is None
    validate_record(rapport)


def test_timefold_refuse_un_trajet_herite_apres_calcul(trajet_herite):
    instance, affectations = trajet_herite
    rapport = initial(instance, "planner", "core", 1, 1, 5, None)
    etat = dict(statut="TERMINE", score="0hard/0medium/0soft", dur=0, lecons=[
        dict(id=ligne["lesson_id"], creneauId=ligne["slot_id"], salleId=ligne["room_id"])
        for ligne in affectations
    ])
    resultat = dict(state=etat, total=0.1, killed=False)
    solution = _judge(rapport, resultat, instance, instance, _Watcher(instance, instance, "planner"), "planner", None)
    assert rapport["status"] == "error" and rapport["error"] == REFUS_EPINGLEES
    assert rapport["placed_share"] == dict(total=[180, 180], worst_leaf=[120, 120])
    assert solution is None
    validate_record(rapport)
