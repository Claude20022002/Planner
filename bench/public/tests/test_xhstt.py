"""XHSTT : table de règles commune, découpe, verdict et parts du poids souple (plan court de la conversion, § 4 et § 7).

Instance fictive (`xhstt_fictif`) : aucune instance publique dans le dépôt.
"""

import zipfile

import pytest

from bench.public.couverture import contrainte as ligne, rapport, synthese
from bench.public.tests.xhstt_fictif import TOUT_PLACER, contrainte, evenements, groupes, instance, temps_groupes, texte
from bench.public.xhstt import couverture, lire_archive, principal, regles
from bench.public.xhstt_lecture import Lue, decoupe

SALLE = ("Salle", "Room")
JOURS = [(f"J{d}",) for d in range(5)]


def decisions(evts, contraintes, **options):
    lue = Lue(instance(evts, contraintes, **options))
    morceaux, _ = decoupe(lue)
    return {d["element"].get("Id"): d for d in regles(lue, morceaux)}


def test_statuts_et_parts_du_poids_souple():
    evts = [("E1", 1, ["C1"], [SALLE, ("Prof", "Teacher")]), ("E2", 3, ["C1"], [])]
    k = [TOUT_PLACER, contrainte("AssignResource", "k2", interieur=groupes("EventGroup", "gE") + "<Role>Salle</Role>"),
         contrainte("LimitIdleTimes", "k4", False, 3, groupes("ResourceGroup", "gC")),
         contrainte("LimitIdleTimes", "k5", False, 1, groupes("ResourceGroup", "gT")),
         contrainte("PreferTimes", "k6", False, 6, evenements("E1") + "<Times><Time Reference=\"J0P0\"/></Times>", "Quadratic")]
    r = couverture(instance(evts, k))
    assert r["instance"] == "xhstt-XX-ESSAI" and r["verdict"] == "mesurable" and r["raisons"] == []
    assert r["contraintes"]["AssignTime"] == {"traduite": 1} and r["contraintes"]["AssignResource"] == {"traduite": 1}
    assert r["contraintes"]["LimitIdleTimes"] == {"approchee": 1, "ignoree": 1}  # classes : s04 ; enseignants : rien
    assert r["contraintes"]["PreferTimes"] == {"approchee": 1}  # coût quadratique
    assert r["contraintes"]["Découpe d'événement"] == {"approchee": 1}  # E2 : 2 + 1
    assert r["poids_souple_ignore_pct"] == 10.0 and r["poids_souple_approche_pct"] == 90.0
    assert r["notes"] == ["1 événements sans salle dans XHSTT : distanciel (E3-4)"]


def test_enseignant_a_choisir_obligatoire_rend_non_prise_en_charge():
    k = [contrainte("AssignResource", "k3", interieur=groupes("EventGroup", "gE") + "<Role>Prof</Role>")]
    r = couverture(instance([("E1", 1, ["C1"], [("Prof", "Teacher")])], k))
    assert r["verdict"] == "non prise en charge"
    assert r["raisons"] == ["AssignResource obligatoire ignorée : Planner ne choisit ni l'enseignant ni le groupe d'un cours"]


def test_plusieurs_salles_restent_mesurables_e3_11():
    r = couverture(instance([("E1", 1, ["C1", "S1", "S2"], [])], [TOUT_PLACER]))
    assert r["verdict"] == "mesurable" and r["notes"] == ["salles multiples : 1 leçons d'ombre (1 événements) (E3-11)"]


def test_role_de_salle_facultatif_note_comme_plus_strict():
    r = couverture(instance([("E1", 1, ["C1"], [SALLE])], [TOUT_PLACER]))
    assert r["notes"] == ["1 rôles de salle sans AssignResource obligatoire : salle exigée quand même (h07) : plus stricte que l'original, coût jamais comparé à la meilleure solution connue"]


def test_plus_de_six_jours_rend_non_prise_en_charge():
    r = couverture(instance([("E1", 1, ["C1"], [])], [TOUT_PLACER], jours=10))
    assert r["verdict"] == "non prise en charge" and r["raisons"] == ["10 jours (le contrat en dit 6 au plus)"]


def test_decoupe_generique_e3_5():
    coupe = lambda evts, k=(): decoupe(Lue(instance(evts, k)))  # noqa: E731
    assert coupe([("E", 5, ["C1"], [])])[0] == {"E": [2, 2, 1]}  # le moins de morceaux
    un = contrainte("SplitEvents", "s", interieur=groupes("EventGroup", "gE") + "<MinimumDuration>1</MinimumDuration>"
                    "<MaximumDuration>1</MaximumDuration><MinimumAmount>1</MinimumAmount><MaximumAmount>99</MaximumAmount>")
    assert coupe([("E", 3, ["C1"], [])], [un])[0] == {"E": [1, 1, 1]}  # MaximumDuration 1
    sans_double = contrainte("DistributeSplitEvents", "d", False, 5, groupes("EventGroup", "gE") + "<Duration>2</Duration><Minimum>0</Minimum><Maximum>0</Maximum>")
    assert coupe([("E", 3, ["C1"], [])], [sans_double])[0] == {"E": [1, 1, 1]}  # le coût souple passe avant le nombre de morceaux


def test_decoupe_obligatoire_impossible_rend_non_prise_en_charge_e3_2():
    entier = contrainte("SplitEvents", "s", interieur=groupes("EventGroup", "gE") + "<MinimumDuration>1</MinimumDuration>"
                        "<MaximumDuration>9</MaximumDuration><MinimumAmount>1</MinimumAmount><MaximumAmount>1</MaximumAmount>")
    evts = [("E", 3, ["C1"], []), ("F", 2, ["C2"], [])]
    assert decoupe(Lue(instance(evts, [entier]))) == ({"F": [2]}, ["E"])
    r = couverture(instance(evts, [TOUT_PLACER, entier]))
    assert r["verdict"] == "non prise en charge" and r["raisons"] == ["découpe obligatoire impossible en leçons de 1 ou 2 créneaux (E3-2)"]
    assert "1 événements sans découpe possible" in r["notes"]


def test_pause_dite_par_suivant_nul_e3_6():
    evts = [("D", 2, ["C1"], []), ("S", 1, ["C2"], [])]
    partout = temps_groupes(("Tous",))
    hors_fins = groupes("EventGroup", "gE") + "<Duration>2</Duration>" + temps_groupes(("Premieres",))
    d = decisions(evts, [contrainte("PreferTimes", "p", interieur=hors_fins)])
    assert (d["p"]["statut"], d["p"]["traduction"]) == ("traduite", "suivant_nul")
    # sans attribut Duration, mais visant exactement les doubles : même règle
    d = decisions(evts, [contrainte("PreferTimes", "p", interieur=evenements("D") + temps_groupes(("Premieres",)))])
    assert d["p"]["traduction"] == "suivant_nul"
    # visant aussi une simple : enseignant fictif, approché pour la double (E3-9)
    d = decisions(evts, [contrainte("PreferTimes", "p", interieur=evenements("D", "S") + temps_groupes(("Premieres",)))])
    assert (d["p"]["statut"], d["p"]["traduction"]) == ("approchee", "indisponible")
    d = decisions(evts, [contrainte("PreferTimes", "p", False, interieur=evenements("S") + temps_groupes(("Premieres",))),
                         contrainte("PreferTimes", "q", interieur=evenements("S") + partout)])
    assert (d["p"]["statut"], d["p"]["traduction"]) == ("traduite", "plage") and d["q"]["raison"] == "sans effet"


def test_repartition_plafonds_et_liens():
    evts = [("A", 1, ["C1"], []), ("B", 1, ["C2"], []), ("L", 3, ["C1"], []), ("M", 3, ["C2"], [])]
    liens = {"gAB": ["A", "B"], "gLM": ["L", "M"]}
    occupe = lambda bas, haut, *tg: groupes("ResourceGroup", "gC") + temps_groupes(*tg) + f"<Minimum>{bas}</Minimum><Maximum>{haut}</Maximum>"  # noqa: E731
    k = [contrainte("SpreadEvents", "s1", interieur=groupes("EventGroup", "gE") + temps_groupes(*[(j, 0, 1) for (j,) in JOURS])),
         contrainte("SpreadEvents", "s2", interieur=groupes("EventGroup", "gE") + temps_groupes(*[(j, 1, 1) for (j,) in JOURS])),
         contrainte("SpreadEvents", "s3", False, interieur=groupes("EventGroup", "gE") + temps_groupes(("Premieres", 0, 1))),
         contrainte("LinkEvents", "l1", interieur=groupes("EventGroup", "gAB")),
         contrainte("LinkEvents", "l2", interieur=groupes("EventGroup", "gLM")),
         contrainte("LimitBusyTimes", "b1", interieur=occupe(0, 2, *JOURS)),
         contrainte("LimitBusyTimes", "b2", False, interieur=occupe(2, 9, *JOURS)),
         contrainte("LimitBusyTimes", "b3", interieur=occupe(5, 5, ("Premieres",)))]
    d = decisions(evts, k, liens=liens)
    assert [d[i]["statut"] for i in ("s1", "s2", "s3")] == ["traduite", "approchee", "ignoree"]
    assert d["s1"]["traduction"] == "plafond_seances" and "minimum ignoré" in d["s2"]["raison"]
    assert (d["l1"]["statut"], d["l2"]["statut"]) == ("traduite", "approchee")  # L et M : 2 + 1, doubles découpées
    assert (d["b1"]["statut"], d["b1"]["traduction"]) == ("traduite", "plafond_heures")
    assert (d["b2"]["statut"], d["b3"]["statut"]) == ("ignoree", "ignoree")  # minimum seul ; groupe hors jour (E3-10)
    r = couverture(instance(evts, k, liens=liens))
    assert r["raisons"] == ["LimitBusyTimes obligatoire ignorée : groupe de temps autre qu'un jour : aucun équivalent"]


def test_rapport_commun_refuse_un_statut_inconnu_et_resume():
    with pytest.raises(ValueError):
        ligne("X", True, "presque")
    a = rapport("a", "jeu", [ligne("X", True, "ignoree", raison="r")])
    b = rapport("b", "jeu", [ligne("X", False, "traduite", 4)], notes=["n"])
    assert b["notes"] == ["n"] and a["notes"] == []
    assert synthese([a, b]) == {"instances": 2, "verdicts": {"non prise en charge": 1, "mesurable": 1}, "raisons": {"X obligatoire ignorée : r": 1}}


def test_archive_zip_et_ligne_de_commande(tmp_path, capsys):
    chemin = tmp_path / "essai.zip"
    with zipfile.ZipFile(chemin, "w") as archive:
        archive.writestr("essai.xml", texte([("E1", 1, ["C1"], [])], [TOUT_PLACER], jours=1))
    assert lire_archive(chemin).find("Instances")[0].get("Id") == "XX-ESSAI"
    assert principal([str(chemin), "--json", str(tmp_path / "couverture.json")]) == 0
    assert "xhstt-XX-ESSAI" in capsys.readouterr().out and (tmp_path / "couverture.json").exists()
