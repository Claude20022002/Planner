"""XHSTT : statut de chaque contrainte, verdict de l'instance et parts du poids souple (plan MOT-16, § 4.2 et § 8).

Instance fictive écrite ici : aucune instance publique dans le dépôt.
"""

import xml.etree.ElementTree as ET
import zipfile

import pytest

from bench.public.couverture import contrainte, rapport, synthese
from bench.public.xhstt import couverture, lire_archive, principal

GABARIT = """<HighSchoolTimetableArchive Id="Essai"><Instances><Instance Id="XX-ESSAI">
<Times><TimeGroups>{jours}</TimeGroups><Time Id="T1"><Name>T1</Name></Time></Times>
<Resources>
 <ResourceTypes><ResourceType Id="Teacher"><Name>Teacher</Name></ResourceType><ResourceType Id="Class"><Name>Class</Name></ResourceType>
  <ResourceType Id="Room"><Name>Room</Name></ResourceType></ResourceTypes>
 <ResourceGroups><ResourceGroup Id="gT"><Name>Enseignants</Name><ResourceType Reference="Teacher"/></ResourceGroup>
  <ResourceGroup Id="gC"><Name>Classes</Name><ResourceType Reference="Class"/></ResourceGroup></ResourceGroups>
 <Resource Id="P1"><Name>P1</Name><ResourceType Reference="Teacher"/></Resource>
 <Resource Id="C1"><Name>C1</Name><ResourceType Reference="Class"/></Resource>
</Resources>
<Events>
 <Event Id="E1"><Name>E1</Name><Duration>1</Duration><Resources><Resource Reference="C1"/><Resource><Role>Salle</Role><ResourceType Reference="Room"/></Resource>
  <Resource><Role>Prof</Role><ResourceType Reference="Teacher"/></Resource></Resources></Event>
 <Event Id="E2"><Name>E2</Name><Duration>3</Duration><Resources><Resource Reference="C1"/></Resources></Event>
</Events>
<Constraints>
 <AssignTimeConstraint Id="k1"><Name>k1</Name><Required>true</Required><Weight>1</Weight><CostFunction>Linear</CostFunction></AssignTimeConstraint>
 <AssignResourceConstraint Id="k2"><Name>k2</Name><Required>true</Required><Weight>1</Weight><CostFunction>Linear</CostFunction><Role>Salle</Role></AssignResourceConstraint>
 {prof}
 <LimitIdleTimesConstraint Id="k4"><Name>k4</Name><Required>false</Required><Weight>3</Weight><CostFunction>Linear</CostFunction>
  <AppliesTo><ResourceGroups><ResourceGroup Reference="gC"/></ResourceGroups></AppliesTo></LimitIdleTimesConstraint>
 <LimitIdleTimesConstraint Id="k5"><Name>k5</Name><Required>false</Required><Weight>1</Weight><CostFunction>Linear</CostFunction>
  <AppliesTo><ResourceGroups><ResourceGroup Reference="gT"/></ResourceGroups></AppliesTo></LimitIdleTimesConstraint>
 <PreferTimesConstraint Id="k6"><Name>k6</Name><Required>false</Required><Weight>6</Weight><CostFunction>Quadratic</CostFunction></PreferTimesConstraint>
</Constraints></Instance></Instances></HighSchoolTimetableArchive>"""
PROF = ('<AssignResourceConstraint Id="k3"><Name>k3</Name><Required>true</Required><Weight>1</Weight>'
        '<CostFunction>Linear</CostFunction><Role>Prof</Role></AssignResourceConstraint>')


def instance(jours=5, prof=False):
    texte = GABARIT.format(jours="".join(f'<Day Id="J{i}"><Name>J{i}</Name></Day>' for i in range(jours)), prof=PROF if prof else "")
    return ET.fromstring(texte).find("Instances")[0]


def test_statuts_et_parts_du_poids_souple():
    r = couverture(instance())
    assert r["instance"] == "xhstt-XX-ESSAI" and r["verdict"] == "mesurable" and r["raisons"] == []
    assert r["contraintes"]["AssignTime"] == {"traduite": 1}
    assert r["contraintes"]["AssignResource"] == {"traduite": 1}  # salle : jeton d'équipement
    assert r["contraintes"]["LimitIdleTimes"] == {"approchee": 1, "ignoree": 1}  # classes : s04 ; enseignants : rien
    assert r["contraintes"]["PreferTimes"] == {"approchee": 1}  # coût quadratique
    assert r["contraintes"]["Durée d'événement > 2"] == {"approchee": 1}
    # souples : 3 (approchée) + 1 (ignorée) + 6 (approchée) = 10
    assert r["poids_souple_ignore_pct"] == 10.0 and r["poids_souple_approche_pct"] == 90.0


def test_enseignant_a_choisir_obligatoire_rend_non_prise_en_charge():
    r = couverture(instance(prof=True))
    assert r["verdict"] == "non prise en charge"
    assert r["raisons"] == ["AssignResource obligatoire ignorée : Planner ne choisit ni l'enseignant ni le groupe d'un cours"]


def test_plus_de_six_jours_rend_non_prise_en_charge():
    r = couverture(instance(jours=10))
    assert r["verdict"] == "non prise en charge" and r["raisons"] == ["10 jours (le contrat en dit 6 au plus)"]


def test_rapport_commun_refuse_un_statut_inconnu_et_resume():
    with pytest.raises(ValueError):
        contrainte("X", True, "presque")
    a = rapport("a", "jeu", [contrainte("X", True, "ignoree", raison="r")])
    b = rapport("b", "jeu", [contrainte("X", False, "traduite", 4)])
    assert synthese([a, b]) == {"instances": 2, "verdicts": {"non prise en charge": 1, "mesurable": 1}, "raisons": {"X obligatoire ignorée : r": 1}}


def test_archive_zip_et_ligne_de_commande(tmp_path, capsys):
    chemin = tmp_path / "essai.zip"
    with zipfile.ZipFile(chemin, "w") as archive:
        archive.writestr("essai.xml", GABARIT.format(jours='<Day Id="J0"><Name>J0</Name></Day>', prof=""))
    assert lire_archive(chemin).find("Instances")[0].get("Id") == "XX-ESSAI"
    assert principal([str(chemin), "--json", str(tmp_path / "couverture.json")]) == 0
    assert "xhstt-XX-ESSAI" in capsys.readouterr().out and (tmp_path / "couverture.json").exists()
