"""Vérifie les certificats CX-11, leur minimalité et les comptages simples."""

from collections import Counter, defaultdict
from itertools import combinations, product
import json
from pathlib import Path

from jsonschema import Draft202012Validator
import pytest

from bench.generator import GenerationError, generate, permute, relabel
from bench.generator.instance import problem_hash
from bench.generator.specs import normalize
from bench.verifier import verify

VARIANTES = ("clique", "half_day", "travel", "daily_cap", "windows")
GRILLE = tuple(product(range(1, 5), range(401, 404)))
SCHEMA = Path(__file__).resolve().parents[2] / "schemas" / "instance.v1.json"


def salles_admissibles(lecon, salles):
    return frozenset(
        s["id"] for s in salles
        if (lecon["typeSalleRequis"] is None or s["type"] == lecon["typeSalleRequis"])
        and s["capacite"] >= lecon["effectif"]
        and set(lecon["equipementsRequis"]).issubset(s["equipements"])
    )


def indisponibilites(probleme):
    bloquees = defaultdict(set)
    for voeu in probleme["voeux"]:
        if voeu["type"] == "INDISPONIBLE":
            bloquees[voeu["enseignantId"]].add(voeu["creneauId"])
    return bloquees


def tiroirs_trop_pleins(probleme):
    """Recalcule les débordements en minutes pour toutes les unions de familles."""
    minutes = {c["id"]: c["fin"] - c["debut"] for c in probleme["creneaux"]}
    assert set(minutes.values()) == {60}
    semaine = sum(minutes.values())
    bloquees = indisponibilites(probleme)
    groupes, enseignants, familles = Counter(), Counter(), Counter()
    for lecon in probleme["lecons"]:
        duree = lecon["longueur"] * 60
        for professeur in set(lecon["enseignants"]):
            enseignants[professeur] += duree
        for groupe in set(lecon["feuilles"] or lecon["groupesDirects"]):
            groupes[groupe] += duree
        if not lecon["distanciel"]:
            familles[salles_admissibles(lecon, probleme["salles"])] += duree
    unions = {frozenset()}
    for famille in familles:
        unions |= {union | famille for union in unions}
    return (
        {g for g, demande in groupes.items() if demande > semaine},
        {t for t, demande in enseignants.items()
         if demande > semaine - sum(minutes[c] for c in bloquees[t] & minutes.keys())},
        {salles for salles in unions
         if sum(d for famille, d in familles.items() if famille <= salles) > semaine * len(salles)},
    )


def domaine(lecon, creneaux, bloquees):
    interdits = set().union(*(bloquees[t] for t in lecon["enseignants"]))
    choix = {}
    for c in creneaux:
        indices = (c["id"],)
        if lecon["longueur"] == 2:
            if c["suivantId"] is None:
                continue
            indices += (c["suivantId"],)
        if c["regime"] == lecon["regime"] and not interdits.intersection(indices):
            choix[c["id"]] = frozenset(indices)
    return choix


def _reverifier(instance):
    """Déduit la contradiction du corps et retourne les positions d'un témoin réduit."""
    variante = instance["meta"]["variant"]
    preuve = json.loads(instance["meta"]["infeasibility_proof"])
    assert preuve["variante"] == variante and preuve["raison"]
    probleme = instance["problem"]
    coordonnees = {(c["jour"], c["rang"]): c for c in probleme["creneaux"]}
    creneaux = [coordonnees[tuple(c)] for c in preuve["creneaux"]]
    assert len({c["id"] for c in creneaux}) == len(creneaux)
    assert all((a["jour"], a["fin"]) <= (b["jour"], b["debut"]) for a, b in zip(creneaux, creneaux[1:]))
    types = set(preuve["lecons"]["types_salle_requis"])
    lecons = [l for l in probleme["lecons"] if l["typeSalleRequis"] in types]
    assert len(lecons) == preuve["lecons"]["nombre"]
    assert all(not l["epinglee"] and not l["distanciel"] for l in lecons)
    salles = {s["id"]: s for s in probleme["salles"]}
    eligibles = [salles_admissibles(l, salles.values()) for l in lecons]
    enseignants = [set(l["enseignants"]) for l in lecons]
    groupes = [set(l["feuilles"]) for l in lecons]
    assert preuve["ressources"] == dict(
        salles=len(set().union(*eligibles)), groupes=len(set().union(*groupes)),
        enseignants=len(set().union(*enseignants)),
    )
    bloquees = indisponibilites(probleme)
    domaines = [domaine(l, probleme["creneaux"], bloquees) for l in lecons]
    tous = [c["id"] for c in creneaux]
    for choix in domaines:
        assert choix and set().union(*choix.values()) == set(tous)
    if variante == "half_day":
        # Chaque triplet ne présente que les deux départs qui se chevauchent.
        assert len(lecons) == 3 and len(tous) == 6 and set.intersection(*groupes)
        a, b, c, d, e, f = tous
        attendu = {a: {a, b}, b: {b, c}, d: {d, e}, e: {e, f}}
        assert all(choix == attendu for choix in domaines)
        return lecons, eligibles, [a, d]

    assert all(choix == {c: {c} for c in tous} for choix in domaines)
    if variante == "clique":
        assert len(lecons) == 3 and len(tous) == 2
        aretes = [a & b for a, b in combinations(enseignants, 2)]
        assert all(len(a) == 1 for a in aretes) and len(set().union(*aretes)) == 3
        assert sum(map(len, groupes)) == len(set().union(*groupes)) == 3
        assert all(len(s) >= 2 for s in eligibles)
    elif variante == "travel":
        assert len(lecons) == len(tous) == 2 and set.intersection(*groupes)
        assert creneaux[0]["jour"] == creneaux[1]["jour"]
        assert all(len(s) == 1 for s in eligibles)
        campus = sorted(salles[next(iter(s))]["campusId"] for s in eligibles)
        assert campus[0] != campus[1]
        params = probleme["parametres"]
        trajet = params["trajets"].get(f"{campus[0]}-{campus[1]}", params["trajetDefautMinutes"])
        assert 0 <= creneaux[1]["debut"] - creneaux[0]["fin"] < trajet
    elif variante == "daily_cap":
        assert len(lecons) == len(tous) and len({c["jour"] for c in creneaux}) == 1
        assert set.intersection(*groupes)
        demande = sum(c["fin"] - c["debut"] for c in creneaux)
        params = probleme["parametres"]
        assert demande - 60 <= params["maxMinutesJourGroupe"] < demande
        assert max(Counter(t for ts in enseignants for t in ts).values()) * 60 <= params["maxMinutesJourEnseignant"]
    elif variante == "windows":
        assert len(lecons) == 3 and len(tous) == 2
        assert all(len(s) == 1 and s == eligibles[0] for s in eligibles)
        for ressources in (enseignants, groupes):
            assert sum(map(len, ressources)) == len(set().union(*ressources)) == 3
    else:
        pytest.fail(f"Certificat inconnu : {variante}")
    return lecons, eligibles, tous


@pytest.mark.parametrize("variante", VARIANTES)
@pytest.mark.parametrize(("taille", "graine"), GRILLE)
def test_certificat_minimal_et_comptages(taille, graine, variante):
    scenario = f"S{taille}-medium"
    base = generate(scenario, seed=graine)
    instance = generate(dict(normalize(scenario), variant=variante), seed=graine)
    assert instance["expected_feasibility"] == "infeasible" and instance["planted"] is None
    assert not any(tiroirs_trop_pleins(base["problem"]))
    assert not any(tiroirs_trop_pleins(instance["problem"]))
    lecons, salles, creneaux = _reverifier(instance)

    for retiree in lecons:
        residuelles = [(l, s) for l, s in zip(lecons, salles) if l is not retiree]
        ajouts = [dict(lesson_id=l["id"], slot_id=c, room_id=min(s))
                  for (l, s), c in zip(residuelles, creneaux[:len(residuelles)], strict=True)]
        probleme = dict(instance["problem"], lecons=[l for l in instance["problem"]["lecons"] if l is not retiree])
        empreinte = problem_hash(probleme)
        reduite = dict(instance, problem=probleme, instance_hash=empreinte)
        temoin = dict(base["planted"], instance_hash=empreinte, assignments=[*base["planted"]["assignments"], *ajouts])
        rapport = verify(reduite, temoin)
        assert rapport["feasible"], (retiree["id"], rapport["hard"])


@pytest.mark.parametrize("variante", VARIANTES)
def test_certificat_et_schema_apres_transformations(variante):
    instance = generate(dict(normalize("S1-medium"), variant=variante), seed=401)
    renommee, _ = relabel(instance, 11)
    schema = Draft202012Validator(json.loads(SCHEMA.read_bytes()))
    for version in (instance, permute(instance, 7), renommee):
        schema.validate(version)
        _reverifier(version)


@pytest.mark.parametrize("variante", ("pigeonhole", "teacher_blocked", "room_capacity", "no_room"))
def test_comptages_detectent_les_anciennes_variantes(variante):
    instance = generate(dict(normalize("S2-medium"), variant=variante), seed=401)
    assert any(tiroirs_trop_pleins(instance["problem"]))


@pytest.mark.parametrize(("variante", "options"), (
    ("half_day", dict(slots_per_day=4)), ("travel", dict(slots_per_day=2)),
    ("windows", dict(days=1, slots_per_day=2)), ("clique", dict(n_declared=1, rho=0.45)),
))
def test_variante_refuse_une_base_incompatible(variante, options):
    spec = dict(normalize("S1-easy"), rho=0, variant=variante)
    spec.update(options)
    with pytest.raises(GenerationError, match=variante if "n_declared" not in options else "contraintes déclarées"):
        generate(spec, seed=401)


# Empreintes relevées sur 20f96c86 avant la greffe CX-11.
@pytest.mark.parametrize(("scenario", "graine", "variante", "empreinte"), (
    ("S1-easy", 1, None, "a998ac2a4334b0f8a11a4f4f628a390f0cb3eedbd00dfbebd3278d8606f54c40"),
    ("S2-medium", 2, None, "7e5b30990531cb55ead756d0890d9cdb7f662a67738e1870418a98d0c63a9967"),
    ("S3-tight", 3, None, "ed4e3db4b166e84b33cc73724509cd962e4de059f8fc72fd4d7d1881c7de602b"),
    ("S4-easy", 404, None, "c6978d7dd2a7580a8b5db0010e7f222fd50ebc32afa555fc2b14209ba41f3155"),
    ("S5-medium", 5, None, "ed0ccd0dee9f01610f9c6f497e46c5927585e3134d38e7851f787fc1b5b62502"),
    ("S6-tight", 6, None, "dfacda8a813ea2cacd2bb10f2c1b6fcae4905e5397bc6212d960f407bc6c8b12"),
    ("S2-medium", 401, "pigeonhole", "8a99afa565d08e2c136c044ca1f0801c039a91486080af3b3426b91a9afb0ce2"),
    ("S2-medium", 401, "teacher_blocked", "c99a789168578197694838efcdac69db7687e8eab35df9296c86673786d9d6d9"),
    ("S2-medium", 401, "room_capacity", "e644f4d9cba5c9e757dfc3069a897b05193ac62dd9fcf8eba63448a68b1c49fd"),
    ("S2-medium", 401, "no_room", "16245f4e0dd564ab524b576c58108e4c6d54635f181a7e3f8d19404da9ed1920"),
))
def test_empreintes_historiques(scenario, graine, variante, empreinte):
    spec = dict(normalize(scenario), variant=variante)
    assert generate(spec, seed=graine)["instance_hash"] == empreinte
