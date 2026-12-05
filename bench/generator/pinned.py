"""Greffe des occupations épinglées et compte leurs fautes par construction."""

from random import Random

from .specs import GenerationError
from .variants_hard import _ajouter_ressources, _creneaux_de_trajet, _jour_surcharge


def epingler_temoins(probleme, affectations, part, graine):
    """Fige une part des séances plantées en conservant leurs créneaux et salles."""
    nombre = max(1, len(affectations) * part // 100)
    choix = {a["lesson_id"]: a for a in Random(graine).sample(affectations, nombre)}
    for lecon in probleme["lecons"]:
        if lecon["id"] in choix:
            affectation = choix[lecon["id"]]
            lecon.update(epinglee=True, creneau={"id": affectation["slot_id"]},
                         salle={"id": affectation["room_id"]} if affectation["room_id"] is not None else None)


def greffer_epinglees(probleme, affectations, variante):
    """Ajoute des leçons et des ressources isolées au témoin hebdomadaire."""
    creneaux = probleme["creneaux"][:1]
    fautes = {}
    meme_enseignant = variante in ("pinned_alternating", "pinned_daily", "pinned_travel")
    meme_salle = variante != "pinned_alternating" and variante != "pinned_travel"
    if variante == "pinned_room_clash":
        creneaux *= 2
        fautes["h01_room_clash"] = 1
    elif variante == "pinned_alternating":
        # Deux motifs d'un même enseignant, sans masques, comme dans la requête produit.
        creneaux *= 2
        fautes["h02_teacher_clash"] = 1
    elif variante == "pinned_daily":
        creneaux = _jour_surcharge(probleme)
        limite = probleme["parametres"]["maxMinutesJourEnseignant"]
        exces = sum(c["fin"] - c["debut"] for c in creneaux) - limite
        if exces <= 0:
            raise GenerationError("pinned_daily nécessite une grille couvrant presque tout le plafond journalier.")
        fautes["h11_daily_minutes"] = 1 + exces // 60
    elif variante == "pinned_travel":
        creneaux = _creneaux_de_trajet(probleme)
        fautes["h12_travel"] = 1

    salles = probleme["salles"]
    premier_campus = 1 + max(s["campusId"] for s in salles)
    premiere_salle = 1 + max(s["id"] for s in salles)
    nombre_salles = 1 if meme_salle else 2
    salles.extend(dict(id=premiere_salle + i, nom=f"Salle épinglée {i + 1}", type="salle",
                       capacite=25, equipements=[], campusId=premier_campus + i)
                  for i in range(nombre_salles))
    enseignants = _ajouter_ressources(probleme, "ENSEIGNANT", 1 if meme_enseignant else len(creneaux))
    groupes = _ajouter_ressources(probleme, "GROUPE", len(creneaux))
    lecons = probleme["lecons"]
    premier_cours = 1 + max(l["coursId"] for l in lecons)
    premier_enseignement = 1 + max(l["enseignementId"] for l in lecons)
    for i, (creneau, groupe) in enumerate(zip(creneaux, groupes)):
        identifiant = f"cx21-{variante}-{i + 1}"
        salle = premiere_salle if meme_salle else premiere_salle + i
        salle_epinglee = salle if variante != "pinned_missing_room" else premiere_salle + nombre_salles
        lecons.append(dict(
            id=identifiant, enseignementId=premier_enseignement + i, coursId=premier_cours + i,
            type="occupation", regime=creneau["regime"], longueur=1, effectif=25, distanciel=False,
            enseignants=[enseignants[0 if meme_enseignant else i]], groupes=[groupe],
            groupesDirects=[groupe], feuilles=[groupe], epinglee=True,
            creneau={"id": creneau["id"]}, salle={"id": salle_epinglee},
        ))
        affectations.append(dict(lesson_id=identifiant, slot_id=creneau["id"],
                                 room_id=salle if salle == salle_epinglee else None))

    if variante == "pinned_unavailable":
        probleme["voeux"].append(dict(type="INDISPONIBLE", enseignantId=enseignants[0], creneauId=creneaux[0]["id"]))
        fautes["h10_unavailable"] = 1
    elif variante == "pinned_missing_room":
        fautes["h07_room_required"] = 1
    elif variante == "pinned_travel":
        probleme["parametres"]["trajets"][f"{premier_campus}-{premier_campus + 1}"] = 30
    return fautes
