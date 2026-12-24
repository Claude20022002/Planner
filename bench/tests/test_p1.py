"""Vérifie le protocole des graines, l'arrêt partagé, le verdict et le repli sous charge de P1."""

import json
from threading import Barrier

import pytest

from bench.adapters.records import write_json
from bench.runner import e6, p1, p1_rapport


def test_grille_et_alternance():
    cas = p1.grille(p1.DEVELOPPEMENT)
    assert len(set(cas)) == len(cas) == 60
    assert {c[0] for c in cas} == {"S3-easy", "S3-tight", "S5-easy", "S5-tight"}
    assert {c[1] for c in cas} == {201, 202, 203}
    assert {c[2] for c in cas} == {"core"}
    assert {c[3] for c in cas} == set(e6.VARIANTES)
    assert {c[4] for c in cas} == {1}
    assert len(p1.grille(p1.DEVELOPPEMENT, recette=True)) == 2
    assert p1.bras(0) == ("avant", "apres")
    assert p1.bras(1) == ("apres", "avant")
    assert p1.RECHERCHES == {"avant": 1, "apres": 2}


def test_prediction_obligatoire(monkeypatch, capsys, tmp_path):
    sortie = tmp_path / "passages"
    monkeypatch.setattr(p1, "contexte", lambda *_: pytest.fail("La mesure ne devait pas être préparée."))
    with pytest.raises(SystemExit, match="2"):
        p1.main([p1.DEVELOPPEMENT, "--sortie", str(sortie), "--recette"])
    assert "prediction.json est obligatoire" in capsys.readouterr().err
    assert not sortie.exists()


@pytest.mark.parametrize("recette, donnees", [
    (False, {"recette": True}), (True, {}), (False, {"q75": 0.91}),
    (False, {"mediane": "0.95"}), (False, {"q75": float("nan")}),
])
def test_prediction_hors_protocole(tmp_path, recette, donnees):
    chemin = tmp_path / "prediction.json"
    chemin.write_text(json.dumps({"mediane": 0.95, "q75": 0.98, **donnees}), encoding="utf-8")
    with pytest.raises(ValueError):
        p1.lire_prediction(chemin, recette)


@pytest.mark.parametrize("graine", (501, 502, 503))
def test_graines_scellees_refusees_en_developpement(graine):
    with pytest.raises(ValueError, match="Graines hors du jeu"):
        p1.grille(p1.DEVELOPPEMENT, (graine,))
    with pytest.raises(ValueError, match="Cas hors du jeu"):
        p1.instance_de(("S3-easy", graine, "core", None, 1), p1.DEVELOPPEMENT)


def test_confirmation_exige_accord_et_cloisonne_la_grille(capsys, tmp_path):
    cas = p1.grille(p1.VERDICT)
    assert len(cas) == 60
    assert {c[1] for c in cas} == {501, 502, 503}
    with pytest.raises(ValueError, match="réservé à la confirmation"):
        p1.grille(p1.VERDICT, recette=True)
    with pytest.raises(SystemExit, match="2"):
        p1.main([p1.VERDICT, "--developpement", str(tmp_path)])
    assert "accord du chef" in capsys.readouterr().err
    instance = p1.instance_de(cas[0], p1.VERDICT)
    assert instance["meta"]["seed"] == 501
    with pytest.raises(ValueError, match="scellée"):
        e6.instance_de(*cas[0][:4])


@pytest.fixture
def prediction(tmp_path):
    chemin = tmp_path / "prediction.json"
    write_json(chemin, dict(mediane=0.95, q75=0.98, recette=True))
    return chemin


def ligne(cas, bras, cout):
    scenario, tension = cas[0].split("-")
    r = dict(run_id=f"{cas}/{bras}", status="feasible", objective=cout, t_total=50, solver="planner-noyau",
             t_first=1, peak_rss_mb=500, oom=False, error=None, hard_violations={}, medium_penalties={},
             image_digest="sha256:image", host_id="hote", git_sha="revision", campaign=p1.DEVELOPPEMENT, threads=1,
             time_limit=60, instance_hash=str(cas), seed=cas[1], profile=cas[2], scenario=scenario, tension=tension)
    return dict(cas=cas, bras=bras, recherches=p1.RECHERCHES[bras], verdict="resolu", run_record=r,
                variante=cas[3], repetition=cas[4])


@pytest.fixture
def developpement():
    cas = p1.grille(p1.DEVELOPPEMENT)
    env = dict(jeu=p1.DEVELOPPEMENT, cas=cas, recette=False, hote="hote", revision="revision",
               image="sha256:image", prediction=dict(mediane=0.95, q75=0.98, recette=False))
    lignes = [ligne(c, bras, 100 if bras == p1.AVANT else 82 + i % 12)
              for i, c in enumerate(cas) for bras in p1.bras(i)]
    return lignes, env


def test_rapport_favorable(developpement):
    resultat = p1_rapport.rapport(*developpement)
    assert resultat["verdict"] == "FAVORABLE"
    assert len(resultat["criteres"]) == 11 and all(resultat["criteres"].values())
    assert resultat["paires"] == resultat["paires_resolues"] == 60
    assert resultat["mediane"] == pytest.approx(88.5 / 101)
    assert resultat["p_wilcoxon"] < 0.01
    assert set(resultat["familles"]) == {"S3-easy", "S3-tight", "S5-easy", "S5-tight"}


def test_une_seule_famille_echoue(developpement):
    lignes, env = developpement
    for l in lignes:
        if l["cas"][0] == "S5-tight" and l["bras"] == p1.APRES:
            l["run_record"]["objective"] = 104
    refus = p1_rapport.rapport(lignes, env)
    assert refus["verdict"] == "NON FAVORABLE"
    assert [nom for nom, tenu in refus["criteres"].items() if not tenu] == ["familles"]
    assert refus["familles"]["S5-tight"] == pytest.approx(105 / 101)


def test_premiere_solution_seuil_exact(developpement):
    lignes, env = developpement
    apres = [l["run_record"] for l in lignes if l["bras"] == p1.APRES]
    for r in apres:
        r["t_first"] = 1.1
    assert p1_rapport.rapport(lignes, env)["criteres"]["premiere_solution"]
    for r in apres:
        r["t_first"] = 1.1001
    resultat = p1_rapport.rapport(lignes, env)
    assert [nom for nom, tenu in resultat["criteres"].items() if not tenu] == ["premiere_solution"]


def test_non_fiable_avec_faute_nouvelle(developpement):
    lignes, env = developpement
    lignes[0]["fautes_nouvelles"] = 1
    assert p1_rapport.rapport(lignes[:1], env) == {
        "verdict": "NON FIABLE", "passages": [lignes[0]["run_record"]["run_id"]],
    }


def test_non_fiable_avec_invalide_annonce_faisable(developpement):
    lignes, env = developpement
    lignes[0]["verdict"] = "invalide"
    assert p1_rapport.rapport(lignes[:1], env)["verdict"] == "NON FIABLE"


def test_wilcoxon_bilateral():
    assert p1_rapport.wilcoxon(list(range(1, 11))) == pytest.approx(2 / 2**10)
    assert p1_rapport.wilcoxon(list(range(-10, 0))) == pytest.approx(2 / 2**10)
    assert p1_rapport.wilcoxon([0, 0]) == 1


def test_rapprochement_des_parties(developpement, tmp_path):
    lignes, env = developpement
    dossiers = [tmp_path / f"partie{i}" for i in (1, 2)]
    for i, dossier in enumerate(dossiers):
        dossier.mkdir()
        write_json(dossier / "environnement.json", dict(env, partie=f"{i + 1}/2"))
        index = set(env["cas"][i::2])
        (dossier / "passages.jsonl").write_text("\n".join(json.dumps(l) for l in lignes if l["cas"] in index),
                                                encoding="utf-8")
    assert p1_rapport.rapport(*p1_rapport.charger(dossiers[::-1]))["verdict"] == "FAVORABLE"
    with pytest.raises(ValueError, match="Grille incomplète"):
        p1_rapport.rapport(*p1_rapport.charger(dossiers[:1]))
    write_json(dossiers[1] / "environnement.json", dict(env, partie="2/2", revision="autre"))
    with pytest.raises(ValueError, match="manifeste incohérent"):
        p1_rapport.charger(dossiers)


@pytest.mark.parametrize("difference", ("revision", "image", "prediction", "recette", "verdict"))
def test_confirmation_refuse_un_developpement_non_conforme(difference, developpement, tmp_path, monkeypatch, capsys):
    lignes, dev = developpement
    env = dev.copy()
    if difference == "verdict":
        for l in lignes:
            l["run_record"]["objective"] = 100
    else:
        dev[difference] = True if difference == "recette" else "autre"
    chemin = tmp_path / "prediction.json"
    write_json(chemin, env["prediction"])
    monkeypatch.setattr(p1, "contexte", lambda *args: env)
    monkeypatch.setattr(p1_rapport, "charger", lambda *args: (lignes, dev))
    monkeypatch.setattr(p1, "executer", lambda *args: pytest.fail("La confirmation devait être refusée."))
    with pytest.raises(SystemExit, match="2"):
        p1.main([p1.VERDICT, "--accord-chef", "--developpement", str(tmp_path),
                 "--prediction", str(chemin), "--sortie", str(tmp_path / "verdict")])
    assert "développement doit être favorable" in capsys.readouterr().err


def test_confirmation_lancee_apres_developpement_favorable(developpement, tmp_path, monkeypatch):
    lignes, dev = developpement
    chemin = tmp_path / "prediction.json"
    write_json(chemin, dev["prediction"])
    monkeypatch.setattr(p1, "contexte", lambda args, cas, prediction: dict(dev, jeu=args.jeu, cas=cas))
    monkeypatch.setattr(p1_rapport, "charger", lambda *args: (lignes, dev))
    appels = []
    monkeypatch.setattr(p1, "executer", lambda args, env: appels.append(env))
    p1.main([p1.VERDICT, "--accord-chef", "--developpement", str(tmp_path),
             "--prediction", str(chemin), "--sortie", str(tmp_path / "verdict")])
    assert len(appels) == 1 and appels[0]["jeu"] == p1.VERDICT
    assert {c[1] for c in appels[0]["cas"]} == {501, 502, 503}


@pytest.mark.parametrize("faute", (True, False))
def test_arret_partage_avant_le_second_bras(faute, monkeypatch, tmp_path, prediction):
    cas = p1.grille(p1.DEVELOPPEMENT, recette=True)
    mauvais = ligne(cas[0], p1.AVANT, 100)
    mauvais.update(fautes_nouvelles=int(faute), execution_invalide=None if faute else "budget incohérent")
    appels = []

    def passage(*args):
        appels.append(args)
        return mauvais, None

    sortie, partage = tmp_path / "campagne", tmp_path / "arret"
    monkeypatch.setattr(p1, "contexte", lambda *_: {"cas": cas})
    monkeypatch.setattr(p1, "instance_de", lambda *_: {})
    monkeypatch.setattr(p1, "passage", passage)
    message = "NON FIABLE" if faute else "Exécution invalide"
    with pytest.raises(SystemExit, match=message):
        p1.main([p1.DEVELOPPEMENT, "--recette", "--prediction", str(prediction), "--partie", "1/2",
                 "--arret-partage", str(partage), "--sortie", str(sortie)])
    assert len(appels) == 1 and partage.exists()
    assert json.loads((sortie / "arret.json").read_text(encoding="utf-8"))["verdict"] == message


def test_recherches_du_journal_liees_aux_requetes():
    journal = ("INFO Calcul noyau chauffe : 2 recherche(s)\n"
               "INFO Calcul noyau abc : 2 recherche(s)\r\n"
               "INFO Calcul noyau def : 1 recherche(s)\n"
               "WARN Calcul noyau def refusé ou en échec\n")
    assert p1.recherches_journal(journal, ["def", "abc"]) == [1, 2]
    assert p1.recherches_journal(journal, ["absent", "abc"]) == [None, 2]
    assert p1.recherches_journal(journal + "Calcul noyau def : 3 recherche(s)\n", ["def", "abc"]) == [None, 2]


def test_paire_de_charge_concurrente(developpement, monkeypatch):
    _, env = developpement
    cas = [("S5-tight", g, "core", None, 1) for g in (201, 202)]
    env.update(jeu=p1.CHARGE, cas=cas)
    rendez_vous = Barrier(2, timeout=3)

    class Service:
        def solve(self, probleme, secondes, **_):
            assert secondes == 60
            rendez_vous.wait()
            return dict(id=probleme, total=20, post=0.1, trajectory=[])

        def logs(self):
            return "Calcul noyau a : 2 recherche(s)\nCalcul noyau b : 1 recherche(s)\n"

        def peak_mb(self):
            return 639

        def oom_killed(self):
            return False

    monkeypatch.setattr(p1, "initial", lambda *args: {})
    monkeypatch.setattr(p1, "juger", lambda *args: None)
    monkeypatch.setattr(p1, "ligne_de", lambda instance, c, *args: ligne(c, p1.APRES, 50))
    resultat = p1.paire_charge(Service(), [{"problem": "a"}, {"problem": "b"}], env, 1)
    assert resultat["recherches"] == [2, 1]
    assert all(resultat["criteres"].values())


def test_recette_courte_de_la_charge(monkeypatch, tmp_path, prediction):
    budgets = []

    class Service:
        def __init__(self, **reglages):
            assert reglages["env"]["SOLVER_RECHERCHES"] == "2"

        def __enter__(self):
            return self

        def __exit__(self, *_):
            return False

        def solve(self, probleme, secondes, **_):
            budgets.append(secondes)
            return dict(id=probleme, total=4, post=0.1, trajectory=[])

        def logs(self):
            return "Calcul noyau a : 2 recherche(s)\nCalcul noyau b : 1 recherche(s)\n"

        def peak_mb(self):
            return 300

        def oom_killed(self):
            return False

    monkeypatch.setattr(p1, "SolverService", Service)
    monkeypatch.setattr(p1, "_warm_jvm", lambda *_: None)
    monkeypatch.setattr(p1, "contexte", lambda args, cas, pred: dict(jeu=p1.CHARGE, recette=True, cas=cas, image="i"))
    monkeypatch.setattr(p1, "instance_de", lambda cas, *_: {"problem": "ab"[cas[1] - 201]})
    monkeypatch.setattr(p1, "profile_instance", lambda instance, _: instance)
    monkeypatch.setattr(p1, "initial", lambda *args: {})
    monkeypatch.setattr(p1, "juger", lambda *args: None)
    monkeypatch.setattr(p1, "ligne_de", lambda instance, c, *args: dict(ligne(c, p1.APRES, 50), execution_invalide=None))
    sortie = tmp_path / "charge"
    assert p1.main([p1.CHARGE, "--recette", "--prediction", str(prediction), "--sortie", str(sortie)]) == 0
    assert budgets == [5, 5]
    assert len(json.loads((sortie / "charge.json").read_text(encoding="utf-8"))) == 1
    assert p1.budget_charge(False) == (p1.PAIRES_CHARGE, 60)
