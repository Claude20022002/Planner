"""Contrôles du profil simulé, de sa compatibilité et de ses témoins."""

from collections import defaultdict
from hashlib import sha256
from itertools import product
import json
from pathlib import Path

import jsonschema
import pytest

from bench.field.parameters import VERSION, hypotheses
from bench.generator import GenerationError, generate
from bench.generator.specs import TOLERANCE
from bench.verifier import verify

SCHEMAS = Path(__file__).resolve().parents[2] / "schemas"


def spec(students, tension):
    parametres, _ = hypotheses()
    parametres["seances_par_cours"] = dict(low=1, mode=3, high=9, unit="seance", n_obs=814, provenance="public_benchmark")
    return dict(scenario="private_higher_ed", students=students, tension=tension,
                profile=dict(schema_version=VERSION, parameters=parametres, field_evidence=["Donnée nominative fictive"]))


@pytest.mark.parametrize("students,tension,seed", list(product((300, 800, 2000), ("easy", "medium", "tight"), (1, 2, 20))))
def test_matrice_privee(students, tension, seed):
    instance = generate(spec(students, tension), seed=seed)
    for nom, contenu in [("instance", instance), ("solution", instance["planted"])]:
        jsonschema.validate(contenu, json.loads((SCHEMAS / f"{nom}.v1.json").read_text(encoding="utf-8")))
    assert verify(instance, instance["planted"])["feasible"]
    assert "Donnée nominative fictive" not in json.dumps(instance, ensure_ascii=False)
    contexte = instance["meta"]["context"]
    probleme = instance["problem"]
    feuilles = contexte["taille_feuilles"]
    creneaux = probleme["creneaux"]
    assert sum(feuilles.values()) == students
    assert sum(p["effectif"] for p in contexte["promotions"]) == students
    assert len({p["effectif"] for p in contexte["promotions"]}) > 1
    assert {c["jour"] for c in creneaux} == set(range(1, 7))
    assert {c["regime"] for c in creneaux} == {"initiale", "continue"}
    assert any(c["debut"] >= 1020 for c in creneaux)
    assert any(len(l["groupesDirects"]) > 1 for l in probleme["lecons"] if l["type"] == "CM")
    assert any(l["regime"] == "continue" for l in probleme["lecons"])
    assert {l["type"] for l in probleme["lecons"]} == {"CM", "TD", "TP"}
    for lecon in probleme["lecons"]:
        assert len(lecon["feuilles"]) == len(set(lecon["feuilles"]))
        assert lecon["effectif"] == sum(feuilles[f] for f in lecon["feuilles"])
    bloque = defaultdict(set)
    for v in probleme["voeux"]:
        bloque[v["enseignantId"]].add(v["creneauId"])
    for tid in contexte["vacataires"]:
        assert len(bloque[tid]) >= len(creneaux) / 2
    assert abs(instance["meta"]["rho"] - instance["meta"]["spec"]["rho"]) <= TOLERANCE


def test_graines_et_parametres():
    specification = spec(300, "medium")
    origine = generate(specification, seed=1)
    assert origine == generate(specification, seed=1)
    autre = generate(specification, seed=2)
    assert origine["instance_hash"] != autre["instance_hash"]
    assert origine["meta"]["spec"]["parameters"] != autre["meta"]["spec"]["parameters"]
    for instance in (origine, autre):
        for nom, valeur in instance["meta"]["spec"]["parameters"].items():
            mesure = specification["profile"]["parameters"][nom]
            assert mesure["low"] <= valeur <= mesure["high"]
    specification["profile"]["parameters"]["campus"]["high"] = 99
    with pytest.raises(GenerationError, match="campus"):
        generate(specification)


def test_empreintes_s1_a_s6():
    empreintes = [generate(f"S{s}-{t}")["instance_hash"]
                  for s, t in product(range(1, 7), ("easy", "medium", "tight"))]
    assert sha256("".join(empreintes).encode()).hexdigest() == "a77a7b7df89243ea3eaef4b287fb0e0a958507b58af9c98412ee1da23730ae14"

def test_private_profile_accepts_margin_without_changing_classes():
    specification = spec(300, "easy")
    margin = {"tolerance": {"places": 1}}
    base = generate(specification)
    instance = generate(dict(specification, margin=margin))
    assert base["meta"]["context"] == instance["meta"]["context"]
    assert base["problem"]["lecons"] == instance["problem"]["lecons"]
    for room in instance["problem"]["salles"]:
        assert room.get("tolerance") == (None if room["type"] == "labo" else {"places": 1})
    assert verify(instance, instance["planted"])["feasible"]
