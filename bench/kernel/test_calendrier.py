"""Le format N1 du noyau refuse le calendrier et ne produit aucun fichier."""

import pytest

from bench.generator import generate
from bench.generator.specs import normalize
from bench.kernel import solve
from bench.kernel.export import exporter


def test_calendar_is_rejected_by_export_and_adapter(tmp_path):
    instance = generate(dict(normalize("S1-easy"), calendar="calendar_only"))
    path = tmp_path / "calendar.n1"
    with pytest.raises(ValueError, match="calendrier v1.3"):
        exporter(instance, path)
    assert not path.exists()
    record, solution = solve(instance, 5, 1, 1)
    assert record["status"] == "error" and "calendrier v1.3" in record["error"] and solution is None
