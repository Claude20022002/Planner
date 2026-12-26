"""La borne ne dépasse jamais le coût d'une solution vérifiée ; DSatur et les composantes sont cohérents."""
from itertools import product
from random import Random

import pytest

from bench.adapters.milp_model import profile_instance
from bench.analysis.structure import Structure
from bench.analysis.structure_cm import borne_grappes, grappes
from bench.generator import generate
from bench.verifier import verify
from bench.verifier.inputs import WEIGHTS
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot


@pytest.mark.parametrize("spec", ["S1-easy", "S2-easy", "S2-tight", "S3-medium"])
def test_bound_below_planted_solution(spec):
    instance = generate(spec, seed=7)
    report = verify(profile_instance(instance, "core"), instance["planted"])
    assert report["feasible"]
    data = Structure(instance)
    assert data.rooms_bound() + data.times_bound() <= report["objective"]


def test_rooms_bound_on_a_forced_case():
    """Une seule salle de 100 places : chaque leçon paie exactement sa salle trop grande."""
    instance = generate("S1-easy", seed=7)
    room = next(r for r in instance["problem"]["salles"])
    instance["problem"]["salles"] = [dict(room, capacite=1000, equipements=[e for r in instance["problem"]["salles"] for e in r["equipements"]])]
    for lesson in instance["problem"]["lecons"]:
        lesson.update(typeSalleRequis=None, equipementsRequis=[])
    data = Structure(instance)
    expected = sum(max(0, (1000 - x["effectif"] - 1) // 10) * data.weights["s08_room_size"] for x in data.lessons.values() if not x["distanciel"])
    assert data.rooms_bound() == expected


def test_borne_salles_quand_un_creneau_double_enjambe_une_pause():
    probleme, _ = example()
    probleme.update(creneaux=[dict(slot(1, 1, 1, 480, 2), finAvecSuivant=720), slot(2, 1, 2, 660)],
                    salles=[room(1), room(2, capacity=45)],
                    lecons=[dict(lesson("a"), longueur=2)])
    instance, solution = documents(probleme, [assignment("a", 1)])
    releve = verify(instance, solution)
    assert releve["feasible"] and releve["objective"] == 0
    assert Structure(instance).rooms_bound() == 0


def test_components_cover_every_lesson():
    data = Structure(generate("S3-medium", seed=7))
    assert sum(data.components(data.neighbours())) == len(data.lessons)


def _poids(*codes):
    return {nom: poids if code in codes else 0 for code, (nom, poids) in WEIGHTS.items()}


def _optimum(instance, domaines):
    solutions = (dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                      solver="oracle", assignments=list(affectations)) for affectations in product(*domaines))
    rapports = (verify(instance, solution) for solution in solutions)
    return min(r["objective"] for r in rapports if r["feasible"])


@pytest.mark.parametrize("cas", range(36))
def test_borne_grappes_contre_oracle_enumere(cas):
    hasard = Random(cas)
    probleme, _ = example()
    probleme.update(creneaux=[slot(j * 2 + r, j + 1, r, 480 + 60 * r)
                             for j in range(2) for r in (1, 2)], salles=[])
    sans_couplage = cas % 2 == 0
    if sans_couplage:
        probleme["poidsDesRegles"] = _poids("s02_distinct_days", "s03_cm_first", "s05_avoid", "s06_preferred")
    lecons, domaines = [], []
    for i in range(2 + cas % 5):
        cle, cours = str(i), i // 2
        lecon = dict(lesson(cle), coursId=cours, enseignementId=i // 3, type="TD" if i % 2 else "CM",
                     distanciel=True, enseignants=[1] if i % 3 else [], feuilles=[],
                     groupesDirects=[1], groupes=[1])
        choix = [1, 2, 3, 4]
        if hasard.randrange(3) == 0:
            # Une séance par enseignant/feuille et par créneau, même à six séances.
            choix = [i % 4 + 1]
            lecon.update(epinglee=True, creneau={"id": choix[0]})
        if i >= 4:
            lecon.update(feuilles=[2], enseignants=[2])
        lecons.append(lecon)
        domaines.append([assignment(cle, c, None) for c in choix])
    probleme["lecons"] = lecons
    probleme["ressources"] += [dict(nature=nature, id=2) for nature in ("ENSEIGNANT", "GROUPE")]
    probleme["voeux"] = [dict(type=hasard.choice(("EVITER", "PREFERE")), enseignantId=t,
                              creneauId=c) for t in (1, 2) for c in (1, 2, 3, 4)]
    instance, _ = documents(probleme, [])
    optimum = _optimum(instance, domaines)
    data = Structure(instance)
    borne = borne_grappes(data, secondes=5, plafond=16 if sans_couplage else 3)
    assert borne + data.rooms_bound() <= optimum
    if sans_couplage:
        assert data.times_bound() == borne == optimum


@pytest.mark.parametrize("td_avant_cm", [True, False])
def test_ordre_cm_et_salle_factures_une_seule_fois(td_avant_cm):
    probleme, _ = example()
    cm, td = (4, 1) if td_avant_cm else (1, 4)
    probleme.update(salles=[room(1, capacity=45), room(2, capacity=45)], lecons=[
        dict(lesson("a"), type="CM", groupesDirects=[1], groupes=[1], feuilles=[2],
             epinglee=True, creneau={"id": cm}, salle={"id": 1}),
        dict(lesson("b"), enseignementId="e2", type="TP", enseignants=[], groupesDirects=[2], groupes=[1, 2],
             feuilles=[2], epinglee=True, creneau={"id": td}, salle={"id": 2}),
    ])
    probleme["ressources"].append(dict(nature="GROUPE", id=2))
    instance, solution = documents(probleme, [assignment("a", cm, 1), assignment("b", td, 2)])
    releve = verify(instance, solution)
    data = Structure(instance)
    temps, salles = data.times_bound(), data.rooms_bound()
    assert releve["feasible"] and salles > 0
    assert temps == releve["soft"]["s03_cm_first"] * data.weights["s03_cm_first"]
    assert temps + salles == releve["objective"]


@pytest.mark.parametrize("ressource", ["enseignant", "feuille"])
def test_chevauchement_des_intervalles_dans_une_grappe(ressource):
    probleme, _ = example()
    autre_enseignant, autre_groupe = (1, 2) if ressource == "enseignant" else (2, 1)
    probleme.update(
        salles=[], creneaux=[slot(1, 1, 1, 480), slot(2, 1, 2, 510), slot(3, 1, 3, 600)],
        lecons=[dict(lesson("a"), distanciel=True),
                dict(lesson("b"), distanciel=True, coursId=2, enseignementId="e2",
                     enseignants=[autre_enseignant], feuilles=[autre_groupe])],
        poidsDesRegles=_poids("s06_preferred"),
        voeux=[dict(type="PREFERE", enseignantId=t, creneauId=c)
               for t in {1, autre_enseignant} for c in (1, 2)],
    )
    probleme["ressources"] += [dict(nature=nature, id=2) for nature in ("ENSEIGNANT", "GROUPE")]
    instance, _ = documents(probleme, [])
    optimum = _optimum(instance, [[assignment(cle, c, None) for c in (1, 2, 3)] for cle in ("a", "b")])
    data = Structure(instance)
    assert borne_grappes(data, secondes=5, plafond=2) == optimum == 1
    assert borne_grappes(data, secondes=5, plafond=1) == 0


def test_la_partition_conserve_cours_et_enseignements_entiers():
    lecons = {
        "cm": dict(coursId=1, enseignementId=1),
        "td": dict(coursId=1, enseignementId=2),
        "suite": dict(coursId=2, enseignementId=2),
        "autre": dict(coursId=3, enseignementId=3),
    }
    utilisateurs = {("t", 1): ["td", "autre"]}
    partition = grappes(lecons, utilisateurs, plafond=2)
    assert partition == [["cm", "td", "suite"], ["autre"]]


# Tests du coordinateur : trois mutants qui rendraient la borne fausse survivaient
def test_cm_et_td_sans_groupe_commun_ne_paient_rien():
    """Le TD doit passer avant le CM, mais ne partage aucun groupe avec lui : s03 vaut 0 (contrat, § 3.3)."""
    probleme, _ = example()
    probleme.update(creneaux=[slot(1, 1, 1, 480), slot(2, 1, 2, 600)], salles=[room(1), room(2)],
                    voeux=[dict(enseignantId=1, creneauId=1, type="INDISPONIBLE"), dict(enseignantId=2, creneauId=2, type="INDISPONIBLE")],
                    lecons=[dict(lesson("cm"), type="CM", coursId=1, enseignementId=1, enseignants=[1], groupes=[1], groupesDirects=[1], feuilles=[1]),
                            dict(lesson("td"), type="TD", coursId=1, enseignementId=2, enseignants=[2], groupes=[2], groupesDirects=[2], feuilles=[2])])
    instance, solution = documents(probleme, [assignment("cm", 2, 1), assignment("td", 1, 2)])
    releve = verify(profile_instance(instance, "core"), solution)
    assert releve["feasible"]
    assert Structure(instance).times_bound() <= releve["objective"] and releve["soft"]["s03_cm_first"] == 0


def test_seances_sans_enseignant_en_meme_temps():
    """Deux enseignements de deux séances sans enseignant, un seul créneau le lundi : elles s'y croisent sans conflit, la borne reste à 0."""
    probleme, _ = example()
    probleme.update(creneaux=[slot(1, 1, 1, 480), slot(2, 2, 1, 480), slot(3, 2, 2, 600), slot(4, 2, 3, 720)], salles=[room(1), room(2)], voeux=[],
                    lecons=[dict(lesson(f"{e}{i}"), type="TD", enseignementId=e, coursId=e, enseignants=[], groupes=[e], groupesDirects=[e], feuilles=[e]) for e in (1, 2) for i in (1, 2)])
    instance, solution = documents(probleme, [assignment("11", 1, 1), assignment("12", 2, 1), assignment("21", 1, 2), assignment("22", 2, 2)])
    releve = verify(profile_instance(instance, "core"), solution)
    assert releve["feasible"] and releve["soft"]["s02_distinct_days"] == 0
    assert Structure(instance)._owner_bound(5) == 0


def test_temps_ecoule_rend_la_borne_duale_jamais_le_cout():
    import highspy

    from bench.analysis.structure_cm import borne_duale

    class Interrompu:
        def minimize(self):
            pass

        def getModelStatus(self):
            return highspy.HighsModelStatus.kTimeLimit

        def getInfo(self):
            return type("Info", (), {"valid": True, "mip_dual_bound": 3.2, "objective_function_value": 10.0})()
    assert borne_duale(Interrompu()) == 4
