"""Vérifie chaque critère sur des semaines entièrement synthétiques."""

import json
from pathlib import Path

import pytest

from bench.reel.agreger import agreger
from bench.reel.charger import charger_instance, charger_semaine
from bench.reel.comparer import comparer
from bench.verifier import InputError, verify

FIXTURES = Path(__file__).resolve().parents[1] / "reel" / "fixtures"


def semaine(n):
    return charger_semaine(FIXTURES / f"instance-w{n:02}.json", FIXTURES / f"reference-w{n:02}.json")


@pytest.fixture
def resultat():
    return comparer(*semaine(1))


def test_faisabilite_et_temps(resultat):
    assert resultat["faisable"] is False and resultat["non_fiable"] is False
    controle = comparer(*semaine(1), annonce_faisable=True, t_premier=13, t_meilleur=47)
    assert controle["non_fiable"] is True
    assert controle["temps"] == {"premier_complet": 13, "meilleur": 47}


def test_fautes_dures_et_souples(resultat):
    dures = {code: valeur for code, valeur in resultat["fautes_dures"].items() if valeur}
    assert dures == dict(c01_unassigned_slot=1, h01_room_clash=1, h02_teacher_clash=1,
                         h03_group_clash=1, h04_capacity=1, h07_room_required=1)
    assert resultat["fautes_souples"]["s01_one_campus"] == 2
    assert comparer(*semaine(2))["fautes_heritees"] == {"h07_room_required": 1}


@pytest.mark.parametrize("salle_ombre, conflits_salle", [(2, 0), (1, 1)])
def test_surveillance_declaree_dispensee_du_seul_conflit_enseignant(salle_ombre, conflits_salle):
    instance, solution = semaine(2)
    probleme = instance["problem"]
    principale = dict(probleme["lecons"][0], epinglee=True, creneau={"id": 1}, salle={"id": 1})
    ombre = dict(principale, id="ombre", salle={"id": salle_ombre},
                 feuilles=[], groupes=[], groupesDirects=[])
    tiers = dict(ombre, id="tiers", salle={"id": 3})
    probleme["lecons"] = [principale, ombre, tiers]
    solution["assignments"] = [
        dict(lesson_id=l["id"], slot_id=1, room_id=l["salle"]["id"]) for l in probleme["lecons"]
    ]
    instance["meta"]["spec"]["surveillances"] = {"ombre": principale["id"]}
    resultat = comparer(instance, solution)
    assert resultat["fautes_dures"]["h02_teacher_clash"] == 2
    assert resultat["fautes_heritees"]["h02_teacher_clash"] == 2
    assert resultat["fautes_dures"]["h01_room_clash"] == conflits_salle
    assert verify(instance, solution)["hard"]["h02_teacher_clash"] == 3

    tiers["epinglee"] = False
    assert not comparer(instance, solution, annonce_faisable=True)["faisable"]
    assert comparer(instance, solution)["fautes_dures"]["h02_teacher_clash"] == 2
    instance["meta"]["spec"]["surveillances"]["ombre"] = "inconnue"
    with pytest.raises(InputError, match="incohérente"):
        comparer(instance, solution)


def test_faux_conflits_de_groupes_disjoints(resultat):
    assert resultat["conflits_groupes_disjoints"] == 2


def test_parts_placees(resultat):
    assert resultat["seances_placees"] == {"total": [8, 9], "feuilles": {"10": [5, 6], "11": [4, 4], "20": [1, 1]}}


def test_volumes_par_module(resultat):
    assert resultat["volumes"]["1"] == {"dues": 180, "placees": 90, "ecart": 90}
    assert resultat["volumes"]["2"] == {"dues": 105, "placees": 105, "ecart": 0}


def test_trous_en_minutes(resultat):
    assert resultat["trous"]["10"] == {"1": 90, "2": 0, "6": 0}
    assert resultat["trous"]["11"]["1"] == 165


def test_samedis_par_classe_racine(resultat):
    assert resultat["samedis"] == {"20": 1, "30": 1}


def test_salles_conflits_et_creneaux_superposes(resultat):
    assert resultat["salles"] == dict(avec_salle=7, sans_salle=1, depassements_capacite=1,
                                      depassements_limite=1, occupation=[615, 1935], changements_campus=2)


def test_lecture_refuse_une_empreinte_incompatible(tmp_path):
    instance, _ = semaine(1)
    instance["problem"]["salles"][0]["capacite"] += 1
    chemin = tmp_path / "instance.json"
    chemin.write_text(json.dumps(instance), encoding="utf-8")
    with pytest.raises(InputError, match="empreinte"):
        charger_instance(chemin)


def test_agrege_les_semaines_puis_prend_la_mediane(resultat):
    autre_semaine = comparer(*semaine(2))
    lignes = [dict(moteur="noyau", repetition=n, verdict=verdict, mesures=m)
              for n, verdicts in [(1, ("resolu", "resolu")), (2, ("resolu", "relais")), (3, ("partiel", "resolu"))]
              for verdict, m in zip(verdicts, (resultat, autre_semaine), strict=True)]
    synthese = agreger(lignes)["noyau"]
    assert synthese["medianes"]["mesures"]["seances_placees"]["total"] == [15, 18]
    assert synthese["medianes"]["taux"]["seances_placees"] == 15 / 18
    assert synthese["repetitions"]["2"]["temoins_attribues"] == 1
    assert synthese["repetitions"]["2"]["verdicts"]["relais"] == 1
    assert synthese["medianes"]["temps"]["premier_complet"] == {"semaines": 0, "moyenne": None}


def test_etancheite_comparaison_et_synthese(resultat):
    instance, solution = semaine(1)
    synthese = agreger([dict(moteur="reference", repetition=0, verdict="reference", mesures=resultat)])
    libelles = {solution["solver"], instance["meta"]["scenario"], instance["instance_id"]}
    libelles.update(salle[cle] for salle in instance["problem"]["salles"] for cle in ("nom", "type"))
    for sortie in (resultat, synthese):
        assert all(libelle not in json.dumps(sortie) for libelle in libelles)
