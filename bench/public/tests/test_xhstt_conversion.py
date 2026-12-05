"""XHSTT → instance.v1 : créneaux et pauses, ressources et jetons, vœux, contraintes déclarées, accord avec la table (plan court, § 7).

Instance fictive (`xhstt_fictif`), solutions construites à la main et relues par `bench.verifier` : aucune donnée publique.
"""

import json
import zipfile

import pytest

from bench.public.telecharger import Arret
from bench.public.tests.xhstt_fictif import TOUT_PLACER, contrainte, evenements, groupes, instance, temps_groupes, texte
from bench.public.xhstt import principal, regles
from bench.public.xhstt_conversion import FICTIFS, JETONS, convertir
from bench.public.xhstt_lecture import Lue, decoupe
from bench.verifier import verify

EVTS = [("M1", 2, ["C1", "P1"], [("Salle", "Room")]), ("M2", 1, ["C1", "P2", "S3"], []),
        ("M3", 3, ["C2", "P1"], []), ("M4", 1, ["C2", "P1"], [])]
LIENS = {"gM3": ["M3"], "gL": ["M2", "M4"]}
CONTRAINTES = [
    TOUT_PLACER,
    contrainte("AssignResource", "salle", interieur=groupes("EventGroup", "gE") + "<Role>Salle</Role>"),
    contrainte("PreferResources", "domaine", interieur=groupes("EventGroup", "gE") + "<Role>Salle</Role>"
               '<ResourceGroups><ResourceGroup Reference="gS"/></ResourceGroups>'),
    contrainte("PreferTimes", "doubles", interieur=groupes("EventGroup", "gE") + "<Duration>2</Duration>" + temps_groupes(("Premieres",))),
    contrainte("SpreadEvents", "un_par_jour", interieur=groupes("EventGroup", "gM3") + temps_groupes(*[(f"J{d}", 0, 1) for d in range(5)])),
    contrainte("AvoidUnavailableTimes", "c2", interieur=groupes("Resource", "C2") + '<Times><Time Reference="J0P0"/></Times>'),
    contrainte("AvoidUnavailableTimes", "p1", interieur=groupes("Resource", "P1") + '<Times><Time Reference="J3P1"/></Times>'),
    contrainte("LimitIdleTimes", "trous", False, 7, groupes("ResourceGroup", "gC")),
    contrainte("LinkEvents", "lien", interieur=groupes("EventGroup", "gL")),
]


def converti():
    return convertir(instance(EVTS, CONTRAINTES, liens=LIENS))


def solution(inst, places):
    """`places` : leçon → (créneau, salle)."""
    return {"schema_version": "solution.v1", "instance_hash": inst["instance_hash"], "solver": "main",
            "assignments": [{"lesson_id": k, "slot_id": s, "room_id": r} for k, (s, r) in places.items()]}


def test_creneaux_et_pause_dite_par_suivant_nul():
    p = converti()["problem"]
    assert len(p["creneaux"]) == 20 and p["creneaux"][0] == {"id": 1, "jour": 1, "debut": 480, "fin": 540, "rang": 1, "regime": "initiale",
                                                             "suivantId": 2, "finAvecSuivant": 600}
    # une double ne peut commencer qu'à la première heure : suivant nul partout ailleurs, sans contrainte déclarée
    assert [c["suivantId"] is not None for c in p["creneaux"][:4]] == [True, False, False, False]
    assert not [c for c in p["contraintesDeclarees"] if c["famille"] == "PLAGE"]


def test_lecons_ressources_et_jetons():
    p = converti()["problem"]
    lecons = {lc["id"]: lc for lc in p["lecons"]}
    assert [(k, lc["longueur"]) for k, lc in lecons.items()] == [("M1-1", 2), ("M2-1", 1), ("M3-1", 2), ("M3-2", 1), ("M4-1", 1)]
    assert [lc["distanciel"] for lc in lecons.values()] == [False, False, True, True, True]  # sans salle dans XHSTT (E3-4)
    domaine, s3 = JETONS + 3 + 1, JETONS + 3  # S1, S2, S3 numérotées 1 à 3
    assert lecons["M1-1"]["equipementsRequis"] == [domaine] and lecons["M2-1"]["equipementsRequis"] == [s3]
    assert {s["id"]: s["equipements"] for s in p["salles"]} == {1: [domaine], 2: [domaine], 3: [s3]}
    assert lecons["M3-1"]["enseignants"] == [1, FICTIFS + 1] and lecons["M3-1"]["feuilles"] == [2]  # P1, et C2 indisponible
    assert {(v["enseignantId"], v["creneauId"]) for v in p["voeux"]} == {(FICTIFS + 1, 1), (1, 14)}
    assert all(s["capacite"] == 1 for s in p["salles"]) and all(lc["effectif"] == 1 for lc in lecons.values())
    poids = p["poidsDesRegles"]
    assert poids["Journées sans trous"] == 7 and sum(poids.values()) == 7  # E3-8


def test_contraintes_declarees_relues_par_le_verificateur():
    inst = converti()
    declarees = inst["problem"]["contraintesDeclarees"]
    assert [(c["famille"], c["niveau"]) for c in declarees] == [("PLAFOND", "DUR"), ("ENSEMBLE", "DUR")]
    assert declarees[0]["quoi"] == "SEANCES" and declarees[0]["seuil"] == 1 and declarees[0]["paquets"] == [{"a": ["M3-1", "M3-2"]}]
    assert declarees[1]["paquets"] == [{"a": ["M2-1"], "b": ["M4-1"]}]
    bonne = {"M1-1": (1, 1), "M2-1": (3, 3), "M3-1": (5, None), "M3-2": (9, None), "M4-1": (3, None)}
    rapport = verify(inst, solution(inst, bonne))
    assert rapport["feasible"] and rapport["hard_total"] == 0
    meme_jour = verify(inst, solution(inst, {**bonne, "M3-2": (7, None)}))
    assert not meme_jour["feasible"] and meme_jour["hard"]["d_plafond"] == 1
    decale = verify(inst, solution(inst, {**bonne, "M4-1": (4, None)}))
    assert decale["hard"]["d_ensemble"] == 2  # chaque côté sans vis-à-vis


def test_conversion_et_table_d_accord():
    """Chaque décision traduite ou approchée qui porte une clé laisse sa trace dans l'instance."""
    xml = instance(EVTS, CONTRAINTES, liens=LIENS)
    lue = Lue(xml)
    cles = sorted(d["traduction"] for d in regles(lue, decoupe(lue)[0]) if d["statut"] != "ignoree" and d["traduction"])
    assert cles == ["ensemble", "indisponible", "indisponible", "jeton", "plafond_seances", "s04", "suivant_nul"]
    assert len(convertir(xml)["problem"]["contraintesDeclarees"]) == cles.count("ensemble") + cles.count("plafond_seances")


def test_non_mesurable():
    assert convertir(instance(EVTS, CONTRAINTES, liens=LIENS, jours=7)) is None


def test_lecon_d_ombre_par_salle_en_plus_e3_11():
    evts = [("E", 2, ["C1", "P1", "S3"], [("Salle", "Room")])]
    k = [TOUT_PLACER, contrainte("PreferResources", "domaine", interieur=groupes("EventGroup", "gE") + "<Role>Salle</Role>"
                                 '<ResourceGroups><ResourceGroup Reference="gS"/></ResourceGroups>')]
    inst = convertir(instance(evts, k))
    p = inst["problem"]
    principale, ombre = p["lecons"]
    assert (principale["id"], ombre["id"]) == ("E-1", "E-1-salle2")
    assert principale["equipementsRequis"] == [JETONS + 3] and ombre["equipementsRequis"] == [JETONS + 4]  # S3 fixée ; domaine S1, S2
    assert ombre["enseignants"] == ombre["feuilles"] == [] and ombre["longueur"] == 2 and not ombre["distanciel"]
    assert p["contraintesDeclarees"] == [{"id": 1, "famille": "ENSEMBLE", "niveau": "DUR", "relation": "EN_MEME_TEMPS",
                                          "paquets": [{"a": ["E-1"], "b": ["E-1-salle2"]}]}]
    assert verify(inst, solution(inst, {"E-1": (1, 3), "E-1-salle2": (1, 1)}))["feasible"]
    assert verify(inst, solution(inst, {"E-1": (1, 3), "E-1-salle2": (2, 1)}))["hard"]["d_ensemble"] == 2


def test_ligne_de_commande_convertit_hors_du_depot(tmp_path):
    chemin = tmp_path / "essai.zip"
    with zipfile.ZipFile(chemin, "w") as archive:
        archive.writestr("essai.xml", texte(EVTS, CONTRAINTES, liens=LIENS))
    assert principal([str(chemin), "--convertir", str(tmp_path / "sortie")]) == 0
    ecrit = json.loads((tmp_path / "sortie" / "xhstt-XX-ESSAI.json").read_text(encoding="utf-8"))
    assert ecrit["instance_hash"] == converti()["instance_hash"]
    with pytest.raises(Arret):
        principal([str(chemin), "--convertir", "bench/public/tmp-interdit"])


def test_preferences_souples_et_indisponibilite_de_salle_a_choisir():
    k = CONTRAINTES + [contrainte("PreferTimes", "matin", False, 4, evenements("M2") + temps_groupes(("Premieres",))),
                       contrainte("AvoidUnavailableTimes", "s1", interieur=groupes("Resource", "S1") + '<Times><Time Reference="J4P3"/></Times>')]
    plages = [c for c in convertir(instance(EVTS, k, liens=LIENS))["problem"]["contraintesDeclarees"] if c["famille"] == "PLAGE"]
    assert plages[0] == {"id": 3, "famille": "PLAGE", "niveau": "SOUPLE", "poids": 4, "lecons": ["M2-1"],
                         "creneaux": [c for c in range(1, 21) if c % 4 != 1], "salles": []}
    assert (plages[1]["niveau"], plages[1]["salles"], plages[1]["creneaux"]) == ("DUR", [1], [20])
