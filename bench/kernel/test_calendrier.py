"""Confronte le calendrier du noyau au contrat et au vérificateur indépendant."""

from copy import deepcopy
from itertools import product
from random import Random

import pytest

from bench.generator import generate
from bench.generator.calendar import FAMILIES
from bench.generator.specs import normalize
from bench.generator.tests.test_private_higher_ed import spec as spec_prive
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot

from . import _comparer, _compteurs, lire_resultat, solve
from .calendrier import preparer
from .export import exporter
from .test_noyau import _fixture, _java

GRAINES = (101, 102, 103, 104)
TAILLES = ("S1", "S2", "private-300")


def _scenario(taille):
    return spec_prive(300, "medium") if taille == "private-300" else normalize(f"{taille}-medium")


def _calendrier(probleme, semaines=5, **champs):
    probleme["calendrier"] = dict(semaines=semaines, **champs)
    for l in probleme["lecons"]:
        if l["enseignementId"] == "e1":
            l["enseignementId"] = 1
    return probleme


def _auditer(tmp_path, probleme, temoins, java=_java):
    fichier, trace = tmp_path / "instance.n1", tmp_path / "trace.n1"
    instance, _ = documents(probleme, [])
    index = exporter(instance, fichier, "full")
    par_creneau = {c: i for i, c in enumerate(index.creneaux)}
    par_salle = {s: i for i, s in enumerate(index.salles)}
    lignes, rapports = [str(len(temoins))], []
    for placements in temoins:
        par_lecon = {a["lesson_id"]: a for a in placements}
        faits = [par_lecon[l] for l in index.lecons]
        lignes.append(" ".join(f"{par_creneau.get(a['slot_id'], -1)} {par_salle.get(a['room_id'], -1)}" for a in faits))
        _, solution = documents(probleme, placements)
        rapports.append(verify(instance, solution))
    trace.write_text("\n".join(lignes), encoding="ascii")
    scores = java(fichier, "--audit", trace).splitlines()
    assert len(rapports) == len(scores)
    for ligne, rapport in zip(scores, rapports):
        cout, borne, *brut, declares, surplus, volume = map(int, ligne.split()[1:])
        assert (borne, brut, declares, surplus, volume) == (
            rapport["preferred_max"], _compteurs(rapport), 0,
            rapport["soft"]["s10_overcapacity"], rapport["medium"]["m01_missing"],
        )
        if rapport["feasible"]:
            assert cout == rapport["objective"]
    return rapports


@pytest.mark.parametrize("famille,taille,graine", list(product(FAMILIES, TAILLES, GRAINES)))
def test_matrice_au_verificateur(tmp_path, famille, taille, graine):
    specification = dict(family=famille, weeks=5)
    if famille == "volumes":
        specification["missing"] = graine % 2 == 1
    instance = generate(dict(_scenario(taille), calendar=specification), seed=graine)
    chemin = tmp_path / "calendrier.n1"
    depart = None if famille == "calendar_only" else instance["planted"]
    index = exporter(instance, chemin, "full", depart)
    resultat, brut, _ = lire_resultat(_java(chemin, "--seed", graine, "--moves", 160, "--check", 1), index)
    assert resultat["status_claimed"] == "feasible"
    solution = dict(instance["planted"], assignments=resultat["assignments"])
    assert _comparer(instance, solution, "full", resultat, brut)
    assert verify(instance, solution)["feasible"]
    if famille == "calendar_only":
        probleme = deepcopy(instance["problem"])
        del probleme["calendrier"]
        for l in probleme["lecons"]:
            del l["semaines"]
        sans, _ = documents(probleme, [])
        index = exporter(sans, chemin, "full")
        resultat, _, _ = lire_resultat(_java(chemin, "--seed", graine, "--moves", 400, "--check", 1), index)
        assert resultat["status_claimed"] == "unknown"


@pytest.mark.parametrize("graine", range(11, 21))
def test_relation_a(tmp_path, graine):
    semaines = (1, 2, 62, 7, 13)[graine % 5]
    instance = generate("S1-easy", seed=graine)
    programme = instance["planted"]["assignments"]
    base = verify(instance, instance["planted"])
    date = deepcopy(instance["problem"])
    _calendrier(date, semaines)
    [rapport] = _auditer(tmp_path, date, [programme])
    assert rapport["hard"] == base["hard"]
    assert rapport["objective"] == semaines * base["objective"]


def test_export_garde_les_semaines_des_voeux_et_les_fermetures():
    p, _ = example()
    _calendrier(p, 5, joursFermes=[dict(semaine=s, jour=1) for s in (2, 4)])
    p["voeux"] = [dict(enseignantId=1, creneauId=1, type="PREFERE", semaines=[4])]
    semaines, ouverts, _, voeux = preparer(p, p["lecons"], [{1}, {1}], {1: 0}, {1: 0}, {1: 0, 2: 1, 3: 2, 4: 3, 5: 4})
    assert semaines == 31 and ouverts == [21, 31, 31, 31, 31, 31]
    assert voeux == [(0, 0, 2, 1 << 3, 1)]


def test_masques_lecon_feuille_et_enseignant(tmp_path, java=_java):
    p, _ = example()
    _calendrier(p)
    p["lecons"][0].update(semaines=[1, 2], semainesParFeuille={"1": [1]})
    p["lecons"][1].update(semaines=[2, 3], semainesParFeuille={"1": [3]})
    ensemble = [assignment(l, 1) for l in "ab"]
    [rapport] = _auditer(tmp_path, p, [ensemble], java)
    assert [rapport["hard"][c] for c in ("h01_room_clash", "h02_teacher_clash", "h03_group_clash")] == [1, 1, 0]
    p["lecons"][1].update(semaines=[3], semainesParFeuille={})
    assert _auditer(tmp_path, p, [ensemble], java)[0]["feasible"]


def test_jour_ferme_voeux_et_volume_par_delta(tmp_path, java=_java):
    p, _ = example()
    _calendrier(p, 5, joursFermes=[dict(semaine=s, jour=1) for s in (1, 2, 4)])
    p["lecons"] = p["lecons"][:1]
    p["voeux"] = [dict(enseignantId=1, creneauId=1, type=k, semaines=[1, 2, 4])
                  for k in ("INDISPONIBLE", "PREFERE", "EVITER")]
    p["volumes"] = [dict(enseignementId=1, minutes=241), dict(enseignementId=999, minutes=1)]
    ferme = [assignment("a", 1)]
    ouvert = [assignment("a", 4)]
    rapports = _auditer(tmp_path, p, [ferme, ouvert, ferme], java)
    assert [r["medium"]["m01_missing"] for r in rapports] == [4, 1, 4]
    assert all(r["preferred_max"] == 3 and r["hard"]["h10_unavailable"] == 0 for r in rapports)
    assert all(r["soft"]["s06_preferred"] == 0 for r in rapports)


def test_volume_au_dela_des_entiers_java(tmp_path):
    p, _ = example()
    _calendrier(p, 2, joursFermes=[dict(semaine=1, jour=1)])
    cible = 10**30 + 31
    p["lecons"] = p["lecons"][:1]
    p["volumes"] = [dict(enseignementId=1, minutes=cible)]
    rapports = _auditer(tmp_path, p, [[assignment("a", c)] for c in (1, 4, 1)])
    assert [r["medium"]["m01_missing"] for r in rapports] == [(cible + 59) // 60 - n for n in (1, 2, 1)]


def test_pic_trajet_unique_et_journees_ponderees(tmp_path, java=_java):
    p, _ = example()
    _calendrier(p, 5)
    p["lecons"][0]["semaines"] = [1, 2, 3, 4]
    p["salles"][1]["campusId"] = 2
    p["parametres"].update(maxMinutesJourGroupe=59, maxMinutesJourEnseignant=59)
    p["voeux"] = [dict(enseignantId=1, creneauId=1, type="EVITER", semaines=[1, 3])]
    p["creneaux"][1]["rang"] = 3
    [rapport] = _auditer(tmp_path, p, [[assignment("a", 1), assignment("b", 2, 2)]], java)
    assert [rapport["hard"][c] for c in ("h11_daily_minutes", "h12_travel")] == [4, 2]
    assert [rapport["soft"][c] for c in ("s01_one_campus", "s04_gaps", "s09_room_change")] == [4, 4, 4]


def test_180_affectations_avec_ou_sans_conflit(tmp_path):
    p = _fixture()
    del p["contraintesDeclarees"]
    _calendrier(p, 8, joursFermes=[dict(semaine=s, jour=j) for s, j in [(1, 1), (4, 2), (7, 1)]])
    rng = Random(171)
    for l in p["lecons"]:
        l["semaines"] = rng.sample(range(1, 9), rng.randrange(1, 9))
        l["semainesParFeuille"] = {str(f): l["semaines"][:1] for f in l["feuilles"] or l["groupesDirects"]}
    for voeu in p["voeux"]:
        voeu["semaines"] = rng.sample(range(1, 9), 4)
    p["salles"][0]["tolerance"] = {"places": 10}
    p["salles"][2]["hard_cap"] = 23
    p["volumes"] = [dict(enseignementId=i, minutes=n) for i, n in [(1, 600), (2, 100), (3, 701)]]
    temoins = [[assignment(l["id"], c, rng.choice([None, 1, 2, 3]) if c else None)
                for l in p["lecons"] for c in (rng.choice([None, *range(1, 9)]),)] for _ in range(180)]
    _auditer(tmp_path, p, temoins)


@pytest.mark.parametrize("champ,valeur,motif", [
    ("calendrier", dict(semaines=5, cmParRang=True), "cmParRang faux"),
    ("calendrier", dict(semaines=5, joursFermes=[dict(semaine=6, jour=1)]), "Jour fermé"),
    ("contraintesDeclarees", [], "contraintes déclarées"),
])
def test_refus_avant_export(tmp_path, champ, valeur, motif):
    p, _ = example()
    _calendrier(p)
    p[champ] = valeur
    instance, _ = documents(p, [])
    instance["meta"]["scenario"] = "test"
    chemin = tmp_path / "calendrier.n1"
    with pytest.raises(ValueError, match=motif):
        exporter(instance, chemin)
    assert not chemin.exists()
    record, solution = solve(instance, 5, 1, 1)
    assert record["status"] == "error" and motif in record["error"] and solution is None


def test_adaptateur_et_passe_finale_partagent_une_salle_par_semaine():
    p, _ = example()
    _calendrier(p, 2)
    p["lecons"][0].update(effectif=26, semaines=[1])
    p["lecons"][1]["semaines"] = [2]
    p["salles"][0]["tolerance"] = {"places": 1}
    p["salles"][1]["capacite"] = 26
    instance, depart = documents(p, [assignment("a", 1), assignment("b", 1, 2)])
    instance["meta"]["scenario"] = "test"
    record, solution = solve(instance, 5, 1, 1, "full", depart, stop_first=True)
    assert record["status"] == "feasible", record
    assert solution["assignments"] == [assignment(l, 1, 2) for l in "ab"]
    assert verify(instance, solution)["avoidable"] == 0


# Coordinateur : ce mutant (segments non raffinés par les masques de feuille) survivait à la recette
def test_masque_de_feuille_seul_dans_une_semaine(tmp_path, java=_java):
    """La feuille 2 ne suit « a » qu'en semaine 1 : le trou entre « a » et « c » ne compte que cette semaine-là."""
    probleme, _ = example()
    probleme.update(creneaux=[dict(slot(1, 1, 1, 480)), slot(2, 1, 2, 600), slot(3, 1, 3, 720)], salles=[room(1), room(2)], voeux=[],
                    lecons=[dict(lesson("a"), enseignementId=1, coursId=1, enseignants=[1], groupes=[1, 2], groupesDirects=[1, 2], feuilles=[1, 2]),
                            dict(lesson("c"), enseignementId=2, coursId=2, enseignants=[2], groupes=[2], groupesDirects=[2], feuilles=[2])])
    _calendrier(probleme, 4)
    probleme["lecons"][0]["semainesParFeuille"] = {"2": [1]}
    rapports = _auditer(tmp_path, probleme, [[assignment("a", 1, 1), assignment("c", 3, 2)],
                                            [assignment("a", 1, 1), assignment("c", 2, 2)]], java)
    assert [r["soft"]["s04_gaps"] for r in rapports] == [1, 0]
