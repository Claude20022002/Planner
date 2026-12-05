"""ITC 2019 : lecture, structure, table de règles et rapport de couverture (plan court de la couverture d'ITC 2019, § 4 et § 7).

Instance fictive (`itc2019_fictif`) : aucune instance publique dans le dépôt.
"""

import json

import pytest

from bench.public.itc2019 import couverture, principal, structure
from bench.public.itc2019_lecture import combinaisons, lire, triangulaire
from bench.public.telecharger import DEPOT, Arret
from bench.public.tests.itc2019_fictif import classe, ecrire, option

LUNDI, MARDI = option("1000000"), option("0100000")
DEUX = [classe(1, [LUNDI]), classe(2, [MARDI], salles=(2,))]
NON_TRIANGLE = [(1, 2, 1), (2, 3, 1), (1, 3, 5)]


def lue(tmp_path, **options):
    return lire(ecrire(tmp_path, **options))


def rapport_de(tmp_path, **options):
    return couverture(lue(tmp_path, **options))


def test_instance_simple_mesurable_avec_ses_notes(tmp_path):
    r = rapport_de(tmp_path, classes=DEUX, distributions=[("SameAttendees", True, 0, [1, 2])])
    assert r["instance"] == "itc2019-essai" and r["verdict"] == "mesurable" and r["raisons"] == []
    assert r["contraintes"] == {"SameAttendees": {"traduite": 1}}
    assert "aucun étudiant" in r["notes"]
    assert "taille : 2 créneaux, 2 leçons, 2 vœux, 0 contraintes, 3 salles ; corps de 5 Mio à mesurer en 4b (E4-12)" in r["notes"]
    assert "coût du banc différent du coût ITC : seul le validateur officiel donne ce dernier (E4-2)" in r["notes"]


@pytest.mark.parametrize("jours, raison", [("1100000", "options de temps à plusieurs jours (E4-6)"), ("0000001", "options de temps au 7e jour (E4-6)")])
def test_options_hors_contrat_rendent_non_prise_en_charge_e4_6(tmp_path, jours, raison):
    r = rapport_de(tmp_path, classes=[classe(1, [LUNDI, option(jours)]), classe(2, [option(jours)])])
    assert r["verdict"] == "non prise en charge" and r["raisons"] == [raison]
    assert r["notes"][-1] == "mesurable si l'on retirait ces options : non (classes sans option)"
    r = rapport_de(tmp_path, classes=[classe(1, [LUNDI, option(jours)])])
    assert r["notes"][-1] == "mesurable si l'on retirait ces options : oui"


def test_semaines_a_choisir_puis_calendrier_e4_5(tmp_path):
    r = rapport_de(tmp_path, classes=[classe(1, [option(semaines="1100"), option(semaines="0011")])])
    assert r["raisons"] == ["semaines à choisir : options d'une classe aux semaines différentes (E4-5)"]
    s = structure(lue(tmp_path, classes=[classe(1, [option(semaines="1100")]), classe(2, [option(semaines="0011")])]))
    assert s["calendrier"] and not s["a_choisir"]
    assert not structure(lue(tmp_path, classes=DEUX))["calendrier"]


def test_au_dela_d_une_borne_hors_des_bornes_du_service(tmp_path):
    options = [option(debut=i, longueur=1) for i in range(501)]
    r = rapport_de(tmp_path, classes=[classe(1, options)])
    assert r["verdict"] == "non prise en charge" and r["raisons"] == ["hors des bornes du service : créneaux"]


def test_voeux_du_fictif_sur_son_seul_regime_hors_options_e4_2(tmp_path):
    a = classe(1, [option(debut=0), option(debut=12)])  # régime L12 : 3 créneaux de 12, 2 options → 1 vœu
    b = classe(2, [option("0100000", 0, 12), option("0100000", 0, 24)])  # durées différentes : 4 créneaux, 2 options → 2 vœux
    s = structure(lue(tmp_path, classes=[a, b]))
    assert s["taille"]["créneaux"] == 4 and s["taille"]["vœux"] == 3


def test_blocs_d_indisponibilite_utiles_seulement_e4_4_e4_13(tmp_path):
    blocs = [(1, "1100000", 90, 12, "1111"),  # lundi et mardi : touche les options des deux jours → 2 leçons épinglées
             (1, "0010000", 96, 12, "1111"),  # mercredi : aucune option
             (1, "0000001", 96, 12, "1111"),  # 7e jour
             (2, "1000000", 96, 12, "1111"),  # salle qu'aucune classe ne prend
             (1, "1000000", 96, 12, "0000")]  # aucune semaine commune
    s = structure(lue(tmp_path, classes=[classe(1, [LUNDI, MARDI])], indisponibles=blocs))
    assert [(salle, jour) for salle, jour, _ in s["blocs"]] == [(1, 1), (1, 2)] and s["blocs_retires"] == 4
    assert s["taille"]["leçons"] == 3 and s["taille"]["créneaux"] == 4  # deux créneaux des options, deux des blocs
    r = couverture(lue(tmp_path, classes=[classe(1, [LUNDI, MARDI])], indisponibles=blocs))
    assert "2 leçons fictives épinglées pour les salles indisponibles (E4-4)" in r["notes"]


def test_combinaisons_par_cours_liens_parent_enfant(tmp_path):
    classes = [classe(1, [LUNDI], sous_partie=1), classe(2, [LUNDI], sous_partie=1),
               classe(3, [MARDI], sous_partie=2, parent=1), classe(4, [MARDI], sous_partie=2, parent=2),
               classe(5, [LUNDI], config=2), classe(6, [LUNDI], cours=2), classe(7, [MARDI], cours=2, sous_partie=2)]
    l = lue(tmp_path, classes=classes)
    assert combinaisons(l, 1) == 3 and combinaisons(l, 2) == 1  # (1, 3), (2, 4), puis la configuration 2 ; cours 2 : (6, 7)


def test_etudiants_plusieurs_combinaisons_ou_une_seule_e4_7(tmp_path):
    deux = [classe(1, [LUNDI]), classe(2, [MARDI])]  # même sous-partie : deux combinaisons
    r = rapport_de(tmp_path, classes=deux, etudiants=[[1]])
    assert r["raisons"] == ["répartition des étudiants : cours demandé à plusieurs combinaisons de classes (E4-7)"]
    r = rapport_de(tmp_path, classes=deux + [classe(3, [LUNDI], cours=2)], etudiants=[[2]])
    assert r["verdict"] == "mesurable" and any(n.startswith("combinaison unique") for n in r["notes"])


def test_triangulaire():
    from bench.public.itc2019_lecture import Lue
    l = Lue(trajets={(1, 2): 1, (2, 3): 1, (1, 3): 5})
    assert not triangulaire(l, [1, 2, 3]) and triangulaire(l, [1, 3]) and triangulaire(Lue(trajets={(1, 3): 2, (1, 2): 1, (2, 3): 1}), [1, 2, 3])


def test_same_attendees_selon_les_trajets_e4_8(tmp_path):
    trois = DEUX + [classe(3, [LUNDI], salles=(3,))]
    sa = [("SameAttendees", True, 0, [1, 2, 3])]
    r = rapport_de(tmp_path, classes=trois, distributions=sa, trajets=[(1, 2, 1), (2, 3, 1), (1, 3, 2)])
    assert r["verdict"] == "mesurable" and r["contraintes"] == {"SameAttendees": {"traduite": 1}}
    r = rapport_de(tmp_path, classes=trois, distributions=sa, trajets=NON_TRIANGLE)
    assert r["raisons"] == ["SameAttendees obligatoire ignorée : trajets non triangulaires (E4-8)"]
    r = rapport_de(tmp_path, classes=trois, distributions=[("SameAttendees", False, 2, [1, 2, 3])], trajets=NON_TRIANGLE)
    assert r["verdict"] == "mesurable" and r["poids_souple_ignore_pct"] == 100.0


def test_not_overlap_plus_stricte_avec_trajet_e4_8(tmp_path):
    no = [("NotOverlap", True, 0, [1, 2])]
    assert rapport_de(tmp_path, classes=DEUX, distributions=no)["obligatoires_approchees"] == []
    r = rapport_de(tmp_path, classes=DEUX, distributions=no, trajets=[(1, 2, 3)])
    assert r["verdict"] == "mesurable" and r["obligatoires_approchees"] == ["NotOverlap"]
    meme = [classe(1, [LUNDI], salles=(1, 2)), classe(2, [MARDI], salles=(1,))]  # trajet 2-3 hors de portée des deux classes
    assert rapport_de(tmp_path, classes=meme, distributions=no, trajets=[(2, 3, 3)])["obligatoires_approchees"] == []


def test_declarees_sans_calendrier_et_refusees_avec(tmp_path):
    k = [("SameStart", True, 0, [1, 2]), ("DifferentDays", True, 0, [1, 2]), ("SameTime", False, 4, [1, 2])]
    r = rapport_de(tmp_path, classes=DEUX, distributions=k)
    assert r["verdict"] == "mesurable" and r["obligatoires_approchees"] == ["SameStart"]
    assert r["contraintes"]["DifferentDays"] == {"traduite": 1} and r["poids_souple_approche_pct"] == 100.0
    assert any(n.startswith("taille : 2 créneaux, 2 leçons, 2 vœux, 3 contraintes") for n in r["notes"])
    datees = [classe(1, [option(semaines="1100")]), classe(2, [option("0100000", semaines="0011")], salles=(2,))]
    r = rapport_de(tmp_path, classes=datees, distributions=k[1:2])
    assert r["raisons"] == ["DifferentDays obligatoire ignorée : contraintes déclarées refusées avec calendrier (contrat v1.3, § 3.7)"]


def test_type_sans_equivalent_obligatoire_bloque_souple_compte_e4_9_e4_11(tmp_path):
    k = [("Precedence", True, 0, [1, 2])]
    assert rapport_de(tmp_path, classes=DEUX, distributions=k)["raisons"] == ["Precedence obligatoire ignorée : aucun équivalent"]
    k = [("MaxDays", False, 3, [1, 2]), ("SameStart", False, 1, [1, 2])]  # poids : 3 × 10 ignoré, 1 × 10 approché
    r = rapport_de(tmp_path, classes=DEUX, distributions=k)
    assert r["verdict"] == "mesurable" and r["poids_souple_ignore_pct"] == 75.0 and r["poids_souple_approche_pct"] == 25.0


def test_classe_sans_salle_en_distanciel(tmp_path):
    r = rapport_de(tmp_path, classes=[classe(1, [LUNDI], sans_salle=True)])
    assert "1 classes sans salle : distanciel (E4-3)" in r["notes"]


def test_ligne_de_commande_rapport_hors_du_depot(tmp_path):
    instances = tmp_path / "itc2019"
    instances.mkdir()
    ecrire(instances, classes=DEUX, nom="a")
    ecrire(instances, classes=[classe(1, [option("1100000")])], nom="b")
    sortie = tmp_path / "rapport.json"
    assert principal([str(instances), "--json", str(sortie)]) == 0
    donnees = json.loads(sortie.read_text(encoding="utf-8"))
    assert donnees["synthese"]["verdicts"] == {"mesurable": 1, "non prise en charge": 1}
    assert [r["instance"] for r in donnees["instances"]] == ["itc2019-a", "itc2019-b"]
    with pytest.raises(Arret, match="hors du dépôt"):
        principal([str(instances), "--json", str(DEPOT / "rapport.json")])
