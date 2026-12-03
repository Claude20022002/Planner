"""Greffe cinq contradictions locales qui échappent aux comptages hebdomadaires."""

import json

from .specs import GenerationError


def _triples(creneaux):
    index = {c["id"]: c for c in creneaux}
    successeurs = {c["suivantId"] for c in creneaux}
    for debut in creneaux:
        if debut["id"] in successeurs:
            continue
        milieu = index.get(debut["suivantId"])
        fin = index.get(milieu["suivantId"]) if milieu else None
        if fin:
            yield debut, milieu, fin


def _demi_journees(probleme):
    triples = list(_triples(probleme["creneaux"]))
    if len(triples) < 2:
        raise GenerationError("half_day nécessite deux demi-journées de trois créneaux ou plus.")
    return [c for demi_journee in triples[:2] for c in demi_journee]


def _creneaux_de_trajet(probleme):
    creneaux = probleme["creneaux"]
    index = {c["id"]: c for c in creneaux}
    for premier in creneaux:
        suivant = index.get(premier["suivantId"])
        if suivant and premier["fin"] == suivant["debut"]:
            return [premier, suivant]
    raise GenerationError("travel nécessite deux créneaux consécutifs sans pause.")


def _jour_surcharge(probleme):
    creneaux = probleme["creneaux"]
    premier_jour = creneaux[0]["jour"]
    journee = [c for c in creneaux if c["jour"] == premier_jour]
    dernier = journee[-1]
    # La grille de base fournit exactement le plafond d'un jour. Un créneau
    # supplémentaire permet de dépasser ce plafond sans aucun chevauchement.
    ajout = dict(id=max(c["id"] for c in creneaux) + 1, jour=premier_jour,
                 debut=dernier["fin"], fin=dernier["fin"] + 60, rang=dernier["rang"] + 1,
                 regime=dernier["regime"], suivantId=None, finAvecSuivant=None)
    creneaux.append(ajout)
    return [*journee, ajout]


def _ajouter_ressources(probleme, nature, nombre):
    ressources = probleme["ressources"]
    ids = [r["id"] for r in ressources if r["nature"] == nature]
    if nature == "GROUPE":
        ids.extend(g for lecon in probleme["lecons"] for g in lecon["groupes"])
    premier = max(ids, default=0) + 1
    nouveaux = range(premier, premier + nombre)
    ressources.extend(dict(nature=nature, id=i) for i in nouveaux)
    return nouveaux


def _ajouter_salles(probleme, variante, nombre):
    salles = probleme["salles"]
    premier_id = max(s["id"] for s in salles) + 1
    campus = salles[0]["campusId"]
    types = []
    for i in range(nombre):
        type_salle = f"cx11-{variante}"
        if variante == "travel":
            type_salle += f"-{i + 1}"
        types.append(type_salle)
        salles.append(dict(id=premier_id + i, nom=f"Salle de preuve {i + 1}", type=type_salle,
                           capacite=25, equipements=[], campusId=campus + i if variante == "travel" else campus))
    return types


def _ajouter_lecons(probleme, variante, types, blocs, creneaux, longueur=1):
    enseignants = _ajouter_ressources(probleme, "ENSEIGNANT", 1 + max(t for _, ts in blocs for t in ts))
    groupes = _ajouter_ressources(probleme, "GROUPE", 1 + max(g for g, _ in blocs))
    permis = {c["id"] for c in creneaux}
    probleme["voeux"].extend(
        dict(enseignantId=t, creneauId=c["id"], type="INDISPONIBLE")
        for t in enseignants for c in probleme["creneaux"] if c["id"] not in permis
    )
    prochain_cours = 1 + max((l["coursId"] for l in probleme["lecons"]), default=0)
    prochain_enseignement = 1 + max((l["enseignementId"] for l in probleme["lecons"]), default=0)
    for i, (g, ts) in enumerate(blocs):
        type_salle = types[i] if variante == "travel" else types[0]
        probleme["lecons"].append(dict(
            id=f"cx11-{variante}-{i + 1}", enseignementId=prochain_enseignement + i,
            coursId=prochain_cours + i, type="TD", regime=creneaux[0]["regime"], longueur=longueur,
            enseignants=[enseignants[t] for t in ts], groupesDirects=[groupes[g]],
            groupes=[groupes[g]], feuilles=[groupes[g]], effectif=25, typeSalleRequis=type_salle,
            equipementsRequis=[], distanciel=False, epinglee=False,
        ))


def _certificat(variante, raison, types, blocs, creneaux):
    # Le contrat v1.1 attend une chaîne. Le sélecteur par type de salle et
    # les coordonnées (jour, rang) restent lisibles après un renommage des IDs.
    return json.dumps(dict(
        variante=variante, raison=raison,
        lecons=dict(types_salle_requis=sorted(set(types)), nombre=len(blocs)),
        ressources=dict(salles=len(types), groupes=len({g for g, _ in blocs}),
                        enseignants=len({t for _, ts in blocs for t in ts})),
        creneaux=[[c["jour"], c["rang"]] for c in creneaux],
    ), ensure_ascii=False)


def greffer(probleme, variante):
    """Ajoute les leçons, leurs ressources isolées et le certificat v1.1."""
    if probleme.get("contraintesDeclarees"):
        raise GenerationError("Les variantes CX-11 nécessitent une base sans contraintes déclarées pour CP-SAT.")
    creneaux = probleme["creneaux"][:2]
    longueur = 1
    if variante == "clique":
        blocs = [(0, (0, 1)), (1, (0, 2)), (2, (1, 2))]
        salles = 2
        raison = "Trois leçons pour deux créneaux. Chacune des trois paires partage un enseignant différent."
    elif variante == "half_day":
        creneaux = _demi_journees(probleme)
        blocs = [(0, (i,)) for i in range(3)]
        longueur, salles = 2, 2
        raison = "Un groupe a trois séances doubles. Chacune des deux demi-journées de trois créneaux ne peut en loger qu’une."
    elif variante == "travel":
        creneaux = _creneaux_de_trajet(probleme)
        blocs = [(0, (0,)), (0, (1,))]
        salles = 2
        raison = "Le même groupe doit changer de campus entre deux créneaux contigus. Le trajet est positif dans les deux ordres."
    elif variante == "daily_cap":
        creneaux = _jour_surcharge(probleme)
        blocs = [(0, (i % 2,)) for i in range(len(creneaux))]
        salles = 1
        limite = probleme["parametres"]["maxMinutesJourGroupe"]
        raison = f"Un groupe doit suivre {60 * len(blocs)} minutes le même jour. Son plafond est de {limite} minutes."
    else:
        if len(probleme["creneaux"]) < 3:
            raise GenerationError("windows nécessite au moins un créneau hors des deux fenêtres communes.")
        blocs = [(i, (i,)) for i in range(3)]
        salles = 1
        raison = "Trois leçons sans ressource humaine commune demandent la même salle pendant les deux seuls créneaux accessibles."
    types = _ajouter_salles(probleme, variante, salles)
    _ajouter_lecons(probleme, variante, types, blocs, creneaux, longueur)
    return _certificat(variante, raison, types, blocs, creneaux)
