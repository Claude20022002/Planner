"""Régressions du filtrage, du calcul des bornes et de la séparation des lots."""

from datetime import date
import json

from bench.field import preprocess
from bench.field.observations import extraire, nombre

JOUR = date(2026, 12, 3)


def observation(valeur, source, scope, confidence="B", **champs):
    return dict(value=valeur, source=source, scope=scope, confidence=confidence, **champs)


def test_unites_et_null():
    assert nombre(120, "minutes", "heure") == (2, "exact")
    assert nombre(1.5, "heure", "minute") == (90, "exact")
    assert nombre({"minimum_exclusive": 425}, "étudiants", "etudiant") == (425, "minimum_exclusive")
    assert nombre(None, "heure", "minute") == (None, None)


def test_observations_par_perimetre(tmp_path):
    (tmp_path / "SOURCES.md").write_text(
        "| S01 | Éditeur | Éditeur | Titre | URL | page | 2026 | 2026 | Public | B |\n"
        "| S02 | Éditeur | Éditeur | Titre | URL | page | 2020 | 2026 | Public | C |\n"
        "| S03 | Éditeur | Éditeur | Titre | URL | page | 2025 | 2026 | Public | B |\n",
        encoding="utf-8",
    )
    dossiers = tmp_path / "etablissements"
    dossiers.mkdir()
    valeurs = dict(
        students=[observation(430, "S01", "inscrits"), observation(300, "S03", "inscrits"),
                  observation(470, "S02", "inscrits", confidence="C"), observation(720, "S03", "réseau")],
        capacity=observation(1214, "S01", "places"),
        campuses=observation(5, "S02", "réseau", confidence="C"),
        rooms=None,
    )
    for statut, contenu in (("prive", valeurs), ("public", {"students": observation(9900, "S01", "inscrits")})):
        doc = dict(cycle="superieur", status=statut, country="MA", establishment="Libellé confidentiel",
                   values=contenu, timetable={}, calendar={})
        (dossiers / f"{statut}.json").write_text(json.dumps(doc), encoding="utf-8")

    sortie = extraire(tmp_path, JOUR)
    etudiants = [p for p in sortie if p["field"] == "values.students" and not p["public_reference_only"]]
    assert [p["parameter"]["high"] for p in etudiants] == [470, 720]
    assert etudiants[0]["parameter"]["low"] == 300
    assert etudiants[0]["parameter"]["mode"] in (300, 430)
    appoint = etudiants[0]["observations"][-1]
    assert appoint["confidence"] == "C" and appoint["old"]
    campus = next(p for p in sortie if p["field"] == "values.campuses")
    assert campus["parameter"]["n_obs"] == 0 and campus["parameter"]["mode"] is None
    salle = next(p for p in sortie if p["field"] == "values.rooms")
    assert salle["observations"] == [None]
    assert next(p for p in sortie if p["public_reference_only"])["parameter"]["high"] == 9900
    assert "confidentiel" not in json.dumps(sortie)


def test_cbctt_preprocess_ignore_les_paires(tmp_path):
    terrain = tmp_path / "terrain"
    terrain.mkdir()
    (terrain / "SOURCES.md").touch()
    (terrain / "etablissements").mkdir()
    cbctt = tmp_path / "ctt"
    cbctt.mkdir()
    contenu = """Name: Anonyme
Courses: 1
Rooms: 1
Days: 2
Periods_per_day: 2
Curricula: 1
Constraints: 1
COURSES:
cours enseignant 2 2 20
ROOMS:
salle 30
CURRICULA:
cursus 1 cours
UNAVAILABILITY_CONSTRAINTS:
cours 0 0
END.
"""
    for i in range(1, 22):
        (cbctt / f"comp{i:02d}.ctt").write_text(contenu if i % 2 else "Paire scellée", encoding="utf-8")
    profil = preprocess.preparer(terrain, cbctt, JOUR)
    stats = profil["benchmark"]["parameters"]
    assert len(profil["benchmark"]["instances"]) == 11
    assert stats["seances_par_cours"]["low"] == 2
    assert stats["disponibilite_par_cours"]["mode"] == .75
    assert stats["occupation_salles"]["high"] == .5
    assert {frozenset(p) for p in profil["parameters"].values()} == {
        frozenset(("low", "mode", "high", "unit", "n_obs", "provenance"))
    }
    assert "public_benchmark" in preprocess.couverture(profil)
