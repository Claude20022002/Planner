"""Contrôles hors solveur du lanceur E6c et de la lecture des sources ITC."""

from dataclasses import replace
from hashlib import sha256
import json

import pytest

from bench.adapters.records import initial
from bench.public import cbctt
from bench.runner import e6
from bench.verifier import WEIGHTS

ECTT = """\ufeffName: fictif
# Les colonnes supplémentaires du format étendu sont lues comme des extensions.
Courses: 1
Rooms: 1
Days: 1
Periods_per_day: 2
Curricula: 1
Min_Max_Daily_Lectures: 0 2
UnavailabilityConstraints: 1
RoomConstraints: 1

COURSES :
c1 t1 1 1 35 0
ROOMS:
r1 30 1
CURRICULA:
g1 1 c1
UNAVAILABILITY_CONSTRAINTS:
c1 0 1
ROOM_CONSTRAINTS:
c1 r1
END.
"""


def test_grilles_e6c_sans_generer():
    developpement = list(e6.paires())
    scelle = list(e6.paires(jeu="scelle"))
    assert len(scelle) == len(developpement) == 360
    assert len({c.key() for paire in scelle for c in paire}) == 720
    assert scelle == [tuple(replace(c, seed=c.seed + 100, experiment="e6-scelle") for c in p)
                      for p in developpement]
    itc = [c for paire in e6.paires(jeu="itc2007") for c in paire]
    assert len(itc) == len({c.key() for c in itc}) == 120
    assert {c.spec for c in itc} == {f"comp{i:02d}" for i in range(2, 21, 2)}
    assert {(c.solver, c.profile, c.repeat, c.seed, c.variant) for c in itc} == {
        (s, p, r, 0, None) for s in e6.MOTEURS.values() for p in ("core", "full") for r in (1, 2, 3)
    }
    recette = [c for paire in e6.paires(recette=True) for c in paire]
    assert [(c.spec, c.seed, c.profile, c.variant) for c in recette[::2]] == list(e6.RECETTE)
    assert all(c.experiment == "e6-recette" and c.time_limit == 5 and c.repeat == 1 for c in recette)


@pytest.mark.parametrize("graine", (301, 302, 303))
def test_graine_scellee_refusee_par_defaut(monkeypatch, graine):
    def interdire_generation(*args, **kwargs):
        pytest.fail("Le générateur ne doit pas être appelé.")

    monkeypatch.setattr(e6, "generate", interdire_generation)
    with pytest.raises(ValueError, match="hors du jeu"):
        e6.instance_de("S3-easy", graine, "core", None)


def test_lecture_ectt_et_conversion(tmp_path):
    source = tmp_path / "fictif.ectt"
    source.write_text(ECTT, encoding="utf-8")
    lu = cbctt.parse(source)
    assert lu["courses"]["c1"]["students"] == 35
    assert lu["rooms"] == {"r1": 30}
    assert lu["unavailable"] == [("c1", 0, 1)]
    full, core = (e6.instance_itc(source, profil) for profil in ("full", "core"))
    assert full["instance_hash"] != core["instance_hash"]
    poids, defaut = WEIGHTS["s09_room_change"]
    assert full["problem"]["poidsDesRegles"][poids] == defaut
    assert core["problem"]["poidsDesRegles"][poids] == 0
    assert full["expected_feasibility"] == "unknown"
    assert full["meta"]["spec"]["clipped"] == ["c1"]
    assert full["problem"]["lecons"][0]["effectif"] == 30
    source.write_text(ECTT.replace("c1 t1 1 1", "c1 t1 2 1"), encoding="utf-8")
    impossible = e6.instance_itc(source, "core")
    assert impossible["expected_feasibility"] == "infeasible"
    assert any("créneaux disponibles" in cause for cause in impossible["meta"]["spec"]["infaisabilite"])


def test_execution_itc_fictive_conserve_mesure_et_reperes(tmp_path, monkeypatch):
    source = tmp_path / "fictif.ectt"
    source.write_text(ECTT.replace("c1 t1 1 1", "c1 t1 2 1"), encoding="utf-8")
    monkeypatch.setattr(cbctt, "KNOWN", {"fictif": (3, 4)})
    monkeypatch.setattr(e6, "image_digest", lambda _: "sha256:" + "a" * 64)
    monkeypatch.setattr(e6.psutil, "virtual_memory", lambda: type("Memoire", (), {"total": 2**31, "available": 2**31})())
    monkeypatch.setattr(e6.subprocess, "run", lambda cmd, **kw: type("Git", (), {
        "stdout": "revision" if cmd[1] == "rev-parse" else ""
    })())

    def solve(instance, budget, fils, graine, profil, *, moteur, image, telemetrie):
        assert instance["expected_feasibility"] == "infeasible"
        telemetrie.update(verdict="partiel", moteur={"demande": moteur, "utilise": moteur}, budget_accepte=60)
        compte = initial(instance, e6.MOTEURS[moteur], profil, graine, fils, budget, None)
        compte.update(peak_rss_mb=100, image_digest=image, n_unplaced=1)
        return compte, {"assignments": [
            {"lesson_id": "c1-1", "slot_id": 1, "room_id": 1},
            {"lesson_id": "c1-2", "slot_id": None, "room_id": None},
        ]}

    monkeypatch.setattr(e6, "solve", solve)
    paire = tuple(replace(c, spec="fictif") for c in next(e6.paires(jeu="itc2007")))
    destination = tmp_path / "sortie"
    e6.executer([paire], destination, "image", "itc2007", {"fictif": source})
    env = json.loads((destination / "environnement.json").read_text(encoding="utf-8"))
    assert env["sources_itc"] == {"fictif": sha256(source.read_bytes()).hexdigest()}
    lignes = [json.loads(ligne) for ligne in (destination / "passages.jsonl").read_text(encoding="utf-8").splitlines()]
    assert len(lignes) == 2
    for ligne in lignes:
        assert (ligne["cout_itc"], ligne["itc_borne"], ligne["itc_meilleur"]) == (7, 3, 4)
        assert ligne["itc_complet"] is False
        assert ligne["seances_libres_placees"] == 1
        assert ligne["itc_ecretes"] == ["c1"]
        assert ligne["itc_infaisabilite_conversion"]
