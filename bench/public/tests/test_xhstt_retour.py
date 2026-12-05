"""Retour au format XHSTT : aller-retour d'une solution, salles fixées et à choisir, leçons d'ombre, leçon non placée (plan court, § 7).

Instance fictive (`xhstt_fictif`) : aucune donnée publique.
"""

import xml.etree.ElementTree as ET

import pytest

from bench.public.telecharger import Arret
from bench.public.tests.test_xhstt_conversion import CONTRAINTES, EVTS, LIENS, solution
from bench.public.tests.xhstt_fictif import TOUT_PLACER, contrainte, groupes, instance
from bench.public.xhstt_conversion import convertir
from bench.public.xhstt_retour import archive, ecrire_solution, lire_solution, principal

DEUX_SALLES = [("E", 2, ["C1", "P1", "S3"], [("Salle", "Room")])]
DOMAINE = [TOUT_PLACER, contrainte("PreferResources", "domaine", interieur=groupes("EventGroup", "gE") + "<Role>Salle</Role>"
                                   '<ResourceGroups><ResourceGroup Reference="gS"/></ResourceGroups>')]


def aller_retour(xml, places):
    inst = convertir(xml)
    sol = solution(inst, places)
    groupe = ET.fromstring(ecrire_solution(xml, sol))
    trie = lambda s: sorted(s["assignments"], key=lambda a: a["lesson_id"])  # noqa: E731
    return trie(sol), trie(lire_solution(xml, groupe)), groupe


def test_aller_retour_salle_fixee_salle_a_choisir_et_distanciel():
    xml = instance(EVTS, CONTRAINTES, liens=LIENS)
    places = {"M1-1": (1, 1), "M2-1": (3, 3), "M3-1": (5, None), "M3-2": (9, None), "M4-1": (3, None)}
    avant, apres, groupe = aller_retour(xml, places)
    assert avant == apres
    evenements = groupe.find("Solution").find("Events")
    assert [(e.get("Reference"), e.findtext("Duration"), e.find("Time").get("Reference")) for e in evenements] == [
        ("M1", "2", "J0P0"), ("M2", "1", "J0P2"), ("M3", "2", "J1P0"), ("M3", "1", "J2P0"), ("M4", "1", "J0P2")]
    # seul le rôle à choisir reçoit une ressource ; la salle fixée de M2 est déjà dans l'instance
    assert [(r.get("Reference"), r.findtext("Role")) for r in evenements[0].findall("./Resources/Resource")] == [("S1", "Salle")]
    assert evenements[1].find("Resources") is None


def test_aller_retour_evenement_a_deux_salles_e3_11():
    avant, apres, groupe = aller_retour(instance(DEUX_SALLES, DOMAINE), {"E-1": (1, 3), "E-1-salle2": (1, 2)})
    assert avant == apres
    (ev,) = groupe.find("Solution").find("Events")
    assert [(r.get("Reference"), r.findtext("Role")) for r in ev.findall("./Resources/Resource")] == [("S2", "Salle")]  # salle de l'ombre


def test_lecon_non_placee_garde_son_sous_evenement_sans_heure():
    xml = instance(EVTS, CONTRAINTES, liens=LIENS)
    places = {"M1-1": (1, 1), "M2-1": (3, 3), "M3-1": (5, None), "M3-2": (None, None), "M4-1": (3, None)}
    avant, apres, groupe = aller_retour(xml, places)
    assert avant == apres
    assert groupe.find("Solution").find("Events")[3].find("Time") is None


def test_archive_complete_pour_hseval(tmp_path):
    xml = instance(DEUX_SALLES, DOMAINE)
    inst = convertir(xml)
    racine = ET.fromstring(archive(xml, solution(inst, {"E-1": (1, 3), "E-1-salle2": (1, 1)})))
    assert [e.tag for e in racine] == ["Instances", "SolutionGroups"] and racine.find("Instances")[0].get("Id") == "XX-ESSAI"
    meta = racine.find("SolutionGroups")[0].find("MetaData")
    assert [e.tag for e in meta] == ["Contributor", "Date", "Description"]  # ordre exigé par KHE
    with pytest.raises(Arret):
        principal(["inutile.zip", "XX-ESSAI", "inutile.json", "bench/public/sortie-interdite.xml"])
