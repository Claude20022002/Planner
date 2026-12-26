"""Éprouve les placements fixes, les fautes héritées et les plannings partiels."""

from copy import deepcopy

import pytest

from bench.verifier import InputError, verify

from .fixtures import assignment, documents, example, lesson, room, slot


def epingler(lecon, creneau, salle):
    lecon.update(epinglee=True, creneau={"id": creneau}, salle={"id": salle})


def test_occupation_sans_champs_facultatifs_garde_le_comportement_td():
    probleme, valeurs = example()
    probleme["lecons"][0]["type"] = "CM"
    valeurs.reverse()
    valeurs[0]["slot_id"], valeurs[1]["slot_id"] = 1, 4
    lecon = probleme["lecons"][1]
    attendu = verify(*documents(probleme, valeurs))
    assert attendu["soft"]["s03_cm_first"] == 1
    lecon["type"] = "occupation"
    del lecon["typeSalleRequis"], lecon["equipementsRequis"]
    copie = deepcopy(probleme)
    assert verify(*documents(probleme, valeurs)) == attendu
    assert probleme == copie


def test_salle_hors_liste_se_compte_h07_et_occupe_les_ressources():
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 1, 999)
    valeurs[0]["room_id"] = None
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["inherited_violations"] == {"h07_room_required": 1}
    assert rapport["hard"]["c02_unknown_reference"] == 0
    assert rapport["feasible"]
    valeurs[1].update(slot_id=1, room_id=2)
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["h02_teacher_clash"] == rapport["hard"]["h03_group_clash"] == 1
    assert rapport["hard"]["h01_room_clash"] == 0
    assert not rapport["feasible"]


@pytest.mark.parametrize("deplacement", [{"slot_id": 2}, {"room_id": 2}, {"slot_id": None, "room_id": None}])
def test_epinglee_deplacee_ou_retiree_reste_c02(deplacement):
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 1, 1)
    valeurs[0].update(deplacement)
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["c02_unknown_reference"] == 1
    assert not rapport["feasible"] and not rapport["partial"]


def test_creneau_epingle_inconnu_refuse_meme_si_solution_change_le_creneau():
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 999, 1)
    with pytest.raises(InputError, match="Créneau de référence inconnu"):
        verify(*documents(probleme, valeurs))


@pytest.mark.parametrize("date", [False, True])
def test_paires_en_conflit_partagees_par_occurrence(date):
    probleme, valeurs = example()
    probleme["lecons"].append(lesson("c"))
    epingler(probleme["lecons"][0], 1, 1)
    epingler(probleme["lecons"][1], 1, 1)
    valeurs[1]["slot_id"] = 1
    valeurs.append(assignment("c", 1))
    if date:
        probleme["calendrier"] = {"semaines": 2}
    rapport = verify(*documents(probleme, valeurs))
    for code in ("h01_room_clash", "h02_teacher_clash", "h03_group_clash"):
        assert rapport["hard"][code] == 3
        assert rapport["inherited_violations"][code] == 1
    assert not rapport["feasible"]


def journee_depassee():
    probleme, _ = example()
    probleme["creneaux"] = [slot(i, 1, i, 480 + 60 * (i - 1)) for i in range(1, 4)]
    probleme["lecons"].append(lesson("c"))
    for i, lecon in enumerate(probleme["lecons"], 1):
        lecon.update(feuilles=[i], groupesDirects=[i])
        if i < 3:
            epingler(lecon, i, 1)
    probleme["parametres"]["maxMinutesJourEnseignant"] = 60
    return probleme


def test_h11_journee_entiere_devient_nouvelle_avec_une_lecon_libre():
    probleme = journee_depassee()
    valeurs = [assignment("a", 1), assignment("b", 2), assignment("c", None, None)]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["h11_daily_minutes"] == 2
    assert rapport["inherited_violations"] == {"h11_daily_minutes": 2}
    assert rapport["partial"]
    valeurs[2] = assignment("c", 3)
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["h11_daily_minutes"] == 3
    assert rapport["inherited_violations"] == {}
    assert not rapport["feasible"]


@pytest.mark.parametrize("longueur,classement", [(60, 0), (30, 2)])
def test_h11_calendrier_compte_le_pic_et_departage_les_egalites(longueur, classement):
    probleme = journee_depassee()
    probleme["calendrier"] = {"semaines": 2}
    probleme["lecons"][1]["semaines"] = [1]
    probleme["lecons"][2]["semaines"] = [2]
    probleme["creneaux"][2]["fin"] = probleme["creneaux"][2]["debut"] + longueur
    valeurs = [assignment("a", 1), assignment("b", 2), assignment("c", 3)]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["h11_daily_minutes"] == 2
    assert rapport["inherited_violations"].get("h11_daily_minutes", 0) == classement


def test_h12_intercaler_une_lecon_recalcule_les_paires_de_campus():
    probleme = journee_depassee()
    probleme["parametres"].update(maxMinutesJourEnseignant=480, trajetDefautMinutes=0, trajets={"1-2": 121})
    probleme["creneaux"] = [slot(1, 1, 1, 480), slot(2, 1, 2, 570), slot(3, 1, 3, 660)]
    probleme["salles"] = [room(1, 1), room(2, 2)]
    epingler(probleme["lecons"][1], 3, 2)
    valeurs = [assignment("a", 1), assignment("b", 3, 2), assignment("c", None, None)]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["inherited_violations"] == {"h12_travel": 1}
    assert rapport["details"]["h12_travel"] == ["a", "b"]
    valeurs[2] = assignment("c", 2, 1)
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["h12_travel"] == 1
    assert rapport["inherited_violations"] == {}
    assert rapport["details"]["h12_travel"] == ["b", "c"]
    assert not rapport["feasible"]


def test_partiel_sans_faute_nouvelle_reste_unknown():
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 1, 1)
    valeurs[1] = assignment("b", None, None)
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["partial"] and rapport["n_unplaced"] == 1
    assert rapport["status"] == "unknown" and not rapport["feasible"]
    assert rapport["objective"] is None


def paquet(relation, a, b):
    return dict(id=1, famille="ENSEMBLE", niveau="DUR", relation=relation, paquets=[dict(a=a, b=b)])


def test_en_meme_temps_refuse_un_paquet_a_moitie_place_meme_sans_compteur_d_ensemble():
    probleme, valeurs = example()
    probleme["lecons"].append(lesson("c"))
    probleme["lecons"][1].update(enseignants=[2], feuilles=[2])
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a", "c"], ["b"])]
    valeurs[1] = assignment("b", 1, 2)
    valeurs.append(assignment("c", None, None))
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["d_ensemble"] == 0
    assert rapport["n_unplaced"] == 1 and not rapport["partial"] and not rapport["feasible"]
    valeurs[0] = assignment("a", None, None)
    valeurs[1] = assignment("b", None, None)
    assert verify(*documents(probleme, valeurs))["partial"]


@pytest.mark.parametrize("nb_epinglees,attendu", [(1, 0), (2, 2)])
def test_en_meme_temps_compte_les_deux_lecons_du_couple(nb_epinglees, attendu):
    probleme, valeurs = example()
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a"], ["b"])]
    for lecon, valeur in zip(probleme["lecons"][:nb_epinglees], valeurs):
        epingler(lecon, valeur["slot_id"], valeur["room_id"])
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["d_ensemble"] == 2
    assert rapport["inherited_violations"].get("d_ensemble", 0) == attendu


def test_en_meme_temps_tient_compte_de_tous_les_vis_a_vis_places():
    probleme, valeurs = example()
    probleme["lecons"].append(lesson("c"))
    for lecon, valeur in zip(probleme["lecons"][:2], valeurs):
        epingler(lecon, valeur["slot_id"], valeur["room_id"])
    valeurs.append(assignment("c", 5, 2))
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a"], ["b", "c"])]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["d_ensemble"] == 3
    assert rapport["inherited_violations"] == {"d_ensemble": 1}
    assert not rapport["feasible"]


def test_en_meme_temps_epinglee_seule_et_vis_a_vis_libre_non_place():
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 1, 1)
    valeurs[1] = assignment("b", None, None)
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a"], ["b"])]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["d_ensemble"] == 1
    assert rapport["inherited_violations"] == {"d_ensemble": 1}
    assert rapport["partial"] and rapport["n_unplaced"] == 1 and not rapport["feasible"]


def contre_exemple_q39():
    """R10b § 4 : a et c épinglées à deux heures, b libre seule en face."""
    probleme, _ = example()
    probleme["lecons"] += [lesson("c"), lesson("d")]
    for lecon in probleme["lecons"][1::2]:
        lecon.update(enseignants=[2], groupes=[2], groupesDirects=[2], feuilles=[2])
    probleme["ressources"] += [dict(nature="ENSEIGNANT", id=2), dict(nature="GROUPE", id=2)]
    epingler(probleme["lecons"][0], 1, 1)
    epingler(probleme["lecons"][2], 4, 1)
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a", "c"], ["b", "d"])]
    return probleme


@pytest.mark.parametrize("b,d,faisable,heritees,total", [
    ((1, 2), (None, None), False, 1, 1),   # b sert l'heure de a ; d non placée : c01
    ((1, 2), (4, 2), True, 0, 0),          # b et d servent chacune une heure
    ((None, None), (None, None), False, 2, 2),
    ((2, 2), (None, None), False, 0, 3),   # b placée hors d'une heure épinglée : nouvelle
])
def test_en_meme_temps_q39_libre_a_une_heure_epinglee(b, d, faisable, heritees, total):
    probleme = contre_exemple_q39()
    valeurs = [assignment("a", 1, 1), assignment("b", *b), assignment("c", 4, 1), assignment("d", *d)]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["d_ensemble"] == total
    assert rapport["inherited_violations"].get("d_ensemble", 0) == heritees
    assert rapport["feasible"] is faisable


def test_en_meme_temps_q39_sans_d_le_contre_exemple_est_faisable():
    probleme = contre_exemple_q39()
    del probleme["lecons"][3]
    probleme["contraintesDeclarees"][0]["paquets"][0]["b"] = ["b"]
    valeurs = [assignment("a", 1, 1), assignment("b", 1, 2), assignment("c", 4, 1)]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["inherited_violations"] == {"d_ensemble": 1}
    assert rapport["feasible"] and rapport["hard"]["d_ensemble"] == 1


def test_en_meme_temps_q39_deux_libres_a_la_meme_heure_rendent_l_occurrence_nouvelle():
    probleme = contre_exemple_q39()
    probleme["lecons"][3].update(enseignants=[3], groupes=[3], groupesDirects=[3], feuilles=[3])
    probleme["ressources"] += [dict(nature="ENSEIGNANT", id=3), dict(nature="GROUPE", id=3)]
    probleme["salles"].append(room(3))
    valeurs = [assignment("a", 1, 1), assignment("b", 1, 2), assignment("c", 4, 1), assignment("d", 1, 3)]
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["inherited_violations"].get("d_ensemble", 0) == 0
    assert rapport["hard"]["d_ensemble"] == 1 and not rapport["feasible"]
