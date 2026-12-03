"""Compare les verdicts à l'oracle et vérifie la restauration de l'état entre gestes."""

from random import Random
from subprocess import run

import pytest

from bench.generator import generate
from bench.generator.tests.test_private_higher_ed import spec
from bench.kernel import SOURCES
from bench.kernel.deplacements import NoyauDeplacements, Verdict
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson

from .__main__ import _depart, _geste_non_rouge
from .gestes import Gestes, ajouter_voeux_prives, calibration
from .oracle import OracleStratifie, solution_avec, verifier_positions


def _jeu(*, distance=False):
    probleme, _ = example()
    probleme["lecons"] = [dict(lesson(l), enseignementId=i, coursId=i, enseignants=[i],
                              groupes=[i], groupesDirects=[i], feuilles=[i])
                         for i, l in enumerate("abc", 1)]
    probleme["voeux"] = [dict(enseignantId=3, creneauId=4, type="PREFERE")]
    probleme["lecons"][1]["distanciel"] = distance
    return documents(probleme, [assignment("a", 1), assignment("b", 2, None if distance else 1), assignment("c", 4)])


def _verifier_historique(noyau, gestes):
    with noyau:
        assert noyau.grille("c")[(4, 1)] == Verdict("vert", ())
        assert noyau.grille("c")[(5, 1)] == Verdict("orange", ("s06_preferred",))
        for lecon, cible in gestes:
            noyau.grille(lecon)
            assert noyau.deplacer(lecon, cible)
        assert not noyau.deplacer("c", (4, 2))
        grille = noyau.grille("c")
        assert grille[(4, 2)] == Verdict("rouge", ("h01_room_clash",))
        return grille


def _verifier_gestes(noyau):
    return _verifier_historique(noyau, [("a", (1, 2)), ("b", (4, 2))])


def _verifier_distance(noyau):
    with noyau:
        assert noyau.grille("b")[(1, None)] == Verdict("vert", ())


def test_verdict_invariant_apres_gestes_dans_deux_ordres():
    instance, depart = _jeu()
    gestes = [("a", (1, 2)), ("b", (4, 2))]
    grille = _verifier_historique(NoyauDeplacements(instance, depart), gestes)
    assert grille == _verifier_historique(NoyauDeplacements(instance, depart), gestes[::-1])
    placements = dict(gestes, c=(4, 1))
    verifier_positions(instance, depart, placements, "c", grille)


def test_tirage_prefere_et_occupe_sur_planning_courant():
    instance, depart = _jeu()
    placements = dict(a=(1, 1), b=(2, 1), c=(5, 1))
    positions = NoyauDeplacements(instance, depart)
    with positions:
        gestes = Gestes(instance, placements, positions.positions, Random(1))
        assert gestes.tirer("prefere") == ("c", (4, 1))
        placements.update(a=(3, 2), b=(4, 2), c=(5, 2))
        lecon, case = gestes.tirer("occupee")
        assert case in {cible for autre, cible in placements.items() if autre != lecon}
        lecon, case = gestes.tirer("hasard")
        assert case != placements[lecon] and case in positions.positions[lecon]


def test_tirage_occupe_exclut_le_second_creneau_de_la_seance():
    probleme, _ = example()
    probleme["lecons"] = [dict(lesson("a"), longueur=2)]
    instance, _ = documents(probleme, [assignment("a", 1)])
    gestes = Gestes(instance, {"a": (1, 1)}, {}, Random(1))
    with pytest.raises(ValueError, match="Aucune cible pour un geste occupee"):
        gestes.tirer("occupee")


def test_une_seance_a_distance_peut_se_deplacer_sans_salle():
    instance, depart = _jeu(distance=True)
    _verifier_distance(NoyauDeplacements(instance, depart))


def test_aucune_derive_apres_quinze_gestes_sur_s3_serre():
    instance = generate("S3-tight", seed=1)
    depart = _depart(instance, 1)
    placements = {a["lesson_id"]: (a["slot_id"], a["room_id"]) for a in depart["assignments"]}
    with NoyauDeplacements(instance, depart) as noyau:
        gestes = Gestes(instance, placements, noyau.positions, Random(1))
        for _ in range(15):
            lecon, cible, grille, _ = _geste_non_rouge(noyau, gestes)
            assert cible != placements[lecon] and grille[cible].couleur in ("orange", "vert")
            assert noyau.deplacer(lecon, cible)
            placements[lecon] = cible
        courant = solution_avec(depart, placements)
        assert verify(instance, courant)["feasible"]
        with NoyauDeplacements(instance, courant) as neuf:
            for lecon in sorted(placements):
                assert noyau.grille(lecon) == neuf.grille(lecon), lecon


@pytest.mark.parametrize("orange,attendus", [(250, (600, 200, 200)), (50, (750, 200, 50))])
def test_oracle_stratifie_et_reporte_le_manque(monkeypatch, orange, attendus):
    def verifier(instance, depart, placements, lecon, positions):
        assert placements == {"a": (1, None)}

    monkeypatch.setattr("bench.moves.oracle.verifier_positions", verifier)
    oracle = OracleStratifie(1_000, Random(1))
    grille = {(couleur, rang): Verdict(couleur, ()) for couleur, total in
              (("rouge", 1_100), ("vert", 250), ("orange", orange)) for rang in range(total)}
    placements = {"a": (1, None)}
    oracle.relever(0, None, None, placements, "a", grille)
    placements["a"] = (2, None)
    assert oracle.verifier()[0] == dict(zip(("rouge", "vert", "orange"), attendus, strict=True))


def test_les_voeux_prives_sont_synthetiques_et_gardent_le_temoin():
    instance = generate(spec(300, "tight"), seed=1)
    avec_voeux = ajouter_voeux_prives(instance, 1)
    assert avec_voeux == ajouter_voeux_prives(instance, 1)
    assert avec_voeux["instance_hash"] != instance["instance_hash"]
    assert avec_voeux["planted"]["assignments"] == instance["planted"]["assignments"]
    assert verify(avec_voeux, avec_voeux["planted"])["feasible"]
    anciens = instance["problem"]["voeux"]
    nouveaux = avec_voeux["problem"]["voeux"]
    assert nouveaux[:len(anciens)] == anciens
    assert {v["type"] for v in nouveaux[len(anciens):]} == {"PREFERE"}


@pytest.mark.parametrize("graine", [0, 100, 301, 302, 303, 401, 402, 403])
def test_refuse_les_graines_hors_calibration(graine):
    with pytest.raises(ValueError, match="entre 1 et 99"):
        calibration(graine)


@pytest.mark.parametrize("avant,apres,scenario,erreur", [
    ("apres[k] < avant[k]", "apres[k] > avant[k]", _verifier_gestes, AssertionError),
    ("etat.poser(lecon, ancienCreneau, ancienneSalle);\n        }",
     "/* état non restauré */\n        }", _verifier_gestes, RuntimeError),
    ("if (etat.dur() == 0) return true;", "if (etat.dur() >= 0) return true;", _verifier_gestes, AssertionError),
    ("etat.d.lecons[lecon].distance ? -1 : 0", "0", _verifier_distance, RuntimeError),
], ids=("voeu-perdu", "apercu-non-restaure", "geste-rouge-accepte", "sans-salle-omise"))
def test_tue_le_mutant(tmp_path, avant, apres, scenario, erreur):
    instance, depart = _jeu(distance=scenario is _verifier_distance)
    scenario(NoyauDeplacements(instance, depart))
    mutant = NoyauDeplacements(instance, depart)
    classe = mutant.cmd.index("-cp") + 1
    source = tmp_path / "Deplacements.java"
    texte = (SOURCES / source.name).read_text(encoding="utf-8")
    assert texte.count(avant) == 1
    source.write_text(texte.replace(avant, apres), encoding="utf-8")
    autres = sorted(str(p) for p in SOURCES.glob("*.java") if p.name != source.name)
    compilation = run(["javac", "--release", "17", "-encoding", "UTF-8",
                       "-d", str(tmp_path), *autres, str(source)],
                      capture_output=True, text=True, encoding="utf-8", timeout=60)
    assert compilation.returncode == 0, compilation.stderr
    mutant.cmd[classe] = str(tmp_path)
    with pytest.raises(erreur):
        scenario(mutant)
