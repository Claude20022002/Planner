"""Tests du rapport de débit de P2 : médiane appariée et verdict de la question 9, sur des blocs fictifs."""

import json

from bench.runner import p2_debit


def ecrire(dossier, gains):
    with (dossier / "blocs.jsonl").open("w", encoding="utf-8") as sortie:
        for scenario, gain in gains.items():
            for bloc in range(15):
                bruit = 1 + (bloc % 3 - 1) * 0.01
                for bras, secondes in (("avant", 2.0 * bruit), ("apres", 2.0 * bruit / gain)):
                    sortie.write(json.dumps(dict(scenario=scenario, bloc=bloc, bras=bras, coups=3_000_000,
                                                 evaluations=200_000, secondes=secondes, empreinte="e")) + "\n")


def test_verdict_tenu(tmp_path):
    ecrire(tmp_path, {"private-300-tight": 1.0, "private-800-medium": 1.05, "private-2000-tight": 1.4})
    assert p2_debit.rapport(tmp_path) == 0
    rapport = json.loads((tmp_path / "rapport.json").read_text(encoding="utf-8"))
    assert abs(rapport["scenarios"]["private-800-medium"]["coups/s"]["mediane_appariee"] - 1.05) < 1e-3
    assert rapport["verdict"]["tenu"] is True


def test_verdict_non_tenu_sous_le_seuil_ou_le_plancher(tmp_path):
    ecrire(tmp_path, {"private-300-tight": 1.0, "private-800-medium": 1.02, "private-2000-tight": 1.4})
    assert p2_debit.rapport(tmp_path) == 1
    (tmp_path / "rapport.json").unlink()
    ecrire(tmp_path, {"private-300-tight": 0.97, "private-800-medium": 1.10, "private-2000-tight": 1.4})
    assert p2_debit.rapport(tmp_path) == 1
