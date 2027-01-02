"""Vérifie les identifiants et les témoins multi-campus du contrat v1.1."""

from itertools import product

from bench.generator import generate, relabel
from bench.generator.edge_cases import unknown_pinned_slot
from bench.generator.planting import room_layout
from bench.generator.specs import normalize
from bench.verifier import verify


def assert_reference_types(instance):
    problem = instance["problem"]
    for slot in problem["creneaux"]:
        assert type(slot["id"]) is int
        assert slot["suivantId"] is None or type(slot["suivantId"]) is int
    for room in problem["salles"]:
        assert type(room["id"]) is int
        assert type(room["campusId"]) is int
    for resource in problem["ressources"]:
        assert type(resource["id"]) is int
    for wish in problem["voeux"]:
        assert type(wish["enseignantId"]) is int
        assert type(wish["creneauId"]) is int
    for lesson in problem["lecons"]:
        assert type(lesson["id"]) is str
        assert type(lesson["enseignementId"]) is int
        assert type(lesson["coursId"]) is int
        for field in ("enseignants", "groupes", "groupesDirects", "feuilles"):
            assert all(type(value) is int for value in lesson[field])
        for field in ("creneau", "salle"):
            if field in lesson:
                assert type(lesson[field]["id"]) is int
    for constraint in problem.get("contraintesDeclarees", ()):
        assert type(constraint["id"]) is int
        assert all(type(value) is str for value in constraint["lecons"])
        assert all(type(value) is int for field in ("creneaux", "salles") for value in constraint[field])
    if instance["planted"] is not None:
        for assignment in instance["planted"]["assignments"]:
            assert type(assignment["lesson_id"]) is str
            assert type(assignment["slot_id"]) is int
            assert type(assignment["room_id"]) is int


def test_service_identifier_types():
    config = dict(normalize("S1-tight"), n_campus=2, n_declared=2)
    instance = generate(config, seed=2)
    for case in (instance, relabel(instance, 7)[0], unknown_pinned_slot()):
        assert_reference_types(case)


def test_group_hierarchy():
    lessons = generate("S1-tight")["problem"]["lecons"]
    for lesson in lessons:
        direct, = lesson["groupesDirects"]
        leaves = set(lesson["feuilles"])
        if lesson["type"] == "CM":
            block = (direct - 1_000_000) // 7
            assert leaves == set(range(1 + 4 * block, 5 + 4 * block))
            expected = {direct, direct + 1, direct + 2} | leaves
        elif lesson["type"] == "TD":
            root = 1_000_000 + 7 * ((min(leaves) - 1) // 4)
            expected = leaves | {direct, root}
        else:
            assert leaves == {direct}
            root = 1_000_000 + 7 * ((direct - 1) // 4)
            expected = {direct, root, root + 1 + ((direct - 1) % 4) // 2}
        assert set(lesson["groupes"]) == expected
        assert len(lesson["groupes"]) == len(expected)


def test_multicampus_tight_witnesses():
    for scale, campus, seed in product(range(1, 4), (2, 3), range(1, 4)):
        spec = dict(normalize(f"S{scale}-tight"), n_campus=campus)
        instance = generate(spec, seed=seed)
        assert abs(instance["meta"]["rho"] - spec["rho"]) <= .03
        assert {l["type"] for l in instance["problem"]["lecons"]} == {"CM", "TD", "TP"}
        assert verify(instance, instance["planted"])["feasible"]


def test_room_types_cover_each_campus_when_inventory_permits():
    for room_count, campus_count in ((3, 1), (5, 2), (5, 3), (6, 2), (9, 3), (10, 3), (30, 3)):
        layout = list(room_layout(room_count, campus_count))
        assert len(layout) == room_count
        assert {campus for _, campus in layout} == set(range(1, campus_count + 1))
        if room_count >= 3 * campus_count:
            for campus in range(1, campus_count + 1):
                assert {kind for kind, location in layout if location == campus} == {"amphi", "salle", "labo"}
