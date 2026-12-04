"""Vérifie les minutes nominales et l’ordre des partiels du contrat v1.4."""

import pytest

from bench.verifier import InputError, compare_partials, verify

from .fixtures import assignment, documents, example, lesson, slot


def _partiel(probleme, places):
    return documents(probleme, [assignment(lecon["id"], places[lecon["id"]])
                                if lecon["id"] in places else assignment(lecon["id"], None, None)
                                for lecon in probleme["lecons"]])


def _creneau(identifiant, jour, rang, debut, duree, regime="initiale"):
    return dict(slot(identifiant, jour, rang, debut), fin=debut + duree, regime=regime)


def test_deux_doubles_absentes_pesent_plus_que_trois_simples():
    probleme, _ = example()
    probleme["creneaux"] = [_creneau(i, 1, i, 90 * (i - 1), 90) for i in range(1, 8)]
    for i in (1, 3):
        probleme["creneaux"][i - 1].update(suivantId=i + 1, finAvecSuivant=90 * (i + 1))
    probleme["lecons"] = [dict(lesson("d1"), longueur=2), dict(lesson("d2"), longueur=2),
                          lesson("s1"), lesson("s2"), lesson("s3")]
    a = _partiel(probleme, {"s1": 5, "s2": 6, "s3": 7})
    b = _partiel(probleme, {"d1": 1, "d2": 3})
    assert verify(*a)["placed_share"] == dict(total=[270, 630], worst_leaf=[270, 630])
    assert verify(*b)["placed_share"] == dict(total=[360, 630], worst_leaf=[360, 630])
    assert (verify(*a)["n_unplaced"], verify(*b)["n_unplaced"]) == (2, 3)
    assert compare_partials(a, b) == -1


def test_trois_groupes_la_pire_feuille_departage_avant_le_total():
    probleme, _ = example()
    probleme["creneaux"] = [_creneau(4 * g + r + 1, g + 1, r, 90 * r, 90)
                           for g in range(3) for r in range(4)]
    probleme["lecons"] = [dict(lesson(str(i + 1)), feuilles=[i // 4 + 1]) for i in range(12)]
    a = _partiel(probleme, {str(i): i for i in range(3, 13)})
    b = _partiel(probleme, {str(i): i for i in range(1, 13) if i not in (1, 5, 9)})
    assert verify(*a)["placed_share"] == dict(total=[900, 1080], worst_leaf=[180, 360])
    assert verify(*b)["placed_share"] == dict(total=[810, 1080], worst_leaf=[270, 360])
    assert compare_partials(a, b) == -1
    assert compare_partials(b, a) == 1


def test_cm_commun_compte_dans_chaque_feuille_et_feuille_vide_ignoree():
    probleme, _ = example()
    probleme["ressources"].append(dict(nature="GROUPE", id=3))
    probleme["lecons"] = [dict(lesson("cm"), type="CM", feuilles=[1, 2, 2]),
                          lesson("a"), dict(lesson("b"), feuilles=[], groupesDirects=[2])]
    rapport = verify(*_partiel(probleme, {"cm": 1}))
    assert rapport["partial"]
    assert rapport["placed_share"] == dict(total=[60, 180], worst_leaf=[60, 120])


def test_duree_nominale_par_regime_longueur_et_repli_sans_creneau_possible():
    probleme, _ = example()
    probleme["creneaux"] = [dict(_creneau(1, 1, 1, 480, 60), suivantId=2, finAvecSuivant=615),
                           _creneau(2, 1, 2, 555, 60), _creneau(3, 2, 1, 480, 90),
                           _creneau(4, 3, 1, 480, 45, "continue"),
                           _creneau(5, 4, 1, 480, 75)]
    probleme["lecons"] = [lesson("a"), dict(lesson("b"), longueur=2),
                          dict(lesson("c"), regime="continue", longueur=2),
                          dict(lesson("d"), regime=None)]
    # a coûte 60 min même au créneau de 90 min, b 135 avec la pause,
    # c 2 × 45 par convention et d 45, tous régimes confondus.
    rapport = verify(*_partiel(probleme, {"a": 3, "b": 1, "d": 5}))
    assert rapport["partial"]
    assert rapport["placed_share"] == dict(total=[240, 330], worst_leaf=[240, 330])


def test_lecon_sans_feuille_compte_seulement_au_total_et_epinglee_sans_salle_placee():
    probleme, _ = example()
    probleme["lecons"][0].update(epinglee=True, creneau={"id": 1}, salle={"id": 999})
    probleme["lecons"][1].update(feuilles=[], groupesDirects=[])
    rapport = verify(*documents(probleme, [assignment("a", 1, None), assignment("b", None, None)]))
    assert rapport["partial"]
    assert rapport["placed_share"] == dict(total=[60, 120], worst_leaf=[60, 60])
    probleme["lecons"][0].update(feuilles=[], groupesDirects=[])
    rapport = verify(*documents(probleme, [assignment("a", 1, None), assignment("b", 4)]))
    assert rapport["feasible"]
    assert rapport["placed_share"] == dict(total=[120, 120], worst_leaf=[120, 120])


def test_grille_vide_garde_le_rapport_sans_fabriquer_de_minutes_ni_de_classement():
    probleme, _ = example()
    probleme["creneaux"] = []
    partiel = _partiel(probleme, {})
    rapport = verify(*partiel)
    assert rapport["partial"] and rapport["placed_share"] == dict(total=[0, 0], worst_leaf=[0, 0])
    assert rapport["objective_placed"] == 0
    with pytest.raises(InputError, match="durée nominale"):
        compare_partials(partiel, partiel)


@pytest.mark.parametrize("inverse", [False, True])
def test_a_part_egale_la_feuille_de_plus_petit_identifiant_donne_les_minutes(inverse):
    probleme, _ = example()
    probleme["lecons"] = [dict(lesson(str(i)), feuilles=[2 if i < 4 else 10]) for i in range(6)]
    if inverse:
        probleme["lecons"].reverse()
    rapport = verify(*_partiel(probleme, {"0": 1, "1": 2, "4": 4}))
    assert rapport["placed_share"] == dict(total=[180, 360], worst_leaf=[120, 240])


def test_departage_par_le_total_si_la_pire_feuille_est_a_egalite():
    probleme, _ = example()
    probleme["lecons"].extend([dict(lesson("c"), feuilles=[], groupesDirects=[]),
                              dict(lesson("d"), feuilles=[], groupesDirects=[], longueur=2)])
    a = _partiel(probleme, {"a": 1, "c": 2})
    b = _partiel(probleme, {"a": 1, "d": 4})
    assert verify(*a)["placed_share"] == dict(total=[120, 300], worst_leaf=[60, 120])
    assert verify(*b)["placed_share"] == dict(total=[180, 300], worst_leaf=[60, 120])
    assert compare_partials(a, b) == -1


def test_comparaison_exacte_de_fractions_voisines():
    probleme, _ = example()
    minutes = 2**54
    probleme["parametres"].update(maxMinutesJourGroupe=minutes + 1, maxMinutesJourEnseignant=minutes + 1)
    probleme["creneaux"] = [_creneau(1, 1, 1, 0, minutes),
                           _creneau(2, 2, 1, 0, minutes + 1, "continue")]
    probleme["lecons"][1].update(regime="continue", feuilles=[], groupesDirects=[])
    a = _partiel(probleme, {"b": 2})
    b = _partiel(probleme, {"a": 1})
    assert compare_partials(a, b) == -1  # D4 vaut 0 pour a et 1 pour b.
    probleme["lecons"][0].update(feuilles=[], groupesDirects=[])
    a = _partiel(probleme, {"b": 2})
    b = _partiel(probleme, {"a": 1})
    assert verify(*a)["placed_share"]["total"] == [minutes + 1, 2 * minutes + 1]
    assert compare_partials(a, b) == 1  # Les deux parts s’arrondissent à 0,5 en flottants.


@pytest.mark.parametrize("calendrier", [False, True])
def test_departage_par_le_cout_sur_les_lecons_placees(calendrier):
    probleme, _ = example()
    if calendrier:
        probleme["calendrier"] = {"semaines": 2}
    probleme["lecons"][1]["enseignants"] = [2]
    probleme["poidsDesRegles"] = {"Vœu : créneau préféré": 7}
    probleme["voeux"] = [dict(type="PREFERE", enseignantId=2, creneauId=creneau) for creneau in (1, 1, 4)]
    probleme["voeux"].append(dict(type="EVITER", enseignantId=1, creneauId=1))
    a = _partiel(probleme, {"a": 1})  # 3 pour le vœu à éviter, par semaine.
    b = _partiel(probleme, {"b": 4})  # 7 × (2 - 1) pour le vœu préféré, par semaine.
    rapport_a, rapport_b = verify(*a), verify(*b)
    assert rapport_a["objective"] is None and rapport_b["objective"] is None
    semaines = 2 if calendrier else 1
    assert rapport_a["preferred_max"] == rapport_b["preferred_max"] == 2 * semaines
    assert rapport_a["objective_placed"] == 3 * semaines
    assert rapport_b["objective_placed"] == 7 * semaines
    assert compare_partials(a, b) == 1
    assert compare_partials(b, a) == -1
    assert compare_partials(a, a) == 0
    complet = _partiel(probleme, {"a": 1, "b": 4})
    rapport_complet = verify(*complet)
    assert rapport_complet["objective"] == 10 * semaines and "objective_placed" not in rapport_complet
    invalide = verify(*_partiel(probleme, {"a": 999}))
    assert not invalide["partial"] and "objective_placed" not in invalide
    with pytest.raises(InputError, match="partiels valides"):
        compare_partials(a, complet)
