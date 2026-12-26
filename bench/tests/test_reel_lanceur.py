"""Vérifie le lanceur par les échanges du faux service HTTP d’E6."""

import json
from pathlib import Path

import pytest

from bench.adapters.tests.test_planner_noyau import serveur  # noqa: F401, fixture pytest partagée
from bench.runner import cas_reel

FIXTURES = Path(__file__).resolve().parents[1] / "reel" / "fixtures"


def lignes(chemin):
    return [json.loads(ligne) for ligne in chemin.read_text(encoding="utf-8").splitlines()]


def test_campagne_exige_les_18_semaines_par_defaut():
    with pytest.raises(ValueError, match="exactement"):
        cas_reel.charger(FIXTURES)


def test_reference_integree(tmp_path):
    instance = json.loads((FIXTURES / "instance-w01.json").read_text(encoding="utf-8"))
    instance["planted"] = json.loads((FIXTURES / "reference-w01.json").read_text(encoding="utf-8"))
    (tmp_path / "instance-w01.json").write_text(json.dumps(instance), encoding="utf-8")
    [(n, _, reference)] = cas_reel.charger(tmp_path, (1,))
    assert n == 1 and reference == instance["planted"]


def test_campagne_appariee_avec_succes_relais_et_partiel(serveur, monkeypatch, tmp_path):
    reponse, appels, options = serveur
    identifiant = "sha256:" + "0" * 64
    monkeypatch.setattr(cas_reel, "image_digest", lambda _: identifiant)
    solve = cas_reel.solve
    appels_moteurs = []

    def repondre(instance, budget, fils, graine, profil, *, moteur, image, telemetrie):
        appels_moteurs.append((moteur, graine))
        poses = [(1, 2), (2, 1), (3, 2), (4, 3), (5, 2), (7, 2), (6, 2), (6, 3), (8, 2)]
        if graine == 202:
            poses[3] = (4, None)  # épinglée sans salle, faute héritée
        premier = len(appels_moteurs) == 1
        if premier:
            poses[4] = (None, None)
        utilise = "timefold" if len(appels_moteurs) == 4 else moteur
        reponse.update(statut="NOT_SOLVING", score="0hard/0medium/0soft", valide=not premier,
                       moteur=dict(demande=moteur, utilise=utilise), dur=0, moyen=0, souple=0,
                       lecons=[dict(id=f"l{n}", creneauId=c, salleId=s) for n, (c, s) in enumerate(poses, 1)])
        rep = solve(instance, budget, fils, graine, profil, moteur=moteur, image=image, telemetrie=telemetrie, poll=0)
        assert options == dict(SOLVER_MOTEUR=moteur, limites="e6", image=identifiant)
        return rep

    monkeypatch.setattr(cas_reel, "solve", repondre)
    sortie = tmp_path / "resultats"
    cas_reel.executer(cas_reel.charger(FIXTURES, (1, 2)), sortie, "image-e6")
    passages = lignes(sortie / "passages.jsonl")
    comparaisons = lignes(sortie / "comparaisons.jsonl")
    assert len(passages) == 12 and len(comparaisons) == 14
    assert [p["verdict"] for p in passages[:5]] == ["partiel", "resolu", "resolu", "relais", "resolu"]
    assert appels_moteurs[:6] == [("noyau", 201), ("timefold", 201), ("timefold", 201),
                                 ("noyau", 201), ("noyau", 201), ("timefold", 201)]
    assert appels_moteurs[6:8] == [("timefold", 202), ("noyau", 202)]
    requetes = [donnees for methode, donnees, _ in appels if methode == "POST"]
    assert [requete["dureeSecondes"] for requete in requetes] == [5, 60] * 12
    for gauche, droite in zip(passages[::2], passages[1::2], strict=True):
        assert gauche["run_record"]["instance_hash"] == droite["run_record"]["instance_hash"]
        assert gauche["execution_invalide"] is droite["execution_invalide"] is None
    synthese = json.loads((sortie / "synthese.json").read_text(encoding="utf-8"))
    assert synthese["noyau"]["repetitions"]["2"]["verdicts"] == {"resolu": 1, "relais": 1}
