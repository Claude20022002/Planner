"""Éprouve le classement et la conservation des meilleurs partiels du noyau."""

from subprocess import run

import pytest

from bench.generator import generate
from bench.generator.specs import normalize
from bench.verifier import compare_partials, verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot
from bench.verifier.tests.test_pinned import paquet
from bench.verifier.tests.test_placed_share import _creneau, _partiel

from . import commande, lire_resultat
from .export import exporter
from .test_noyau import _java, dossier


def choisir(dossier, candidats):
    instance, _ = candidats[0]
    chemin, trace = dossier / "instance.n1", dossier / "candidats.n1"
    index = exporter(instance, chemin, "full")
    lignes = [str(len(candidats))]
    for _, solution in candidats:
        par_lecon = {a["lesson_id"]: a for a in solution["assignments"]}
        champs = []
        for l in index.lecons:
            a = par_lecon[l]
            c, s = a["slot_id"], a["room_id"]
            champs += [index.creneaux.index(c) if c is not None else -1,
                       index.salles.index(s) if s is not None else -1]
        lignes.append(" ".join(map(str, champs)))
    trace.write_text("\n".join(lignes) + "\n", encoding="ascii")
    cmd = commande(chemin, trace)
    cmd[5] = "ma.hestim.solver.noyau.EssaiPartiel"
    resultat = run(cmd, check=True, capture_output=True, text=True, timeout=15)
    cout, *placements = resultat.stdout.splitlines()
    return index.affectations([tuple(map(int, l.split())) for l in placements]), int(cout)


def doubles_et_simples():
    probleme, _ = example()
    probleme["creneaux"] = [_creneau(i, 1, i, 90 * (i - 1), 90) for i in range(1, 8)]
    for i in (1, 3):
        probleme["creneaux"][i - 1].update(suivantId=i + 1, finAvecSuivant=90 * (i + 1))
    probleme["lecons"] = [dict(lesson("d1"), longueur=2), dict(lesson("d2"), longueur=2),
                          lesson("s1"), lesson("s2"), lesson("s3")]
    return (_partiel(probleme, {"s1": 5, "s2": 6, "s3": 7}), _partiel(probleme, {"d1": 1, "d2": 3}))


def feuilles():
    probleme, _ = example()
    probleme["creneaux"] = [_creneau(4 * g + r + 1, g + 1, r, 90 * r, 90)
                           for g in range(3) for r in range(4)]
    probleme["lecons"] = [dict(lesson(str(i + 1)), feuilles=[i // 4 + 1]) for i in range(12)]
    return (_partiel(probleme, {str(i): i for i in range(3, 13)}),
            _partiel(probleme, {str(i): i for i in range(1, 13) if i not in (1, 5, 9)}))


def feuilles_et_lecons_sans_feuille():
    probleme, _ = example()
    probleme["lecons"] += [dict(lesson("c"), feuilles=[], groupesDirects=[]),
                           dict(lesson("d"), feuilles=[], groupesDirects=[], longueur=2)]
    return (_partiel(probleme, {"a": 1, "c": 2}), _partiel(probleme, {"a": 1, "d": 4}))


def cout_place(calendrier=False):
    probleme, _ = example()
    if calendrier:
        probleme["calendrier"] = {"semaines": 2}
    probleme["lecons"][1]["enseignants"] = [2]
    probleme["voeux"] = [dict(type="PREFERE", enseignantId=2, creneauId=c) for c in (1, 1, 4)]
    return (_partiel(probleme, {"b": 4}), _partiel(probleme, {"a": 1}))


@pytest.mark.parametrize("cas", [doubles_et_simples, feuilles, feuilles_et_lecons_sans_feuille, cout_place,
                                 lambda: cout_place(calendrier=True)])
@pytest.mark.parametrize("inverse", [True, False])
def test_ordre_comme_le_verificateur(dossier, cas, inverse):
    a, b = cas()
    assert compare_partials(a, b) == -1
    placements, cout = choisir(dossier, [b, a] if inverse else [a, b])
    assert placements == sorted(b[1]["assignments"], key=lambda affectation: affectation["lesson_id"])
    assert cout == verify(*b)["objective_placed"]


@pytest.mark.parametrize(("scenario", "famille"), [("S1-easy", None), ("S2-easy", "holidays")])
def test_cout_des_placees_sur_le_banc(dossier, scenario, famille):
    spec = normalize(scenario)
    if famille:
        spec["calendar"] = famille
    instance = generate(spec, seed=101)
    temoin = instance["planted"]
    affectations = [dict(a, slot_id=None, room_id=None) if i % 3 == 0 else a
                    for i, a in enumerate(temoin["assignments"])]
    solution = dict(temoin, assignments=affectations)
    rapport = verify(instance, solution)
    assert rapport["partial"] and rapport["preferred_max"] > 0
    placements, cout = choisir(dossier, [(instance, solution)])
    assert placements == sorted(affectations, key=lambda affectation: affectation["lesson_id"])
    assert cout == rapport["objective_placed"]


def test_paquets_recouvrants_retires_avant_de_mesurer(dossier):
    probleme, _ = example()
    probleme["lecons"] += [lesson(l) for l in ("c", "d", "e")]
    for i, l in enumerate(probleme["lecons"][:3], 1):
        l.update(enseignants=[i], feuilles=[i])
    probleme["salles"].append(room(3))
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a", "b"], ["c"]),
                                       dict(paquet("EN_MEME_TEMPS", ["a"], ["d"]), id=2)]
    a = documents(probleme, [assignment("a", 1, 1), assignment("b", 1, 2), assignment("c", 1, 3),
                            assignment("d", None, None), assignment("e", None, None)])
    b = _partiel(probleme, {"e": 4})
    placements, _ = choisir(dossier, [b, a])
    assert placements == b[1]["assignments"]


def test_retrait_peut_creer_un_trajet_nouveau(dossier):
    probleme, _ = example()
    probleme["creneaux"] = [slot(i, 1, i, 480 + 90 * (i - 1)) for i in (1, 2, 3)]
    probleme["salles"] = [room(i, i) for i in (1, 2, 3)]
    probleme["parametres"].update(trajets={"1-2": 121}, trajetDefautMinutes=0)
    probleme["lecons"] += [lesson("c"), lesson("d")]
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["c"], ["d"])]
    a = documents(probleme, [assignment("a", 1), assignment("b", 3, 2), assignment("c", 2, 3),
                            assignment("d", None, None)])
    b = _partiel(probleme, {"a": 1})
    placements, _ = choisir(dossier, [b, a])
    assert placements == b[1]["assignments"]


def test_construction_restitue_le_partiel_apres_redemarrage(dossier):
    probleme, _ = example()
    probleme["creneaux"] = [slot(1, 1, 1, 480)]
    instance, _ = documents(probleme, [])
    chemin = dossier / "construction.n1"
    index = exporter(instance, chemin, "full")
    sortie = _java(chemin, "--moves", 252, "--seed", 1, "--stats", "--check", 1)
    resultat, _, coups = lire_resultat(sortie, index)
    rapport = verify(instance, documents(probleme, resultat["assignments"])[1])
    assert coups == 252 and resultat["coups_recuit"] == 0
    assert resultat["status_claimed"] == "unknown" and rapport["partial"] and rapport["n_unplaced"] == 1


def test_construction_ne_rend_aucune_moitie_de_paquet(dossier):
    probleme, _ = example()
    probleme["creneaux"] = [slot(1, 1, 1, 480)]
    probleme["salles"][1]["type"] = "labo"
    probleme["lecons"].append(dict(lesson("c"), enseignants=[2], feuilles=[2], groupesDirects=[2],
                                    typeSalleRequis="labo"))
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a"], ["b"])]
    instance, _ = documents(probleme, [])
    chemin = dossier / "paquet.n1"
    index = exporter(instance, chemin, "full")
    resultat, _, _ = lire_resultat(_java(chemin, "--moves", 260, "--check", 1), index)
    rapport = verify(instance, documents(probleme, resultat["assignments"])[1])
    assert resultat["status_claimed"] == "unknown" and rapport["partial"]
    assert [a["slot_id"] for a in resultat["assignments"]] == [None, None, 1]


def test_moitie_sans_faute_d_ensemble_ne_peut_pas_etre_conservee(dossier):
    probleme, _ = example()
    probleme["lecons"] += [dict(lesson("c"), enseignants=[3], feuilles=[3]), lesson("d")]
    probleme["lecons"][1].update(enseignants=[2], feuilles=[2])
    probleme["contraintesDeclarees"] = [paquet("EN_MEME_TEMPS", ["a", "c"], ["b"])]
    a = documents(probleme, [assignment("a", 1), assignment("b", 1, 2), assignment("c", None, None),
                            assignment("d", 4)])
    b = _partiel(probleme, {"d": 4})
    assert verify(*a)["hard"]["d_ensemble"] == 0 and not verify(*a)["partial"]
    placements, _ = choisir(dossier, [b, a])
    assert placements == b[1]["assignments"]
