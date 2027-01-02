"""Refus explicite du calendrier par les moteurs encore au contrat v1.2."""

import pytest

from bench.adapters import cbc, cpsat, highs, proto, scip, timefold
from bench.adapters.cpsat.model import build
from bench.adapters.milp_model import ModelError, build_model
from bench.generator import generate
from bench.generator.specs import normalize


@pytest.fixture
def calendar():
    return generate(dict(normalize("S1-easy"), calendar="calendar_only"))


@pytest.mark.parametrize("adapter", [cbc, cpsat, highs, proto, scip, timefold])
def test_adapters_reject_calendar_before_starting_solver(adapter, calendar):
    record, solution = adapter.solve(calendar, 5, 1, 1)
    assert record["status"] == "error" and "calendrier v1.3" in record["error"]
    assert solution is None and record["objective"] is None


@pytest.mark.parametrize("builder", [build, build_model])
def test_model_builders_reject_calendar(calendar, builder):
    with pytest.raises(ModelError, match="calendrier v1.3"):
        if builder is build:
            builder(calendar, "core", None)
        else:
            builder(calendar)


def test_null_calendar_is_still_refused_by_key_presence(calendar):
    calendar["problem"]["calendrier"] = None
    record, solution = cpsat.solve(calendar, 5, 1, 1)
    assert record["status"] == "error" and "calendrier v1.3" in record["error"] and solution is None
