"""Recette de CX-21 : un test par mutant du coordinateur que la suite laissait passer."""

from bench.verifier import verify

from .fixtures import assignment, documents, example, lesson
from .test_pinned import epingler, paquet


def test_libre_triee_avant_les_epinglees_ne_gonfle_pas_les_heritees():
    probleme, valeurs = example()
    probleme["lecons"].append(lesson("c"))
    # « a » est libre et passe la première dans l'ordre du jour ; seule la paire b-c est héritée.
    epingler(probleme["lecons"][1], 1, 1)
    epingler(probleme["lecons"][2], 1, 1)
    valeurs[0].update(slot_id=1, room_id=1)
    valeurs[1].update(slot_id=1, room_id=1)
    valeurs.append(assignment("c", 1))
    rapport = verify(*documents(probleme, valeurs))
    for code in ("h01_room_clash", "h02_teacher_clash", "h03_group_clash"):
        assert rapport["hard"][code] == 3
        assert rapport["inherited_violations"][code] == 1


def test_epinglee_hors_liste_rendue_dans_une_salle_est_c02():
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 1, 999)
    valeurs[0]["room_id"] = 2
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["c02_unknown_reference"] == 1
    assert not rapport["feasible"] and not rapport["partial"]


def test_c02_d_une_epinglee_n_est_jamais_heritee():
    probleme, valeurs = example()
    epingler(probleme["lecons"][0], 1, 1)
    valeurs[0]["slot_id"] = 2
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["hard"]["c02_unknown_reference"] == 1
    assert "c02_unknown_reference" not in rapport["inherited_violations"]


def test_faute_nouvelle_sur_les_lecons_placees_interdit_le_partiel():
    probleme, valeurs = example()
    probleme["lecons"].append(lesson("c"))
    valeurs[1].update(slot_id=1, room_id=1)
    valeurs.append(assignment("c", None, None))
    rapport = verify(*documents(probleme, valeurs))
    assert rapport["n_unplaced"] == 1 and rapport["hard"]["h01_room_clash"] == 1
    assert not rapport["partial"]


def test_paquet_souple_a_moitie_place_reste_un_partiel():
    probleme, valeurs = example()
    valeurs[1] = assignment("b", None, None)
    contrainte = paquet("EN_MEME_TEMPS", ["a"], ["b"])
    contrainte.update(niveau="SOUPLE", poids=1)
    probleme["contraintesDeclarees"] = [contrainte]
    assert verify(*documents(probleme, valeurs))["partial"]
    contrainte.update(niveau="DUR")
    del contrainte["poids"]
    assert not verify(*documents(probleme, valeurs))["partial"]
