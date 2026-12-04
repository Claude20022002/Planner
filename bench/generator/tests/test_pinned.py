"""Compare les certificats plantés au vérificateur sur des graines publiques."""

import pytest

from bench.generator import generate, permute, relabel
from bench.generator.specs import normalize
from bench.verifier import verify


@pytest.mark.parametrize("seed", [1, 31, 99])
@pytest.mark.parametrize("variante,attendu", [
    ("pinned_healthy", {}),
    ("pinned_room_clash", {"h01_room_clash": 1}),
    ("pinned_alternating", {"h02_teacher_clash": 1}),
    ("pinned_unavailable", {"h10_unavailable": 1}),
    ("pinned_missing_room", {"h07_room_required": 1}),
    ("pinned_daily", {"h11_daily_minutes": 2}),
    ("pinned_travel", {"h12_travel": 1}),
])
def test_fautes_plantees(variante, attendu, seed):
    base = generate("S1-easy", seed=seed)
    spec = dict(normalize("S1-easy"), variant=variante)
    instance = generate(spec, seed=seed)
    temoin = instance["planted"]
    assert temoin["assignments"][:len(base["planted"]["assignments"])] == base["planted"]["assignments"]
    assert instance["meta"]["planted_inherited_violations"] == attendu
    rapport = verify(instance, temoin)
    assert rapport["inherited_violations"] == attendu
    assert rapport["hard_total"] == sum(attendu.values())
    assert rapport["feasible"] and rapport["n_unplaced"] == 0


def test_semaines_alternees_emises_comme_deux_motifs_sans_calendrier():
    instance = generate(dict(normalize("S1-easy"), variant="pinned_alternating"), seed=1)
    probleme = instance["problem"]
    a, b = (lecon for lecon in probleme["lecons"] if lecon["epinglee"])
    assert a["creneau"] == b["creneau"] and a["enseignants"] == b["enseignants"]
    assert a["salle"] != b["salle"] and a["feuilles"] != b["feuilles"]
    assert "calendrier" not in probleme and all("semaines" not in lecon for lecon in (a, b))


def test_renommer_et_permuter_preserve_la_salle_hors_liste_et_son_certificat():
    instance = generate(dict(normalize("S1-easy"), variant="pinned_missing_room"), seed=1)
    transformee, _ = relabel(permute(instance, 5), 7)
    rapport = verify(transformee, transformee["planted"])
    assert rapport["feasible"]
    assert rapport["inherited_violations"] == transformee["meta"]["planted_inherited_violations"] == {"h07_room_required": 1}
