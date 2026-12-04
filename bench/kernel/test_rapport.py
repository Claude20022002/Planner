"""Vérifie la restitution v1.4 de l'adaptateur public du noyau."""

from bench.generator import generate
from bench.generator.specs import normalize
from bench.verifier import verify
from bench.verifier.tests.fixtures import documents, example

from . import solve


def test_salle_epinglee_hors_liste_et_occupation():
    instance = generate(dict(normalize("S1-easy"), variant="pinned_missing_room"), seed=1)
    record, solution = solve(instance, 3, 1, 17, "full", stop_first=True)
    assert record["status"] == record["status_claimed"] == "feasible"
    assert record["n_unplaced"] == 0
    rapport = verify(instance, solution)
    assert rapport["feasible"] and record["placed_share"] == rapport["placed_share"]
    assert record["inherited_violations"] == rapport["inherited_violations"] == {"h07_room_required": 1}
    occupation = next(a for a in solution["assignments"] if a["lesson_id"].startswith("cx21-"))
    assert occupation["room_id"] is None and occupation["slot_id"] is not None


def test_grille_vide_rend_le_partiel_et_les_parts_nulles():
    probleme, _ = example()
    probleme["creneaux"] = []
    instance, _ = documents(probleme, [])
    instance["meta"]["scenario"] = "CX-22"
    record, solution = solve(instance, 3, 1, 17, "full")
    assert record["status"] == record["status_claimed"] == "unknown"
    assert record["n_unplaced"] == 2 and record["placed_share"] == {"total": [0, 0], "worst_leaf": [0, 0]}
    assert record["objective"] is None and not record["invalid"]
    assert verify(instance, solution)["partial"]


def test_arret_demande_restitue_un_partiel(tmp_path):
    instance = generate("S1-easy", seed=1)
    signal = tmp_path / "signal"
    signal.touch()
    record, solution = solve(instance, 3, 1, 17, stop_file=signal)
    assert record["status"] == "unknown" and record["nodes_or_iterations"] == 0
    assert verify(instance, solution)["partial"] and record["n_unplaced"] == len(instance["problem"]["lecons"])
