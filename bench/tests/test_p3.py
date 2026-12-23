"""Vérifie le cloisonnement des jeux, l'arrêt et le verdict de CX-36."""

import json
from subprocess import run

import pytest

from bench import kernel
from bench.runner import p3, p3_rapport


def test_grille_et_alternance():
    cas = p3.grille(p3.DEVELOPPEMENT)
    assert len(cas) == 80
    assert sum(c[3] is not None for c in cas) == 48
    assert {c[0] for c in cas if c[0].startswith("comp")} == set(p3.ITC_IMPAIRES)
    assert {c[1] for c in cas} == {201, 202, 203}
    assert {c[2] for c in cas} == {"core"}
    assert {c[4] for c in cas} == {1}
    assert len(p3.grille(p3.DEVELOPPEMENT, recette=True)) == 2
    assert p3.bras(p3.DEVELOPPEMENT, 0) == ("avant", "apres")
    assert p3.bras(p3.DEVELOPPEMENT, 1) == ("apres", "avant")
    assert set(p3.bras(p3.ABLATIONS, 0)) == {"avant", "F2", "F4", "F2,F4"}


@pytest.mark.parametrize("jeu,graine", [
    (p3.CALIBRAGE, 0), (p3.CALIBRAGE, 100), (p3.CALIBRAGE, 201), (p3.CALIBRAGE, 501),
    (p3.DEVELOPPEMENT, 501), (p3.ABLATIONS, 503), (p3.VERDICT, 201), (p3.VERDICT, 504),
])
def test_graines_refusees(jeu, graine):
    with pytest.raises(ValueError, match="Graines hors du jeu"):
        p3.grille(jeu, (graine,))


def test_confirmation_explicitement_autorisee(capsys):
    cas = p3.grille(p3.VERDICT)
    assert {c[1] for c in cas} == {501, 502, 503}
    assert {c[4] for c in cas} == {1, 2, 3}
    with pytest.raises(SystemExit, match="2"):
        p3.main([p3.VERDICT])
    assert "accord du chef" in capsys.readouterr().err


def test_grille_refusee_sans_calibrage(capsys, tmp_path):
    sortie = tmp_path / "sortie"
    with pytest.raises(SystemExit, match="2"):
        p3.main([p3.DEVELOPPEMENT, "--sortie", str(sortie)])
    assert "calibrage.json est obligatoire" in capsys.readouterr().err
    assert not sortie.exists()


def ligne(cas, bras, cout):
    r = dict(run_id=f"{cas}/{bras}", status="feasible", objective=cout, t_total=50,
             t_first=1, peak_rss_mb=500, oom=False, error=None, hard_violations={},
             medium_penalties={}, image_digest="sha256:image", host_id="hote", git_sha="revision",
             campaign=p3.DEVELOPPEMENT, threads=1, time_limit=60, instance_hash=str(cas[:-1]),
             seed=cas[1], profile=cas[2])
    return dict(cas=cas, bras=bras, verdict="resolu", run_record=r, variante=cas[3], repetition=cas[4])


def test_verdict_et_perte_de_faisabilite():
    cas = p3.grille(p3.DEVELOPPEMENT)
    env = dict(jeu=p3.DEVELOPPEMENT, cas=cas, recette=False, hote="hote", revision="revision", image="sha256:image")
    lignes = [ligne(c, bras, cout) for c in cas for bras, cout in (("avant", 100), ("apres", 90))]
    favorable = p3_rapport.rapport(lignes, env)
    assert favorable["verdict"] == "FAVORABLE"
    assert len(favorable["criteres"]) == 11 and all(favorable["criteres"].values())
    assert set(favorable["familles"]) == {"synthétiques", "supérieur privé", "réelles ITC-2007"}
    lignes[1]["verdict"] = "timeout"
    refus = p3_rapport.rapport(lignes, env)
    assert refus["verdict"] == "NON FAVORABLE"
    assert refus["pertes"] == [cas[0]]
    assert not refus["criteres"]["aucune_perte_faisabilite"]


def test_une_famille_au_dessus_de_1_02_refuse():
    """Question 8 : un gain global ne couvre pas une famille dégradée (privé à 107/101)."""
    cas = p3.grille(p3.DEVELOPPEMENT)
    env = dict(jeu=p3.DEVELOPPEMENT, cas=cas, recette=False, hote="hote", revision="revision", image="sha256:image")
    lignes = [ligne(c, bras, 106 if bras == "apres" and c[0].startswith("private") else cout)
              for c in cas for bras, cout in (("avant", 100), ("apres", 50))]
    refus = p3_rapport.rapport(lignes, env)
    assert refus["verdict"] == "NON FAVORABLE" and refus["mediane"] <= 0.95
    assert [k for k, v in refus["criteres"].items() if not v] == ["familles"]
    assert refus["familles"]["supérieur privé"] == pytest.approx(107 / 101)


def test_wilcoxon_cas_exact():
    assert p3_rapport.wilcoxon(list(range(1, 11))) == pytest.approx(2 / 2**10)
    assert p3_rapport.wilcoxon([0, 0]) == 1


@pytest.mark.parametrize("faute_nouvelle", [True, False])
def test_non_fiable_arrete_avant_le_second_bras(monkeypatch, tmp_path, faute_nouvelle):
    cas = p3.grille(p3.DEVELOPPEMENT, recette=True)
    mauvais = ligne(cas[0], "avant", 100)
    if faute_nouvelle:
        mauvais["fautes_nouvelles"] = 1
    else:
        mauvais["verdict"] = "invalide"
    appels = []

    def passage(*args):
        appels.append(args)
        return mauvais, None

    monkeypatch.setattr(p3, "contexte", lambda *_: {"sources": {}})
    monkeypatch.setattr(p3, "instance_de", lambda *_: {})
    monkeypatch.setattr(p3, "passage", passage)
    with pytest.raises(SystemExit, match="NON FIABLE"):
        p3.main([p3.DEVELOPPEMENT, "--recette", "--sortie", str(tmp_path / "campagne")])
    assert len(appels) == 1
    alerte = json.loads((tmp_path / "campagne/arret.json").read_text(encoding="utf-8"))
    assert alerte["verdict"] == "NON FIABLE"
    assert p3_rapport.rapport([mauvais], {})["verdict"] == "NON FIABLE"


def sortie_deterministe(sortie):
    lignes = sortie.splitlines()
    resultat = lignes[0].split()
    return [resultat[:3] + [resultat[4], resultat[6]],
            *[l.split()[::2] if l.startswith("TRACE ") else l for l in lignes[1:]]]


def test_banc_java_sans_lns_et_avec_lns(tmp_path):
    cas = ("S1-easy", 201, "core", None, 1)
    instance = p3.instance_de(cas, p3.DEVELOPPEMENT, {})
    chemin = tmp_path / "instance.n1"
    index = kernel.exporter(instance, chemin, "core")
    cmd = kernel.commande(chemin, "--moves", 5000, "--seed", 41)
    produit = [s.replace("noyau.NoyauBanc", "noyau.Noyau") for s in cmd]
    def lancer(options):
        return run(options, capture_output=True, encoding="utf-8", check=True, timeout=30).stdout
    assert sortie_deterministe(lancer(cmd)) == sortie_deterministe(lancer(produit))
    sortie = lancer([*cmd, "--lns", "--lns-types", "F4", "--lns-taille", "8", "--lns-coups", "5000"])
    resultat, compteurs, _ = kernel.lire_resultat(sortie, index)
    assert resultat["status_claimed"] == "feasible"
    compte = kernel.initial(instance, "kernel", "core", 41, 1, 5, None)
    assert kernel.rapprocher(compte, resultat, instance, None, compteurs, kernel._compteurs)
