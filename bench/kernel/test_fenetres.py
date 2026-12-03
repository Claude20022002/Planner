"""Vérifie les coups restreints et les plannings obtenus avec des séances gelées."""

from random import Random
from subprocess import run

import pytest

from bench.generator import generate
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot

from . import CODES, _compteurs, commande
from .export import exporter
from .test_noyau import dossier


def lancer(*arguments, entree=None, classes=None, verifier_sortie=True):
    cmd = commande(*arguments) if classes is None else [
        "java", "-XX:+UseSerialGC", "-XX:ActiveProcessorCount=1", "-cp",
        str(classes), "Noyau", *map(str, arguments),
    ]
    cmd[5] = "EssaiFenetre"
    resultat = run(cmd, input=entree, capture_output=True, text=True, encoding="utf-8", timeout=180)
    if verifier_sortie:
        assert resultat.returncode == 0, resultat.stderr
    return resultat


def cas_propositions(dossier):
    p, _ = example()
    p["lecons"] += [lesson("c"), lesson("p")]
    for i, l in enumerate(p["lecons"][2:], 2):
        l.update(enseignants=[i], groupes=[i], groupesDirects=[i], feuilles=[i])
    p["lecons"][3].update(epinglee=True, creneau={"id": 5}, salle={"id": 2})
    placements = [assignment("a", 1), assignment("b", 2), assignment("c", 1, 2), assignment("p", 5, 2)]
    instance, depart = documents(p, placements)
    chemin = dossier / "propositions.n1"
    index = exporter(instance, chemin, "full", depart)
    return chemin, ",".join(str(index.lecons.index(l)) for l in ("a", "p"))


@pytest.mark.parametrize("strategie", ["FILTRE", "KEMPE"])
def test_propositions_et_refus(dossier, strategie):
    chemin, selection = cas_propositions(dossier)
    _, simples, salles, chaines, refus = map(
        int, lancer("propositions", chemin, strategie, selection).stdout.split())
    assert simples > 0 and salles > 0 and chaines > 0 and refus > 0


def cas_reprise(dossier):
    p, placements = example()
    instance, depart = documents(p, placements)
    chemin = dossier / "reprise.n1"
    index = exporter(instance, chemin, "full", depart)
    return chemin, index.lecons.index("b"), index.creneaux.index(5)


@pytest.mark.parametrize("strategie", ["FILTRE", "DESCENTE"])
def test_fenetre_vide_et_meilleur_global_different(dossier, strategie):
    chemin, lecon, creneau = cas_reprise(dossier)
    assert lancer("reprise", chemin, strategie, lecon, creneau).stdout.split() == ["5100", "0", "0"]


def _tirages(dossier, scenario):
    for graine in range(1, 100):
        instance = generate(f"{scenario}-easy", seed=graine)
        chemin = dossier / f"{scenario}-{graine}.n1"
        depart = instance["planted"]
        index = exporter(instance, chemin, "full", depart)
        non_epinglees = {lecon["id"] for lecon in instance["problem"]["lecons"] if not lecon["epinglee"]}
        mobiles = [i for i, l in enumerate(index.lecons) if l in non_epinglees]
        hasard = Random(graine)
        for part in (5, 25, 60):
            libres = sorted(hasard.sample(mobiles, max(1, round(len(mobiles) * part / 100))))
            check = int(graine <= 3)
            strategie = "KEMPE" if graine % 2 else "FILTRE"
            ligne = f"{chemin}\t{graine}\t500\t{check}\t{strategie}\t{','.join(map(str, libres))}\n"
            yield part, instance, index, libres, ligne


@pytest.mark.parametrize("scenario", ["S1", "S2", "S3"])
def test_fenetres_tirees(dossier, scenario):
    essais = list(_tirages(dossier, scenario))
    lignes = lancer("serie", entree="".join(c[4] for c in essais)).stdout.splitlines()
    mobiles = dict.fromkeys((5, 25, 60), 0)
    refus = 0
    for (part, instance, index, libres, _), ligne in zip(essais, lignes, strict=True):
        coups, _, rejetes, _, *placements = map(int, ligne.split())
        positions = enumerate(zip(placements[::2], placements[1::2], strict=True))
        affectations = index.affectations([(i, c, s) for i, (c, s) in positions])
        depart = instance["planted"]
        avant = {a["lesson_id"]: a for a in depart["assignments"]}
        changes = {a["lesson_id"] for a in affectations if a != avant[a["lesson_id"]]}
        solution = dict(depart, assignments=affectations)
        assert coups == 500 and verify(instance, solution)["feasible"]
        assert changes <= {index.lecons[l] for l in libres}
        mobiles[part] += bool(changes)
        refus += rejetes
    assert all(mobiles.values())
    print(f"{scenario} {len(essais)} fenêtres, changements {mobiles}, {refus} refus")


def cas_delta(dossier, regle):
    p, _ = example()
    p["creneaux"] = [slot(1, 1, 1, 480), slot(2, 1, 2, 550), slot(3, 1, 3, 630), slot(4, 2, 1, 480)]
    p["salles"] = [room(1, 1), room(2, 2 if regle == "h12_travel" else 1)]
    p["parametres"]["trajetDefautMinutes"] = 45
    if regle == "h11_daily_minutes":
        p["parametres"].update(maxMinutesJourGroupe=90, maxMinutesJourEnseignant=90)
    creneau = 3 if regle == "s04_gaps" else 2
    salle = 2 if regle in ("h12_travel", "s09_room_change") else 1
    instance, depart = documents(p, [assignment("a", 1), assignment("b", 4)])
    apres = dict(depart, assignments=[assignment("a", 1), assignment("b", creneau, salle)])
    chemin = dossier / "delta.n1"
    index = exporter(instance, chemin, "full", depart)
    libre = index.lecons.index("b")
    args = ("pose", chemin, libre, libre, index.creneaux.index(creneau), index.salles.index(salle))
    return args, _compteurs(verify(instance, depart)), _compteurs(verify(instance, apres))


@pytest.mark.parametrize("regle,nombre", [
    ("h11_daily_minutes", 2), ("h12_travel", 2), ("s04_gaps", 1), ("s09_room_change", 1),
])
def test_delta_libre_gelee(dossier, regle, nombre):
    args, avant, apres = cas_delta(dossier, regle)
    assert avant[CODES.index(regle)] == 0 and apres[CODES.index(regle)] == nombre
    assert avant[1] == apres[1] == 0  # c02 : une séance gelée n'est pas une séance épinglée.
    scores = [list(map(int, ligne.split())) for ligne in lancer(*args).stdout.splitlines()]
    assert [score[:len(avant)] for score in scores] == [avant, apres, avant]
