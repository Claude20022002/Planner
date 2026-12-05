"""Retour d'une solution du banc au format XHSTT (MOT-16a, plan court, étape 3c), pour le validateur officiel (HSEval de KHE).

Une leçon devient un sous-événement (`<Event Reference>` avec `Duration` et `Time`) ; la salle de la leçon principale, puis
celle de chaque leçon d'ombre (E3-11), va aux rôles de salle à choisir de l'événement, dans l'ordre de l'instance. Une leçon
non placée garde son sous-événement sans `Time` : le validateur compte alors `AssignTime`. Les correspondances
(créneau → `Time`, salle → `Resource`, leçon → morceau) se recalculent comme dans la conversion : rien n'est stocké.
    python -m bench.public.xhstt_retour <archive> <instance> <solution.json> <sortie.xml>   (sortie hors du dépôt)
"""
from __future__ import annotations

import json
import pathlib
import sys
import xml.etree.ElementTree as ET
from xml.sax.saxutils import quoteattr

from bench.public.xhstt_conversion import grille_creneaux
from bench.public.xhstt_lecture import Lue, decoupe, lire_archive


def correspondances(lue: Lue) -> tuple[dict, dict, dict]:
    """(créneau → Time, salle → Resource, leçon → (événement, morceau, rang de salle)), comme `convertir`."""
    _, numero = grille_creneaux(lue, set())
    salles = [r for r, t in lue.type_de.items() if t == "Room"]
    morceaux, _ = decoupe(lue)
    lecons = {}
    for e, m in morceaux.items():
        n_salles = sum(t == "Room" for _, _, t in lue.evenements[e]["ressources"])
        for i in range(len(m)):
            lecons[f"{e}-{i + 1}"] = (e, i, 0)
            lecons.update({f"{e}-{i + 1}-salle{rang + 1}": (e, i, rang) for rang in range(1, n_salles)})
    return {n: t for t, n in numero.items()}, {i + 1: r for i, r in enumerate(salles)}, lecons


def _roles(lue: Lue, e: str) -> list[tuple[int, str]]:
    """(rang de salle, rôle) des salles à choisir de l'événement."""
    salles = [(r, role) for r, role, t in lue.evenements[e]["ressources"] if t == "Room"]
    return [(rang, role) for rang, (r, role) in enumerate(salles) if r is None]


def ecrire_solution(xml, solution: dict, groupe: str = "Planner-MOT-16a", description: str = "") -> str:
    """`<SolutionGroup>` d'une solution : un sous-événement par leçon principale, dans l'ordre de l'instance."""
    lue = Lue(xml)
    temps, salles, lecons = correspondances(lue)
    morceaux, _ = decoupe(lue)
    affectation = {a["lesson_id"]: a for a in solution["assignments"]}
    parties = []
    for ident, (e, i, rang) in lecons.items():
        if rang:
            continue
        a = affectation.get(ident, {})
        corps = f"<Duration>{morceaux[e][i]}</Duration>"
        if a.get("slot_id") is not None:
            corps += f"<Time Reference={quoteattr(temps[a['slot_id']])}/>"
        ressources = ""
        for rang_salle, role in _roles(lue, e):
            porteur = affectation.get(ident if rang_salle == 0 else f"{ident}-salle{rang_salle + 1}", {})
            if porteur.get("room_id") is not None:
                ressources += f"<Resource Reference={quoteattr(salles[porteur['room_id']])}><Role>{role}</Role></Resource>"
        if ressources:
            corps += f"<Resources>{ressources}</Resources>"
        parties.append(f"<Event Reference={quoteattr(e)}>{corps}</Event>")
    meta = f"<MetaData><Contributor>Planner</Contributor><Date>{solution.get('date', '')}</Date><Description>{description or 'banc MOT-16a'}</Description></MetaData>"
    return (f"<SolutionGroup Id={quoteattr(groupe)}>{meta}<Solution Reference={quoteattr(lue.id)}><Events>{''.join(parties)}</Events>"
            f"</Solution></SolutionGroup>")


def archive(xml, solution: dict) -> str:
    """Archive XHSTT complète (l'instance et sa solution), à donner à `hseval -tlc`."""
    instance = ET.tostring(xml, encoding="unicode")
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<HighSchoolTimetableArchive Id="MOT-16a"><Instances>{instance}</Instances>'
            f"<SolutionGroups>{ecrire_solution(xml, solution)}</SolutionGroups></HighSchoolTimetableArchive>\n")


def lire_solution(xml, groupe: ET.Element) -> dict:
    """`<SolutionGroup>` relu en affectations du banc : les sous-événements d'un événement sont ses morceaux, dans l'ordre."""
    lue = Lue(xml)
    temps, salles, _ = correspondances(lue)
    creneau, salle = {t: n for n, t in temps.items()}, {r: n for n, r in salles.items()}
    vus, affectations = {}, []
    for ev in groupe.find("Solution").find("Events"):
        e = ev.get("Reference")
        vus[e] = vus.get(e, 0) + 1
        ident = f"{e}-{vus[e]}"
        t = ev.find("Time")
        par_role = {r.findtext("Role"): r.get("Reference") for r in ev.findall("./Resources/Resource")}
        places = [(r, role) for r, role, ty in lue.evenements[e]["ressources"] if ty == "Room"] or [(None, None)]
        for rang, (r, role) in enumerate(places):  # salle fixée : celle de l'instance ; à choisir : celle du rôle
            cle = ident if rang == 0 else f"{ident}-salle{rang + 1}"
            affectations.append({"lesson_id": cle, "slot_id": creneau[t.get("Reference")] if t is not None else None,
                                 "room_id": salle[r] if r else salle.get(par_role.get(role))})
    return {"assignments": affectations}


def principal(arguments=None) -> int:
    archive_xhstt, ident, chemin_solution, sortie = (arguments or sys.argv[1:])[:4]
    from bench.public.telecharger import verifier_dossier  # la sortie reste hors du dépôt
    verifier_dossier(pathlib.Path(sortie).parent)
    (xml,) = [i for i in lire_archive(archive_xhstt).find("Instances") if i.get("Id") == ident]
    solution = json.loads(pathlib.Path(chemin_solution).read_text(encoding="utf-8"))
    pathlib.Path(sortie).write_text(archive(xml, solution), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(principal())
