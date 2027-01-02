"""Épreuves du verdict E6 sur des traces fictives, sans aucun jeu scellé."""

from copy import deepcopy
import inspect
import json

import pytest

from bench.runner import e6, e6_rapport as analyse


def paire_fictive(c):
    """Un passage résolu fictif par cellule de la grille."""
    demande = next(m for m, s in e6.MOTEURS.items() if s == c.solver)
    scenario, tension = (c.spec, "real") if c.experiment == "e6-itc2007" else c.spec.split("-")
    return dict(
        run_record=dict(run_id=c.key(), scenario=scenario, tension=tension, seed=c.seed, profile=c.profile, solver=c.solver,
                        campaign=c.experiment, instance_hash=f"{c.spec}-{c.seed}-{c.profile}-{c.variant}",
                        time_limit=c.time_limit, threads=c.threads, image_digest="image", host_id="poste",
                        git_sha="revision", status="feasible", status_claimed="NOT_SOLVING 0hard/0medium/0soft",
                        objective=9, hard_violations={"c02_unknown_reference": 0}, inherited_violations={},
                        medium_penalties={}, oom=False, peak_rss_mb=200, t_total=10, t_first=1, error=None),
        repetition=c.repeat, variante=c.variant, verdict="resolu", fautes_nouvelles=0,
        budget_accepte=c.time_limit, moteur={"demande": demande, "utilise": demande},
    )


def trace_recette():
    lignes = [paire_fictive(c) for p in e6.paires(recette=True) for c in p]
    env = dict(campagne="e6-recette", image="image", host_id="poste", git_sha="revision", calculs=6)
    return lignes, env


def test_rapport_fictif_jsonl(tmp_path):
    lignes, env = trace_recette()
    for nom, contenu in (("environnement.json", json.dumps(env)),
                         ("passages.jsonl", "\n".join(map(json.dumps, lignes)))):
        (tmp_path / nom).write_text(contenu, encoding="utf-8")
    assert analyse.main([str(tmp_path)]) == 0
    resultat = json.loads((tmp_path / "rapport.json").read_text(encoding="utf-8"))
    assert (resultat["verdict"], resultat["passages"], resultat["paires"]) == ("reussi", 6, 3)
    assert all(set(p["criteres"].values()) == {True} for p in resultat["profils"].values())
    assert "niveau moyen et cout · tenu" in (tmp_path / "rapport.md").read_text(encoding="utf-8")


@pytest.mark.parametrize("champ,valeur,motif", [
    ("budget_accepte", 6, "budget"),
    ("host_id", "ailleurs", "hôte"),
    ("threads", 2, "fils"),
    ("instance_hash", "autre", "empreinte"),
    ("image_digest", "autre", "image"),
    ("moteur", None, "moteur absent"),
    ("http_code", 503, "incident"),
])
def test_execution_invalide(champ, valeur, motif):
    lignes, env = trace_recette()
    ligne = lignes[0]["run_record"] if champ in lignes[0]["run_record"] else lignes[0]
    ligne[champ] = valeur
    resultat = analyse.rapport(lignes, env)
    assert resultat["verdict"] == "execution_invalide"
    assert any(motif in e for e in resultat["erreurs"])


def test_doublon_et_paire_manquante():
    lignes, env = trace_recette()
    lignes[-1] = deepcopy(lignes[0])
    resultat = analyse.rapport(lignes, env)
    assert resultat["verdict"] == "execution_invalide"
    assert any("double" in e for e in resultat["erreurs"])
    assert any("incomplètes" in e for e in resultat["erreurs"])


def test_rapport_itc_fictif():
    lignes = [paire_fictive(c) for p in e6.paires(jeu="itc2007") for c in p]
    for ligne in lignes:
        ligne.update(cout_itc=12, itc_borne=6, itc_meilleur=7, itc_infaisabilite_conversion=[])
    env = dict(campagne="e6-itc2007", image="image", host_id="poste", git_sha="revision", calculs=120,
               sources_itc={nom: "a" * 64 for nom in e6.ITC})
    resultat = analyse.rapport(lignes, env)
    assert (resultat["verdict"], resultat["paires"], len(resultat["itc"])) == ("reussi", 60, 120)
    env["sources_itc"].pop(e6.ITC[0])
    assert analyse.rapport(lignes, env)["verdict"] == "execution_invalide"


def test_completude_par_variante_meme_si_le_profil_tient():
    lignes = [paire_fictive(c) for p in e6.paires() for c in p]
    ligne = next(l for l in lignes if l["run_record"]["profile"] == "core"
                 and l["run_record"]["solver"] == analyse.NOYAU and l["variante"] == "pinned_healthy")
    ligne.update(verdict="timeout", arret_externe=True)
    env = dict(image="image", host_id="poste", git_sha="revision", calculs=720)
    resultat = analyse.rapport(lignes, env)
    assert not resultat["erreurs"]
    assert resultat["profils"]["core"]["noyau"]["taux"]["resolu"] >= 0.95
    assert resultat["profils"]["core"]["criteres"]["completude"] is False


def test_resultat_invalide_est_impute_et_explique():
    lignes, env = trace_recette()
    n = next(l for l in lignes if l["run_record"]["solver"] == analyse.NOYAU)
    n.update(verdict="invalide", fautes_nouvelles=2)
    n["run_record"].update(status_claimed="NOT_SOLVING -3hard/0medium/0soft", status="unknown",
                           hard_violations={"h01_room_clash": 3}, inherited_violations={"h01_room_clash": 1})
    resultat = analyse.rapport(lignes, env)
    assert not resultat["erreurs"]
    assert resultat["invalides"][0]["accord"] is True
    assert resultat["invalides"][0]["fautes_recomptees"] == 3
    assert analyse.par10(n) == 600


def test_planning_partiel_exige_une_seance_libre():
    n = paire_fictive(next(c for c in next(e6.paires()) if c.solver == analyse.NOYAU))
    n["run_record"]["status"] = "unknown"
    n.update(verdict="partiel", cout_partiel=0, seances_libres_placees=0)
    assert not analyse.utilisable(n)
    n["seances_libres_placees"] = 1
    assert analyse.utilisable(n)
    n["verdict"] = "relais"
    assert not analyse.utilisable(n)


@pytest.mark.parametrize("critere,modifs,original,mutation", [
    ("completude", {"verdict": "timeout"}, "Fraction(95, 100)),", "Fraction(0, 100)),"),
    ("planning_utilisable", {"verdict": "timeout", "status": "timeout"}, "inutilisables == 0", "inutilisables <= 1"),
    ("fautes_nouvelles", {"hard_violations": {"c02_unknown_reference": 1}},
     "nouvelles == c02 == erreurs_temoin == 0", "nouvelles == erreurs_temoin == 0"),
    ("relais", {"verdict": "relais"}, 'get("relais", 0) == 0', 'get("relais", 0) <= 1'),
    ("memoire", {"peak_rss_mb": 1024}, 'n["pic_mio"] < 1024', 'n["pic_mio"] <= 1024'),
    ("temps", {"t_total": 11.01}, 'Fraction(11, 10) * Fraction(str(t["par10_median"]))',
     'Fraction(12, 10) * Fraction(str(t["par10_median"]))'),
    ("niveau_moyen_et_cout", {"objective": 11}, "ratio_cout <= Fraction(11, 10)", "ratio_cout <= Fraction(12, 10)"),
])
def test_un_mutant_par_seuil(critere, modifs, original, mutation):
    paire = sorted(map(paire_fictive, next(e6.paires())), key=lambda l: l["run_record"]["solver"])
    assert set(analyse.evaluer([paire])["criteres"].values()) == {True}
    noyau = paire[0]
    for champ, valeur in modifs.items():
        (noyau if champ in noyau else noyau["run_record"])[champ] = valeur
    assert analyse.evaluer([paire])["criteres"][critere] is False
    source = inspect.getsource(analyse.evaluer)
    assert source.count(original) == 1
    espace = vars(analyse).copy()
    exec(compile(source.replace(original, mutation), "<mutation>", "exec"), espace)
    assert espace["evaluer"]([paire])["criteres"][critere] is True
