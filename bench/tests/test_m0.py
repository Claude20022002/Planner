"""Épreuves de M0 (CX-34) sans Java ni Docker : grilles, graines scellées, parties, rapport, lecture JFR."""

import json

import pytest

from bench.runner import e6, m0, m0_rapport
from bench.runner.m0_profil import analyser


def test_grilles_et_estimation():
    graines = list(m0.cas_graines())
    assert len(graines) == 60 * 5 and len({c for c, _ in graines}) == 60
    assert all(profil == "core" for (_, _, profil, _), _ in graines)
    for instance in {c for c, _ in graines}:
        assert sorted(g for c, g in graines if c == instance) == list(m0.GRAINES_RECHERCHE)
    assert len(m0.cas_reduits()) == 20
    assert len(list(m0.cas_sondage())) == 40 and len(list(m0.cas_temps())) == 60
    estimation = m0.estimer()
    assert estimation["graines"]["calculs"] == 300 and estimation["temps"]["heures"] == round(20 * 105 / 3600, 2)


def test_ordre_tournant_des_graines_et_des_cadences():
    premiers = [g for _, g in list(m0.cas_graines())[::5]]
    assert premiers[:5] == [1, 2, 3, 4, 5]
    cadences = [s for _, s in m0.cas_sondage()]
    assert cadences[:4] == [2.0, 0.2, 0.2, 2.0]


def test_parties_disjointes_et_completes():
    cas = list(m0.cas_graines())
    une, deux = m0.partie(cas, "1/2"), m0.partie(cas, "2/2")
    assert len(une) + len(deux) == len(cas) and not set(map(str, une)) & set(map(str, deux))
    with pytest.raises(ValueError):
        m0.partie(cas, "3/2")


@pytest.mark.parametrize("graine", (*e6.GRAINES_SCELLEES, *e6.GRAINES_VERDICT))
def test_graines_scellees_refusees(graine):
    with pytest.raises(ValueError):
        m0.verifier_graines([(("S3-easy", graine, "core", None), 1)])
    with pytest.raises(ValueError):
        e6.instance_de("S3-easy", graine, "core", None)


def test_graines_de_verdict_disjointes():
    assert set(e6.GRAINES_VERDICT) == {501, 502, 503}
    assert not set(e6.GRAINES_VERDICT) & (set(e6.GRAINES) | set(e6.GRAINES_SCELLEES))


def test_meilleur_de_deux():
    # Coûts 9 et 19 : seule, on tire l'un ou l'autre ; à deux, on garde 9.
    assert m0_rapport.meilleur_de([9, 19], 2) == pytest.approx((10 / 10 + 10 / 20) / 2)
    assert m0_rapport.meilleur_de([4, 4, 4], 2) == 1


def passage(experience, scenario="S3-tight", variante=None, status="feasible", objective=10, medium=0, **extra):
    return dict(experience=experience, scenario=scenario, graine=201, profil="core", variante=variante,
                status=status, objective=objective, medium=medium, **extra)


def ecrire(dossier, experience, lignes):
    (dossier / f"passages-{experience}-1-sur-1.jsonl").write_text(
        "".join(json.dumps(l) + "\n" for l in lignes), encoding="utf-8")


def test_rapport_sur_passages_fictifs(tmp_path):
    ecrire(tmp_path, "graines", [passage("graines", objective=c, graine_recherche=g) for g, c in enumerate((9, 19, 9), 1)]
           + [passage("graines", variante="pinned_healthy", status="timeout", objective=None)])
    ecrire(tmp_path, "temps", [passage("temps", objective=c, budget=b) for b, c in ((15, 21), (30, 13), (60, 13))])
    ecrire(tmp_path, "sondage", [passage("sondage", objective=c, sondage=s, verdict="resolu", utilise="planner-noyau",
                                         t_best=t, cpu_time=60, peak_rss_mb=200)
                                 for s, c, t in ((2.0, 11, 30), (0.2, 9, 40))])
    r = m0_rapport.rapport(tmp_path)
    assert r["graines"]["non_resolus"] == 1 and r["graines"]["meilleur_de_2"]["n"] == 1
    assert r["temps"]["rapports"]["C(15)/C(30)"]["mediane"] == pytest.approx(22 / 14, abs=1e-4)
    assert r["temps"]["rapports"]["C(30)/C(60)"]["mediane"] == 1
    assert r["sondage"]["cout"]["mediane"] == pytest.approx(12 / 10) and r["sondage"]["relais"] == 0
    assert "| meilleur_de_2 | 1 |" in (tmp_path / "rapport.md").read_text(encoding="utf-8")


def test_niveau_moyen_different_ecarte(tmp_path):
    ecrire(tmp_path, "temps", [passage("temps", objective=5, budget=15, medium=1), passage("temps", objective=9, budget=30)])
    assert m0_rapport.rapport(tmp_path)["temps"]["rapports"]["C(15)/C(30)"] is None


def test_lecture_jfr():
    pile = lambda *cadres: "jdk.ExecutionSample {\n  stackTrace = [\n" + "".join(  # noqa: E731
        f"    {c}(int) line: 1\n" for c in cadres) + "  ]\n}\n"
    texte = (pile("ma.hestim.solver.noyau.Voisinages.kempe", "ma.hestim.solver.noyau.Voisinages.proposer")
             + pile("ma.hestim.solver.noyau.Etat.modifier", "ma.hestim.solver.noyau.Recuit.essayer")
             + pile("java.lang.Thread.run"))
    r = analyser(texte, ("Voisinages.kempe", "Recuit.essayer", "Marge.retirerEvitables"))
    assert r["echantillons"] == 2
    assert r["incluses_pct"] == {"Voisinages.kempe": 50.0, "Recuit.essayer": 50.0, "Marge.retirerEvitables": 0.0}
    assert r["propres_pct"][0][1] == 50.0


def test_profil_exige_le_profil_prepare_hors_recette(tmp_path):
    with pytest.raises(SystemExit):
        m0.main(["profil", "--sortie", str(tmp_path / "sortie")])


def test_profil_suppose_genere_le_superieur_prive():
    from bench.runner.m0_profil import instance_privee, profil_suppose

    profil = profil_suppose()
    assert all(p["provenance"] == "assumed" and p["n_obs"] == 0 for p in profil["parameters"].values())
    instance = instance_privee(300, "tight", 201, profil)
    assert instance["problem"]["lecons"] and instance["planted"]["assignments"]
