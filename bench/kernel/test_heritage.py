"""Compare l'héritage incrémental et les plannings du noyau au juge v1.4."""

import pytest

from bench.generator import generate
from bench.generator.specs import normalize
from bench.verifier import DECLARED_CODES, HARD_CODES, verify
from bench.verifier.tests.fixtures import assignment, documents, room, slot
from bench.verifier.tests.test_pinned import contre_exemple_q39, epingler, journee_depassee

from . import _compteurs
from .export import exporter
from .test_noyau import _java, dossier


def heritees(ligne):
    return {code: valeur for code, valeur in zip((*HARD_CODES[2:], *DECLARED_CODES),
            map(int, ligne.split()[1:]), strict=True) if valeur}


def resoudre(chemin, instance, *options):
    index = exporter(instance, chemin, "full")
    sortie = _java(chemin, "--seed", 17, "--moves", 4000, "--check", 1, *options)
    placements = [tuple(map(int, ligne.split())) for ligne in sortie.splitlines() if ligne[0].isdigit()]
    _, solution = documents(instance["problem"], index.affectations(placements))
    rapport = verify(instance, solution)
    compteurs = next(ligne for ligne in sortie.splitlines() if ligne.startswith("SCORE "))
    assert list(map(int, compteurs.split()[1:]))[:2 + len(_compteurs(rapport))] == [
        rapport["objective"], rapport["preferred_max"], *_compteurs(rapport)]
    ligne = next((ligne for ligne in sortie.splitlines() if ligne.startswith("HERITEES ")), None)
    assert (heritees(ligne) if ligne else {}) == rapport["inherited_violations"]
    assert rapport["feasible"]
    return solution, rapport


@pytest.mark.parametrize("variante", [
    "pinned_healthy", "pinned_room_clash", "pinned_alternating", "pinned_unavailable",
    "pinned_missing_room", "pinned_daily", "pinned_travel",
])
@pytest.mark.parametrize("graine", [1, 31, 99])
def test_construction_et_recuit_des_variantes(dossier, variante, graine):
    instance = generate(dict(normalize("S1-easy"), variant=variante), seed=graine)
    _, rapport = resoudre(dossier / "variante.n1", instance)
    assert rapport["inherited_violations"] == instance["meta"]["planted_inherited_violations"]


def test_q39_une_libre_sert_une_heure_epinglee(dossier):
    probleme = contre_exemple_q39()
    del probleme["lecons"][3]
    probleme["contraintesDeclarees"][0]["paquets"][0]["b"] = ["b"]
    probleme["voeux"] = [dict(type="INDISPONIBLE", enseignantId=2, creneauId=4)]
    instance, _ = documents(probleme, [])
    solution, rapport = resoudre(dossier / "q39.n1", instance)
    assert rapport["inherited_violations"] == {"d_ensemble": 1}
    assert next(v for v in solution["assignments"] if v["lesson_id"] == "b")["slot_id"] == 1


def auditer(dossier, probleme, etats):
    instance, _ = documents(probleme, [])
    chemin = dossier / "instance.n1"
    index = exporter(instance, chemin, "full")
    trace = dossier / "affectations.n1"
    lignes = [str(len(etats))]
    for valeurs in etats:
        par_lecon = {v["lesson_id"]: v for v in valeurs}
        rangs = []
        for l in index.lecons:
            a = par_lecon[l]
            c, s = a["slot_id"], a["room_id"]
            rangs += [index.creneaux.index(c) if c is not None else -1,
                      index.salles.index(s) if s is not None else -1]
        lignes.append(" ".join(map(str, rangs)))
    trace.write_text("\n".join(lignes) + "\n", encoding="ascii")
    java = list(map(heritees, _java(chemin, "--audit-heritage", trace).splitlines()))
    python = [verify(instance, documents(probleme, valeurs)[1])["inherited_violations"] for valeurs in etats]
    assert java == python
    return java


def test_q39_deux_libres_a_la_meme_heure_rendent_la_faute_nouvelle(dossier):
    probleme = contre_exemple_q39()
    probleme["lecons"][3].update(enseignants=[3], groupes=[3], groupesDirects=[3], feuilles=[3])
    probleme["ressources"] += [dict(nature="ENSEIGNANT", id=3), dict(nature="GROUPE", id=3)]
    probleme["salles"].append(room(3))
    une_libre = [assignment("a", 1, 1), assignment("b", 1, 2), assignment("c", 4, 1)]
    avec_absence = une_libre + [assignment("d", None, None)]
    deux_libres = une_libre + [assignment("d", 1, 3)]

    rapport = verify(*documents(probleme, deux_libres))
    assert rapport["hard"]["d_ensemble"] == 1 and not rapport["feasible"]
    assert auditer(dossier, probleme, [avec_absence, deux_libres, avec_absence]) == [
        {"d_ensemble": 1}, {}, {"d_ensemble": 1},
    ]


@pytest.mark.parametrize("duree,date,compte", [(60, False, 0), (60, True, 0), (30, True, 2)])
def test_h11_evolue_au_fil_des_poses(dossier, duree, date, compte):
    probleme = journee_depassee()
    if date:
        probleme["calendrier"] = {"semaines": 2}
        probleme["lecons"][1]["semaines"] = [1]
        probleme["lecons"][2]["semaines"] = [2]
    c = probleme["creneaux"][2]
    c["fin"] = c["debut"] + duree
    debut = [assignment("a", 1), assignment("b", 2)]
    absent = debut + [assignment("c", None, None)]
    place = debut + [assignment("c", 3)]
    assert [r.get("h11_daily_minutes", 0) for r in auditer(dossier, probleme, [absent, place, absent])] == [2, compte, 2]


@pytest.mark.parametrize("date", [False, True])
def test_h12_evolue_avec_les_voisines(dossier, date):
    probleme = journee_depassee()
    probleme["parametres"].update(maxMinutesJourEnseignant=480, trajetDefautMinutes=0, trajets={"1-2": 121})
    probleme["creneaux"] = [slot(1, 1, 1, 480), slot(2, 1, 2, 570), slot(3, 1, 3, 660)]
    probleme["salles"] = [room(1, 1), room(2, 2)]
    epingler(probleme["lecons"][1], 3, 2)
    if date:
        probleme["calendrier"] = {"semaines": 2}
    debut = [assignment("a", 1), assignment("b", 3, 2)]
    absent = debut + [assignment("c", None, None)]
    intercale = debut + [assignment("c", 2, 1)]
    assert [r.get("h12_travel", 0) for r in auditer(dossier, probleme, [absent, intercale, absent])] == [1, 0, 1]
