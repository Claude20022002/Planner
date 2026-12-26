"""Relations du contrat v1.3, entrées invalides et comparaison à 200 tirages."""

import json
from random import Random

import pytest

from bench.verifier import InputError, verify
from bench.verifier.__main__ import main

from .calendar_oracle import oracle
from .fixtures import assignment, documents, example, lesson, room, slot


def dated(problem, weeks=2, **fields):
    problem["calendrier"] = dict(semaines=weeks, **fields)
    return problem


def check(problem, assignments):
    return verify(*documents(problem, assignments))


@pytest.mark.parametrize("weeks", [1, 2, 62])
def test_uniform_calendar_repeats_soft_cost_only(weeks):
    problem, assignments = example()
    problem["lecons"][0].update(distanciel=True, effectif=28, type="CM", enseignementId=1)
    problem["lecons"][1].update(enseignementId=2)
    problem["salles"][0]["tolerance"] = {"places": 6}
    problem["voeux"] = [dict(type="PREFERE", enseignantId=1, creneauId=2)]
    baseline = check(problem, assignments)
    assert baseline["feasible"] and baseline["objective"] > 0
    report = check(dated(problem, weeks), assignments)
    assert report["hard"] == baseline["hard"]
    assert report["objective"] == weeks * baseline["objective"]
    assert report["preferred_max"] == weeks * baseline["preferred_max"]
    assert report["soft"] == {key: weeks * value for key, value in baseline["soft"].items()}
    assert report["overcapacity"] == baseline["overcapacity"]
    assignments[1]["slot_id"] = 1
    bad = check(problem, assignments)
    del problem["calendrier"]
    assert bad["hard"] == check(problem, assignments)["hard"]
    assert bad["hard"]["h03_group_clash"] == 1


def test_disjoint_masks_reuse_every_resource():
    problem, assignments = example()
    assignments[1]["slot_id"] = 1
    dated(problem)
    for week, l in enumerate(problem["lecons"], 1):
        l["semaines"] = [week]
    assert check(problem, assignments)["feasible"]


def test_leaf_masks_only_filter_the_group_resource():
    problem, assignments = example()
    assignments[1]["slot_id"] = 1
    dated(problem)
    problem["lecons"][0]["semainesParFeuille"] = {"1": [1]}
    problem["lecons"][1]["semainesParFeuille"] = {"1": [2]}
    report = check(problem, assignments)
    assert [report["hard"][k] for k in ("h01_room_clash", "h02_teacher_clash", "h03_group_clash")] == [1, 1, 0]


def test_shrinking_a_mask_on_conflict_free_agendas_is_monotone():
    rng = Random(391)
    for _ in range(50):
        problem, assignments = example()
        dated(problem, 4)
        assignments = [assignment("a", 1), assignment("b", 2, 2)]
        problem["salles"][1]["campusId"] = 2
        problem["voeux"] = [dict(type="INDISPONIBLE", enseignantId=1, creneauId=2,
                                 semaines=rng.sample(range(1, 5), rng.randint(1, 4)))]
        problem["parametres"]["maxMinutesJourGroupe"] = rng.randrange(60, 130)
        before = check(problem, assignments)["hard"]
        problem["lecons"][1]["semaines"] = rng.sample(range(1, 5), rng.randint(1, 3))
        after = check(problem, assignments)["hard"]
        assert all(after[code] <= count for code, count in before.items())


def test_shrinking_a_mask_can_expose_travel_when_placements_overlap():
    problem, _ = example()
    dated(problem)
    problem["creneaux"].append(slot(6, 1, 2, 510))
    problem["lecons"] = [lesson(key) for key in "abc"]
    problem["salles"][1]["campusId"] = 2
    assignments = [assignment("a", 1), assignment("b", 6), assignment("c", 2, 2)]
    before = check(problem, assignments)
    assert before["hard"]["h12_travel"] == 0
    problem["lecons"][1]["semaines"] = [2]
    after = check(problem, assignments)
    assert after["hard"]["h12_travel"] == 2
    assert after["hard_total"] == before["hard_total"] + 2


def test_wish_travel_daily_and_soft_aggregation():
    problem, _ = example()
    dated(problem, 3)
    problem["salles"][1]["campusId"] = 2
    problem["parametres"].update(maxMinutesJourGroupe=60, maxMinutesJourEnseignant=60)
    problem["voeux"] = [dict(type=kind, enseignantId=1, creneauId=1, semaines=[1, 2])
                        for kind in ("INDISPONIBLE", "EVITER", "PREFERE")]
    report = check(problem, [assignment("a", 1), assignment("b", 2, 2)])
    assert [report["hard"][code] for code in ("h10_unavailable", "h11_daily_minutes", "h12_travel")] == [1, 4, 2]
    assert [report["soft"][code] for code in ("s01_one_campus", "s02_distinct_days", "s05_avoid",
                                             "s06_preferred", "s09_room_change")] == [3, 3, 2, 2, 3]


def test_closed_day_keeps_preference_bound_and_capacity_diagnostics():
    problem, assignments = example()
    dated(problem, joursFermes=[dict(semaine=1, jour=1), dict(semaine=2, jour=1)])
    problem["lecons"][0].update(effectif=26, enseignementId=1)
    problem["lecons"][1]["enseignementId"] = 2
    problem["salles"][0]["tolerance"] = {"places": 2}
    problem["salles"][1]["capacite"] = 50
    problem["voeux"] = [dict(type="PREFERE", enseignantId=1, creneauId=1)]
    problem["volumes"] = [dict(enseignementId=1, minutes=61)]
    report = check(problem, assignments)
    assert report["preferred_max"] == 4 and report["soft"]["s06_preferred"] == 0
    assert report["medium"]["m01_missing"] == 2
    assert report["soft"]["s10_overcapacity"] == 0 and len(report["overcapacity"]) == 1
    del problem["salles"][0]["tolerance"]
    assert check(problem, assignments)["hard"]["h04_capacity"] == 1


def test_alternative_room_may_be_busy_in_other_weeks():
    problem, _ = example()
    dated(problem)
    problem["lecons"][0].update(effectif=26, semaines=[1])
    problem["lecons"][1]["semaines"] = [2]
    problem["salles"][0]["tolerance"] = {"places": 1}
    problem["salles"][1]["capacite"] = 26
    assignments = [assignment("a", 1), assignment("b", 1, 2)]
    report = check(problem, assignments)
    assert report["avoidable"] == 1 and report["soft"]["s10_overcapacity"] == 2
    instance, solution = documents(problem, assignments)
    assert verify(instance, dict(solution, overcapacity=[]))["overcapacity_mismatch"]
    problem["lecons"][1]["semaines"] = [1]
    assert check(problem, assignments)["avoidable"] == 0


def test_rank_pairs_meetings_across_weeks_once_per_pair_of_teachings():
    problem, assignments = example()
    dated(problem, 3)
    problem["lecons"][0].update(type="CM", enseignementId=1, semaines=[2, 3],
                                groupes=[1, 2], groupesDirects=[1, 2], feuilles=[1, 2])
    problem["lecons"][1].update(enseignementId=2, semaines=[1, 2, 3],
                                groupes=[1, 2], groupesDirects=[1, 2], feuilles=[1, 2])
    assert check(problem, assignments)["soft"]["s03_cm_first"] == 0
    problem["calendrier"]["cmParRang"] = True
    assert check(problem, assignments)["soft"]["s03_cm_first"] == 2  # une fois par couple, jamais par groupe commun


@pytest.mark.parametrize("field,value", [
    ("semaines", 0), ("semaines", 63), ("semaines", True), ("cmParRang", 1),
    ("joursFermes", [dict(semaine=3, jour=1)]), ("joursFermes", [dict(semaine=1, jour=7)]),
    ("joursFermes", [dict(semaine=1, jour=1)] * 2), ("joursFermes", None),
])
def test_invalid_calendar_dates(field, value):
    problem, assignments = example()
    dated(problem)
    problem["calendrier"][field] = value
    with pytest.raises(InputError):
        check(problem, assignments)


@pytest.mark.parametrize("field,value", [
    ("semaines", []), ("semaines", [1, 1]), ("semaines", [True]), ("semaines", [3]),
    ("semainesParFeuille", {"2": [1]}), ("semainesParFeuille", {"1": [2]}),
    ("semainesParFeuille", {"1": []}),
])
def test_invalid_lesson_and_leaf_masks(field, value):
    problem, assignments = example()
    dated(problem)
    problem["lecons"][0].update(semaines=[1])
    problem["lecons"][0][field] = value
    with pytest.raises(InputError):
        check(problem, assignments)


@pytest.mark.parametrize("extra", [
    {"contraintesDeclarees": []}, {"volumes": [{"enseignementId": 1, "minutes": -1}]},
    {"volumes": [{"enseignementId": 1, "minutes": 30}] * 2},
    {"voeux": [dict(type="EVITER", enseignantId=1, creneauId=1, semaines=[])]},
])
def test_invalid_calendar_cli_exits_two(extra, tmp_path, capsys):
    problem, assignments = example()
    dated(problem).update(extra)
    paths = [tmp_path / name for name in ("instance.json", "solution.json")]
    for path, value in zip(paths, documents(problem, assignments)):
        path.write_text(json.dumps(value), encoding="utf-8")
    assert main(list(map(str, paths))) == 2
    captured = capsys.readouterr()
    assert captured.err and not captured.out


def draw(rng):
    problem, _ = example()
    weeks = range(1, rng.randint(1, 5) + 1)
    dated(problem, len(weeks), cmParRang=rng.choice([False, True]),
          joursFermes=[dict(semaine=w, jour=d) for w in weeks for d in (1, 2) if rng.random() < 0.2])
    problem["salles"] = [room(1, 1, 20), dict(room(2, 2, 25), tolerance={"places": 12}),
                        dict(room(3, 2, 50), type="labo", hard_cap=40), room(4, 2, 35)]
    problem["parametres"].update(maxMinutesJourGroupe=rng.randrange(60, 240),
                                  maxMinutesJourEnseignant=rng.randrange(60, 240), trajets={"1-2": 20})
    assignments, lessons = [], []
    for i in range(rng.randint(2, 7)):
        dates = rng.sample(weeks, rng.randint(1, len(weeks)))
        leaves = rng.sample([1, 2, 3], rng.randint(1, 3))
        teaching = rng.randrange(1, 5)
        l = dict(lesson(str(i)), enseignementId=teaching, coursId=1,
                 type="CM" if teaching <= 2 else rng.choice(["TD", "TP"]),
                 enseignants=rng.sample([1, 2, 3], rng.randint(0, 2)), groupes=leaves + [4],
                 groupesDirects=[4] if len(leaves) > 1 else leaves, feuilles=leaves,
                 longueur=rng.choice([1, 1, 2]), semaines=dates,
                 regime=rng.choice(["initiale", "initiale", None, "autre"]),
                 semainesParFeuille={str(g): rng.sample(dates, rng.randint(1, len(dates)))
                                     for g in leaves if rng.random() < 0.6},
                 typeSalleRequis=rng.choice([None, None, "labo"]),
                 equipementsRequis=rng.choice([[], ["tableau"], ["écran"]]),
                 effectif=rng.randrange(10, 45), distanciel=rng.random() < 0.3)
        placed = assignment(l["id"], rng.randrange(1, 6), rng.choice([1, 2, 3, 4, None]))
        if rng.random() < 0.15:
            l.update(epinglee=True, creneau={"id": placed["slot_id"]},
                     salle={"id": placed["room_id"]} if placed["room_id"] is not None else None)
        assignments.append(placed)
        lessons.append(l)
    problem["lecons"] = lessons
    problem["voeux"] = [dict(type=rng.choice(["INDISPONIBLE", "EVITER", "PREFERE"]),
                             enseignantId=rng.randrange(1, 4), creneauId=rng.randrange(1, 6),
                             semaines=rng.sample(weeks, rng.randint(1, len(weeks))))
                        for _ in range(rng.randint(0, 16))]
    problem["volumes"] = [dict(enseignementId=t, minutes=rng.randrange(500))
                          for t in rng.sample(range(1, 6), rng.randrange(6))]
    return problem, assignments


def test_200_draws_match_dated_oracle_rule_by_rule():
    rng = Random(15037)
    for index in range(200):
        problem, assignments = draw(rng)
        hard, soft, medium, preferred, rows, avoidable, cost = oracle(problem, assignments)
        report = check(problem, assignments)
        for level, expected in (("hard", hard), ("soft", soft)):
            assert {k: n for k, n in report[level].items() if n} == {k: n for k, n in expected.items() if n}, (index, level)
        assert report["medium_total"] == report["medium"]["m01_missing"] == medium, index
        assert (report["preferred_max"], report["overcapacity"], report["avoidable"]) == (preferred, rows, avoidable), index
        assert report["feasible"] == (sum(hard.values()) == sum(report["inherited_violations"].values())), index
        assert report["objective"] == (cost if report["feasible"] else None), index
