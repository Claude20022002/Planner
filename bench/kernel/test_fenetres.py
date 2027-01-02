"""Vérifie les coups restreints et les plannings obtenus avec des séances gelées."""

from random import Random
from subprocess import run

import pytest

from bench.generator import generate
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, lesson, room, slot

from . import CODES, _compteurs, commande
from .export import exporter
from .test_noyau import _regle, dossier


# Ces graines donnent un placement libre différent du meilleur juste avant les deux reprises.
GRAINES_REPRISE = {"BASE": 3, "GUIDE": 1, "FILTRE": 3, "ETALONNAGE": 1, "DESCENTE": 3, "OSCILLE": 2, "KEMPE": 3}


def lancer(*arguments, entree=None, classes=None, verifier_sortie=True):
    cmd = commande(*arguments) if classes is None else [
        "java", "-XX:+UseSerialGC", "-XX:ActiveProcessorCount=1", "-cp",
        str(classes), "ma.hestim.solver.noyau.NoyauBanc", *map(str, arguments),
    ]
    cmd[5] = "ma.hestim.solver.noyau.EssaiFenetre"
    cmd.insert(1, "-Dfile.encoding=UTF-8")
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
    return chemin, ",".join(str(index.lecons.index(l)) for l in ("a", "p")), index


@pytest.mark.parametrize("strategie", ["FILTRE", "KEMPE"])
def test_propositions_et_refus(dossier, strategie):
    chemin, selection, _ = cas_propositions(dossier)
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


def cas_temoins(dossier, *, cout_salle=True, oscillation=False):
    p, _ = example()
    # Un créneau par jour et trois salles égales, dont deux à coût minimal.
    p["creneaux"] = [slot(j, j, 1, 480) for j in range(1, 6)]
    p["salles"] = [room(s) for s in range(1, 4)]
    p["contraintesDeclarees"] = [
        _regle("PLAGE", "MOYEN", lecons=["a"], creneaux=[4], salles=[]),
        _regle("PLAGE", "MOYEN", id=2, lecons=["b"], creneaux=[1, 4, 5], salles=[]),
    ]
    if cout_salle:
        p["contraintesDeclarees"].append(
            _regle("PLAGE", "SOUPLE", id=3, lecons=[], creneaux=list(range(1, 6)), salles=[1])
        )
    placements = [assignment("a", 1, 2), assignment("b", 2, 2) if oscillation else assignment("b", 5)]
    instance, depart = documents(p, placements)
    chemin = dossier / "temoins.n1"
    return chemin, exporter(instance, chemin, "full", depart)


def observer_temoins(chemin, strategie, selection, budget, *depart, graine=1, classes=None):
    sortie = lancer("temoins", chemin, strategie, selection, graine, budget, *depart, classes=classes)
    libres, *lignes = [list(map(int, ligne.split())) for ligne in sortie.stdout.splitlines()]
    courant, global_ = [(tuple(ligne[:2]), list(zip(ligne[2::2], ligne[3::2], strict=True))) for ligne in lignes]
    return libres, courant, global_


def verifier_reprises(dossier, strategie, classes=None):
    # Sans variation de coût au même niveau moyen, l'étalonnage garde son cycle de 5 000 coups.
    etalonnage = strategie == "ETALONNAGE"
    chemin, index = cas_temoins(dossier, cout_salle=not etalonnage)
    gelee, libre = (index.lecons.index(l) for l in ("a", "b"))
    position_gelee = index.creneaux.index(1), index.salles.index(2)
    graine = GRAINES_REPRISE[strategie]
    for cycle in (5_000, 10_000):
        budget = cycle + 500 * etalonnage
        _, courant, global_ = observer_temoins(chemin, strategie, libre, budget, graine=graine, classes=classes)
        assert courant[1][gelee] == position_gelee, "Séance gelée déplacée"
        assert courant == global_, f"Témoin de fenêtre différent du meilleur atteint à {budget} coups"
        assert courant[0] == (0, 0), "Meilleur coût de la fenêtre non atteint"
        _, avant, meilleur_avant = observer_temoins(chemin, strategie, libre, budget - 1, graine=graine, classes=classes)
        assert avant[1][gelee] == position_gelee
        assert avant[1][libre] != meilleur_avant[1][libre], f"Aucun écart juste avant la reprise à {budget} coups"


@pytest.mark.parametrize("strategie", GRAINES_REPRISE)
def test_reprises_fenetre_non_vide(dossier, strategie):
    verifier_reprises(dossier, strategie)


def verifier_temoin_global(dossier, classes=None):
    chemin, index = cas_temoins(dossier)
    libre = index.lecons.index("b")
    _, _, global_ = observer_temoins(chemin, "FILTRE", libre, 500, classes=classes)
    assert global_[0] == (0, 0), "Le témoin global est resté au départ"
    creneau, salle = global_[1][libre]
    assert index.creneaux[creneau] in (2, 3) and index.salles[salle] in (2, 3)


def test_meilleur_global_conserve_par_la_fenetre(dossier):
    verifier_temoin_global(dossier)


def verifier_moyen_fenetre(dossier, classes=None):
    chemin, index = cas_temoins(dossier, cout_salle=False, oscillation=True)
    gelee, libre = (index.lecons.index(l) for l in ("a", "b"))
    creneau = index.creneaux.index(4)
    # À 750 coups, le seuil vaut 1. La fenêtre part à 1 et le meilleur global vaut 0.
    _, courant, global_ = observer_temoins(chemin, "OSCILLE", libre, 750, gelee, creneau, classes=classes)
    assert global_[0][0] == 0 and courant[1][gelee] == (creneau, index.salles.index(2))
    assert courant[0][0] == 2, "Oscillation perdue avec le niveau moyen global"


def test_oscillation_relative_au_meilleur_moyen_de_la_fenetre(dossier):
    verifier_moyen_fenetre(dossier)


def verifier_epinglee(dossier, classes=None):
    chemin, selection, index = cas_propositions(dossier)
    _, epinglee = map(int, selection.split(","))
    libres, courant, _ = observer_temoins(chemin, "KEMPE", selection, 500, classes=classes)
    assert libres[epinglee] == 0, "La séance épinglée est libre"
    assert courant[1][epinglee] == (index.creneaux.index(5), index.salles.index(2)), "Séance épinglée déplacée"


def test_selection_exclut_une_epinglee(dossier):
    verifier_epinglee(dossier)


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
