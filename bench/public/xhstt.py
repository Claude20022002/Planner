"""XHSTT (format de l'ITC 2011, archive XHSTT-2014) : lecture et rapport de couverture par instance (MOT-16, plan § 4.2.2).

Chaque contrainte reçoit son statut d'après le tableau du plan ; les types de ressources visés se lisent dans l'instance
(rôle des ressources d'événement, ou groupes et ressources de `AppliesTo`). L'archive reste hors du dépôt.
    python -m bench.public.xhstt ..\\instances-publiques\\xhstt\\XHSTT-2014.zip [--json couverture.json]
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys
import xml.etree.ElementTree as ET
import zipfile

from bench.public.couverture import contrainte, rapport, synthese

TRADUITES = {"AssignTime": "c01", "AvoidClashes": "h01 à h03", "AvoidUnavailableTimes": "h10, d_plage", "LinkEvents": "d_ensemble EN_MEME_TEMPS"}
APPROCHEES = {"SpreadEvents": "d_repartition ou s02", "LimitBusyTimes": "h11, d_plafond", "LimitWorkload": "h11, d_plafond",
              "SplitEvents": "découpe fixée par le convertisseur", "DistributeSplitEvents": "découpe fixée par le convertisseur"}
IGNOREES = {"ClusterBusyTimes": "aucun équivalent", "OrderEvents": "aucun équivalent", "AvoidSplitAssignments": "aucun équivalent"}


def lire_archive(chemin) -> ET.Element:
    chemin = pathlib.Path(chemin)
    if chemin.suffix == ".zip":
        with zipfile.ZipFile(chemin) as archive:
            (nom,) = [n for n in archive.namelist() if n.endswith(".xml")]
            return ET.fromstring(archive.read(nom))
    return ET.parse(chemin).getroot()


def _types(instance: ET.Element) -> tuple[dict, dict, dict]:
    """Type de chaque ressource, de chaque groupe de ressources, et types visés par chaque rôle des événements."""
    ressources = {r.get("Id"): r.find("ResourceType").get("Reference") for r in instance.iter("Resource") if r.get("Id") and r.find("ResourceType") is not None}
    groupes = {g.get("Id"): g.find("ResourceType").get("Reference") for g in instance.iter("ResourceGroup") if g.get("Id") and g.find("ResourceType") is not None}
    roles: dict[str, set] = {}
    for evenement in instance.find("Events").iter("Event"):
        for r in evenement.findall("./Resources/Resource"):
            if r.findtext("Role"):
                type_ = ressources.get(r.get("Reference")) if r.get("Reference") else (r.find("ResourceType").get("Reference") if r.find("ResourceType") is not None else None)
                roles.setdefault(r.findtext("Role"), set()).add(type_)
    return ressources, groupes, roles


def _vises(c: ET.Element, ressources: dict, groupes: dict, roles: dict) -> set:
    if c.findtext("Role"):
        return roles.get(c.findtext("Role"), {None})
    cible = c.find("AppliesTo")
    if cible is None:
        return set()
    return {ressources.get(r.get("Reference")) for r in cible.findall("./Resources/Resource")} | \
           {groupes.get(g.get("Reference")) for g in cible.findall("./ResourceGroups/ResourceGroup")}


def statut(type_: str, vises: set, lineaire: bool) -> tuple[str, str]:
    if type_ in ("AssignResource", "PreferResources"):
        if vises <= {"Room"}:
            return "traduite", "salle par jeton d'équipement"
        return "ignoree", "Planner ne choisit ni l'enseignant ni le groupe d'un cours"
    if type_ == "LimitIdleTimes":
        if vises & {"Teacher", "Room", None}:
            return "ignoree", "trous des enseignants : aucun équivalent"
        return "approchee", "s04 (trous des groupes)"
    if type_ == "PreferTimes":
        return ("traduite", "d_plage") if lineaire else ("approchee", "d_plage, coût linéaire seulement")
    for table, nom in ((TRADUITES, "traduite"), (APPROCHEES, "approchee"), (IGNOREES, "ignoree")):
        if type_ in table:
            return nom, table[type_]
    return "ignoree", "type inconnu du convertisseur"


def couverture(instance: ET.Element) -> dict:
    ressources, groupes, roles = _types(instance)
    lignes = []
    for c in instance.find("Constraints"):
        type_ = c.tag.removesuffix("Constraint")
        obligatoire, lineaire = c.findtext("Required") == "true", (c.findtext("CostFunction") or "Linear") == "Linear"
        etat, raison = statut(type_, _vises(c, ressources, groupes, roles), lineaire)
        if etat == "traduite" and not obligatoire and not lineaire:
            etat, raison = "approchee", f"{raison}, coût non linéaire"
        lignes.append(contrainte(type_, obligatoire, etat, int(c.findtext("Weight") or 0), raison))
    longues = sum(1 for e in instance.find("Events").iter("Event") if int(e.findtext("Duration") or 1) > 2)
    if longues:
        lignes.append(contrainte("Durée d'événement > 2", True, "approchee", 0, f"{longues} événements découpés en leçons de 1 ou 2"))
    jours = sum(1 for g in instance.find("Times").find("TimeGroups") if g.tag == "Day")
    structure = [f"{jours} jours (le contrat en dit 6 au plus)"] if jours > 6 else []
    return rapport(f"xhstt-{instance.get('Id')}", "xhstt", lignes, structure)


def principal(arguments=None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    analyseur.add_argument("archive", type=pathlib.Path)
    analyseur.add_argument("--json", type=pathlib.Path)
    options = analyseur.parse_args(arguments)
    rapports = [couverture(i) for i in lire_archive(options.archive).find("Instances")]
    for r in rapports:
        print(f"{r['instance']:<16} {r['verdict']:<20} souple ignoré {r['poids_souple_ignore_pct']:>5} % · approché {r['poids_souple_approche_pct']:>5} %  {' ; '.join(r['raisons'])}")
    resume = synthese(rapports)
    print(json.dumps(resume, ensure_ascii=False, indent=1))
    if options.json:
        options.json.write_text(json.dumps({"synthese": resume, "instances": rapports}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(principal())
