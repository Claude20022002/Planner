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

from .gestes import Gestes, ajouter_voeux_prives, calibration
from .oracle import verifier_positions


def _jeu():
    probleme, _ = example()
    probleme["lecons"] = [dict(lesson(l), enseignementId=i, coursId=i, enseignants=[i],
                              groupes=[i], groupesDirects=[i], feuilles=[i])
                         for i, l in enumerate("abc", 1)]
    probleme["voeux"] = [dict(enseignantId=3, creneauId=4, type="PREFERE")]
    return documents(probleme, [assignment("a", 1), assignment("b", 2), assignment("c", 4)])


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


def test_verdict_invariant_apres_gestes_dans_deux_ordres():
    instance, depart = _jeu()
    gestes = [("a", (1, 2)), ("b", (4, 2))]
    grille = _verifier_historique(NoyauDeplacements(instance, depart), gestes)
    assert grille == _verifier_historique(NoyauDeplacements(instance, depart), gestes[::-1])
    placements = dict(gestes, c=(4, 1))
    verifier_positions(instance, depart, placements, "c", grille, len(grille), Random(1))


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


@pytest.mark.parametrize("avant,apres,erreur", [
    ("apres[k] < avant[k]", "apres[k] > avant[k]", AssertionError),
    ("etat.poser(lecon, ancienCreneau, ancienneSalle);\n        }",
     "/* état non restauré */\n        }", RuntimeError),
    ("if (etat.dur() == 0) return true;", "if (etat.dur() >= 0) return true;", AssertionError),
], ids=("voeu-perdu", "apercu-non-restaure", "geste-rouge-accepte"))
def test_tue_le_mutant(tmp_path, avant, apres, erreur):
    instance, depart = _jeu()
    gestes = [("a", (1, 2)), ("b", (4, 2))]
    assert _verifier_historique(NoyauDeplacements(instance, depart), gestes)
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
        _verifier_historique(mutant, gestes)
