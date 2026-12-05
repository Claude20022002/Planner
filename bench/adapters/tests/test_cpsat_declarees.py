"""Confronte les formulations déclarées à l'énumération et au vérificateur."""

from copy import deepcopy
from time import monotonic

import pytest

from bench.adapters import cpsat
from bench.adapters.milp_model import ModelError, profile_instance
from bench.verifier import verify
from bench.verifier.inputs import WEIGHTS
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot

from .fixtures import costs
from .test_adapters import bench_instance

pytest.importorskip("ortools")
from bench.adapters.cpsat import engine
from bench.adapters.cpsat.model import prepare


def miniature(creneaux, noms="ab"):
    probleme, _ = example()
    probleme["creneaux"] = creneaux
    probleme["lecons"] = [dict(lesson(nom), enseignementId=nom, enseignants=[n], feuilles=[],
                             groupes=[], groupesDirects=[]) for n, nom in enumerate(noms, 1)]
    probleme["ressources"] = [dict(nature="ENSEIGNANT", id=n) for n in range(1, len(noms) + 1)]
    probleme["poidsDesRegles"] = {nom: int(code == "s06_preferred") for code, (nom, _) in WEIGHTS.items()}
    return probleme


def voeux(probleme, *paires):
    probleme["voeux"] = [dict(type="PREFERE", enseignantId=enseignant, creneauId=creneau)
                         for enseignant, creneau in paires]


def declarer(probleme, famille, niveau="SOUPLE", **champs):
    probleme["contraintesDeclarees"] = [dict(id="recette", famille=famille, niveau=niveau, poids=7, **champs)]
    return probleme["contraintesDeclarees"][0]


def courts(avec_alternative=True):
    premier = dict(slot(1, 1, 1, 480, 2), finAvecSuivant=601)
    grille = [premier, dict(slot(2, 1, 2, 540), fin=601)]
    if avec_alternative:
        grille += [dict(slot(3, 2, 1, 480, 4), fin=510, finAvecSuivant=540),
                   dict(slot(4, 2, 2, 510), fin=540)]
    probleme = miniature(grille, "a")
    probleme["lecons"][0]["longueur"] = 2
    voeux(probleme, (1, 1))
    return probleme


def creer_cas(formulation, niveau):
    if formulation == "heures":
        probleme = courts()
        declarer(probleme, "PLAFOND", niveau, quoi="HEURES", seuil=1, paquets=[dict(a=["a"])])
    elif formulation == "plage_lecon":
        probleme = courts()
        declarer(probleme, "PLAGE", niveau, lecons=["a"], salles=[], creneaux=[1, 2])
    elif formulation == "plage_salle":
        probleme = miniature([slot(1, 1, 1, 480)], "a")
        probleme["salles"][1].update(capacite=24, tolerance={"places": 1})
        declarer(probleme, "PLAGE", niveau, lecons=["absente"], salles=[1], creneaux=[1])
    elif formulation == "meme_heure":
        probleme = miniature([slot(1, 1, 1, 480), slot(2, 1, 2, 540),
                              dict(slot(3, 1, 1, 480), regime="autre"), dict(slot(4, 1, 2, 540), regime="autre")])
        probleme["lecons"][1]["regime"] = "autre"
        voeux(probleme, (1, 1), (2, 4))
        declarer(probleme, "ENSEMBLE", niveau, relation="EN_MEME_TEMPS", paquets=[dict(a=["a"], b=["b"])])
    elif formulation == "suite":
        probleme = courts(False)
        probleme["lecons"].append(miniature([], "ab")["lecons"][1] | {"regime": "autre"})
        probleme["ressources"].append(dict(nature="ENSEIGNANT", id=2))
        probleme["creneaux"] += [dict(slot(3, 1, 3, 631), regime="autre"), dict(slot(4, 1, 4, 632), regime="autre")]
        voeux(probleme, (2, 3))
        declarer(probleme, "ENSEMBLE", niveau, relation="JAMAIS_A_LA_SUITE", paquets=[dict(a=["a"], b=["b"])])
    else:
        probleme = miniature([slot(1, 1, 1, 480), slot(2, 2, 1, 480)])
        voeux(probleme, (1, 1), (2, 1))
        if formulation == "seances":
            declarer(probleme, "PLAFOND", niveau, quoi="SEANCES", seuil=1, paquets=[dict(a=["a", "b"])])
        else:
            declarer(probleme, "ENSEMBLE", niveau, relation="JAMAIS_LE_MEME_JOUR", paquets=[dict(a=["a"], b=["b"])])
    return probleme


def confronter(probleme, profil="core"):
    instance = bench_instance(probleme)
    attendus = costs(probleme, profil)
    rapport, solution = cpsat.solve(instance, 15, 1, 201, profil)
    assert rapport["instance_hash"] == instance["instance_hash"]
    assert all(rapport[c] is None for c in ("n_vars", "n_bin", "n_int", "n_cont", "n_cons", "nnz", "density"))
    if not attendus:
        assert solution is None and rapport["status"] == "infeasible", rapport
        return None, None
    assert rapport["status"] == "optimal", rapport
    controle = verify(profile_instance(instance, profil), solution)
    assert controle["feasible"] and controle["hard_total"] == 0, controle
    assert rapport["objective"] == rapport["bound"] == min(attendus.values()) == controle["objective"]
    assert rapport["soft_penalties"] == controle["soft"]
    return controle, solution


@pytest.mark.parametrize("formulation", ("seances", "heures", "meme_heure", "meme_jour", "suite", "plage_lecon", "plage_salle"))
@pytest.mark.parametrize("niveau", ("DUR", "SOUPLE"))
@pytest.mark.parametrize("profil", ("core", "full"))
def test_optimum_declare(formulation, niveau, profil):
    probleme = creer_cas(formulation, niveau)
    sans = costs(dict(probleme, contraintesDeclarees=[]), profil)
    avec = costs(probleme, profil)
    assert {a for a in sans if sans[a] == min(sans.values())}.isdisjoint(a for a in avec if avec[a] == min(avec.values()))
    confronter(probleme, profil)


@pytest.mark.parametrize(("exces", "penalite"), ((0, 0), (1, 1), (60, 1), (61, 2)))
def test_arrondi_des_heures(exces, penalite):
    probleme = courts(False)
    # Pour la frontière zéro, utiliser une séance simple de 60 minutes.
    if exces == 0:
        probleme["lecons"][0]["longueur"] = 1
        probleme["creneaux"] = [slot(1, 1, 1, 480)]
    else:
        fin = 540 + exces
        probleme["creneaux"][0].update(fin=510, finAvecSuivant=fin)
        probleme["creneaux"][1].update(debut=510, fin=fin)
    declarer(probleme, "PLAFOND", quoi="HEURES", seuil=1, paquets=[dict(a=["a", "a", "absente"])])
    controle, _ = confronter(probleme)
    assert controle["soft"]["d_plafond"] == penalite


@pytest.mark.parametrize(("pause", "penalite"), ((-1, 0), (0, 1), (30, 1), (31, 0)))
def test_bornes_de_la_suite(pause, penalite):
    probleme = creer_cas("suite", "SOUPLE")
    probleme["creneaux"] = probleme["creneaux"][:2] + [dict(slot(3, 1, 3, 601 + pause), regime="autre")]
    voeux(probleme)
    controle, _ = confronter(probleme)
    assert controle["soft"]["d_ensemble"] == penalite


def test_ensembles_recouvrants_orientes_et_paquets_repetes():
    probleme = miniature([slot(1, 1, 1, 480)])
    paquet = dict(a=["a", "a", "b", "absente"], b=["b", "a", "b"])
    declarer(probleme, "ENSEMBLE", relation="JAMAIS_LE_MEME_JOUR", paquets=[paquet, paquet, dict(a=[], b=["b"])])
    controle, _ = confronter(probleme)
    assert controle["soft"]["d_ensemble"] == 4


def test_synchrone_cote_vide_et_vis_a_vis_partage():
    probleme = miniature([slot(1, 1, 1, 480)], "abc")
    probleme["salles"].append(room(3))
    declarer(probleme, "ENSEMBLE", relation="EN_MEME_TEMPS", paquets=[
        dict(a=["a", "b", "b"], b=["c"]), dict(a=["b", "c", "absente"], b=["b"]), dict(a=[], b=["a"]),
    ])
    controle, _ = confronter(probleme)
    assert controle["soft"]["d_ensemble"] == 1
    probleme["contraintesDeclarees"][0]["niveau"] = "DUR"
    assert confronter(probleme) == (None, None)


def test_plage_discrimine_deux_lecons_autrement_interchangeables():
    probleme = miniature([slot(1, 1, 1, 480), slot(2, 1, 2, 540)])
    a, b = probleme["lecons"]
    a.update({k: v for k, v in b.items() if k != "id"})
    declarer(probleme, "PLAGE", "DUR", lecons=["a", "a", "absente"], salles=[], creneaux=[1, 1])
    _, solution = confronter(probleme)
    assert {a["lesson_id"]: a["slot_id"] for a in solution["assignments"]} == {"a": 2, "b": 1}


def test_plage_double_et_plafond_seances_sur_une_epinglee():
    probleme = courts(False)
    probleme["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 1})
    declarer(probleme, "PLAGE", lecons=["a", "a", "absente"], salles=[], creneaux=[1, 2, 2])
    probleme["contraintesDeclarees"].append(dict(id="séances", famille="PLAFOND", niveau="DUR", quoi="SEANCES",
                                                seuil=1, paquets=[dict(a=["a", "a"])]))
    controle, _ = confronter(probleme)
    assert controle["soft"]["d_plage"] == 2
    probleme["contraintesDeclarees"][0].update(salles=[1], niveau="DUR")
    confronter(probleme)


def test_plage_salle_distanciel_sans_affectation_de_salle():
    probleme = creer_cas("plage_salle", "DUR")
    probleme["salles"] = probleme["salles"][:1]
    probleme["lecons"][0]["distanciel"] = True
    _, solution = confronter(probleme)
    assert solution["assignments"] == [assignment("a", 1, None)]
    probleme["contraintesDeclarees"][0].update(creneaux=[], lecons=["a"], salles=[])
    confronter(probleme)


@pytest.mark.parametrize(("formulation", "positions"), (
    ("seances", [(1, 1), (1, 2)]), ("heures", [(1, 1)]), ("meme_jour", [(1, 1), (1, 2)]),
    ("suite", [(1, 1), (3, 2)]), ("plage_lecon", [(1, 1)]), ("meme_heure", [(1, 1)]),
))
def test_refus_herite_nomme(formulation, positions):
    probleme = creer_cas(formulation, "DUR")
    for lecon, (h, salle) in zip(probleme["lecons"], positions):
        lecon.update(epinglee=True, creneau={"id": h}, salle={"id": salle})
    instance = bench_instance(probleme)
    rapport, solution = cpsat.solve(instance, 15, 1, 201)
    assert solution is None and rapport["status"] == "error" and "recette" in rapport["error"]
    assert ("Q39" if formulation == "meme_heure" else "faute héritée") in rapport["error"]
    with pytest.raises(ModelError, match="recette"):
        prepare(instance, "core")


def test_synchrone_epinglee_couverte_par_une_epinglee():
    probleme = creer_cas("meme_heure", "DUR")
    for lecon, h, salle in zip(probleme["lecons"], (1, 3), (1, 2), strict=True):
        lecon.update(epinglee=True, creneau={"id": h}, salle={"id": salle})
    confronter(probleme)


@pytest.mark.parametrize("motif", ("MOYEN", "REPARTITION", "SEANCES_A_LA_SUITE", "calendrier"))
def test_refus_hors_perimetre(motif):
    probleme = creer_cas("seances", "DUR")
    regle = probleme["contraintesDeclarees"][0]
    if motif == "calendrier":
        probleme["calendrier"] = {}
    elif motif == "REPARTITION":
        regle.update(famille=motif, ecart=2)
    elif motif == "MOYEN":
        regle["niveau"] = motif
    else:
        regle["quoi"] = motif
    instance = bench_instance(probleme)
    rapport, solution = cpsat.solve(instance, 15, 1, 201)
    assert rapport["status"] == "error" and solution is None
    assert "recette" in rapport["error"] and motif in rapport["error"]
    with pytest.raises(ModelError, match="recette"):
        prepare(instance, "core")


@pytest.mark.parametrize("poids", (2**53 + 1, 2**64))
def test_refus_cout_non_representable(poids):
    probleme = miniature([slot(1, 1, 1, 480)], "a")
    declarer(probleme, "PLAGE", lecons=["a"], creneaux=[1], salles=[])["poids"] = poids
    rapport, solution = cpsat.solve(bench_instance(probleme), 15, 1, 201)
    assert rapport["status"] == "error" and solution is None
    assert "recette" in rapport["error"] and "précision entière" in rapport["error"]


def test_pas_de_témoin_preliminaire_et_pas_de_matrice_milp(tmp_path, monkeypatch):
    probleme = creer_cas("plage_salle", "SOUPLE")
    instance = bench_instance(probleme)

    def hors_modele(*args):
        pytest.fail("Le modèle incomplet ou la complexité MILP a été demandé.")

    monkeypatch.setattr(engine, "WITNESS_PROBE_LESSONS", 1)
    monkeypatch.setattr(engine, "room_domains", hors_modele)
    monkeypatch.setattr(engine, "complexity", hors_modele)
    for cas in (instance, deepcopy(instance)):
        if cas is not instance:
            cas["problem"]["lecons"][0]["regime"] = "interdit"
            cas, _ = documents(cas["problem"], [])
        start = monotonic()
        request = dict(instance=cas, warm_start=None, profile="core", threads=1, seed=1, limit=10)
        resultat = engine.optimize(request, tmp_path, start, start)
        assert resultat["status_claimed"] == ("optimal" if cas is instance else "infeasible")
