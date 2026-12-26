"""Mutation d'une règle réelle par ligne du tableau du calendrier v1.3."""

from pathlib import Path

import pytest

from bench.verifier import calendar, capacity

from . import test_calendar as cases


def count_each_week(line, replacement):
    return [
        ("def weekly_hard(agenda, params, pairs, peaks):", "def weekly_hard(agenda, params, pairs, peaks, report):"),
        ('weekly_hard(agenda, facts.problem["parametres"], pairs, peaks)',
         'weekly_hard(agenda, facts.problem["parametres"], pairs, peaks, report)'),
        (line, replacement),
    ]


MUTANTS = [
    ("h01-h03", calendar, [
        *count_each_week("pairs[code, key].update(clashes(values))",
                         "for pair in clashes(values): report.add(code, 1, pair)"),
    ], [lambda: cases.test_uniform_calendar_repeats_soft_cost_only(2)]),
    ("h04-h09", calendar, [("hard.h04_capacity,", "")],
     [cases.test_closed_day_keeps_preference_bound_and_capacity_diagnostics]),
    ("h10", calendar, [('sum(n > 0 for n in hits("INDISPONIBLE", p.teachers, p.occupied, dates))',
                        'sum(hits("INDISPONIBLE", p.teachers, p.occupied, dates))')],
     [cases.test_wish_travel_daily_and_soft_aggregation]),
    ("h11", calendar, [("if count >= old_count:", "if count > 0:"),
                       ("count, ids | current if count == old_count else current", "old_count + count, ids | current")],
     [cases.test_wish_travel_daily_and_soft_aggregation]),
    ("h12", calendar, count_each_week(
        'pairs["h12_travel", (kind, key)].update(hard.short_trips(values, params))',
        'for pair in hard.short_trips(values, params): report.add("h12_travel", 1, pair)'),
     [cases.test_wish_travel_daily_and_soft_aggregation]),
    ("s01-s04-s09", calendar, [("soft.s08_room_size, soft.s09_room_change", "soft.s08_room_size")],
     [cases.test_wish_travel_daily_and_soft_aggregation]),
    ("s02", calendar, [("soft.s01_one_campus, soft.s02_distinct_days, soft.s04_gaps",
                        "soft.s01_one_campus, soft.s04_gaps")],
     [cases.test_wish_travel_daily_and_soft_aggregation]),
    ("s03", calendar, [('if calendar.get("cmParRang", False):', "if False:")],
     [cases.test_rank_pairs_meetings_across_weeks_once_per_pair_of_teachings]),
    ("s05-s06", calendar, [('sum(hits(kind, p.teachers, p.occupied, dates))',
                           'sum(n > 0 for n in hits(kind, p.teachers, p.occupied, dates))')],
     [cases.test_wish_travel_daily_and_soft_aggregation]),
    ("s07-s08-s10", capacity, [("repeats = 1 if meetings is None else len(meetings[placement.id])", "repeats = 1")],
     [cases.test_closed_day_keeps_preference_bound_and_capacity_diagnostics]),
    ("P", calendar, [('frozenset(lesson["enseignants"]), active[key]',
                      'frozenset(lesson["enseignants"]), frozenset(meetings.get(key, ()))')],
     [cases.test_closed_day_keeps_preference_bound_and_capacity_diagnostics]),
    ("m01", calendar, [("(missing + 59) // 60", "missing // 60")],
     [cases.test_closed_day_keeps_preference_bound_and_capacity_diagnostics]),
    ("o01-overcapacity", capacity, [('and (meetings is None or not meetings[placement.id].isdisjoint(meetings[other.id]))',
                                   'and True')],
     [cases.test_alternative_room_may_be_busy_in_other_weeks]),
]


@pytest.mark.parametrize("module, edits, witnesses", [
    pytest.param(module, edits, witnesses, id=code) for code, module, edits, witnesses in MUTANTS
])
def test_calendar_rule_mutant_is_killed(module, edits, witnesses, monkeypatch):
    target = Path(module.__file__)
    source = target.read_text(encoding="utf-8")
    for old, new in edits:
        assert source.count(old) == 1
        source = source.replace(old, new)
    mutant = vars(module).copy()
    exec(compile(source, str(target), "exec"), mutant)
    for witness in witnesses:
        witness()
    monkeypatch.setattr(module, "evaluate", mutant["evaluate"])
    for witness in witnesses:
        with pytest.raises(AssertionError):
            witness()
