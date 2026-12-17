"""Ressources anonymes et grille hebdomadaire du supérieur privé simulé."""

from collections import Counter
from math import ceil


def grille(parametres):
    """Alterne les deux régimes sans faire traverser une pause par un bloc."""
    duree = parametres["duree_creneau"]
    soir = parametres["debut_soir"]
    reprise = 480 + 3 * duree + parametres["pause_midi"]
    apres_midi = min(3, (soir - reprise) // duree)
    creneaux, blocs = [], []
    for jour in range(1, 7):
        rang = 1
        journee = [(480, 3, "initiale"), (reprise, apres_midi, "initiale"), (soir, 2, "continue")]
        if jour == 6:
            journee = [(480, 3, "initiale"), (reprise, 2, "continue")]
        for debut, nombre, regime in journee:
            ids = list(range(len(creneaux) + 1, len(creneaux) + nombre + 1))
            blocs.append((jour, debut == soir, ids))
            for i, cid in enumerate(ids):
                debut_slot = debut + i * duree
                suivant = i + 1 < nombre
                creneaux.append(dict(id=cid, jour=jour, debut=debut_slot, fin=debut_slot + duree, rang=rang,
                                     regime=regime, suivantId=cid + 1 if suivant else None,
                                     finAvecSuivant=debut_slot + 2 * duree if suivant else None))
                rang += 1
    return creneaux, blocs


def salles(effectifs, activites, parametres, facteur_offre, rng):
    """Installe un parc contraint par campus et type avec la capacité requise."""
    locaux = []
    for site in sorted(effectifs):
        compte = max(3, ceil(facteur_offre * effectifs[site] / parametres["etudiants_par_salle"]))
        labos = max(1, min(compte - 2, round(compte * parametres["part_laboratoires"])))
        amphis = max(1, min(compte - labos - 1, round((compte - labos) / 4)))
        quotas = {"amphi": amphis, "labo": labos, "salle": compte - labos - amphis}
        for type_salle, nombre in quotas.items():
            maximum = max((a.effectif for a in activites if a.campus == site and a.salle == type_salle), default=1)
            for i in range(nombre):
                capacite = maximum if i == 0 else round(maximum * rng.uniform(0.9, 1.15))
                identifiant = len(locaux) + 1
                locaux.append(dict(id=identifiant, nom=f"Salle {identifiant}", capacite=max(1, capacite),
                                   type=type_salle, campusId=site, equipements=["poste"] if type_salle == "labo" else []))
    return locaux


def enseignants(parametres, creneaux, blocs, locaux, rng):
    """Attribue aux vacataires des fenêtres de soirée, samedi ou de jour."""
    tous = {c["id"] for c in creneaux}
    types = ("soir", "samedi", "jour")
    par_site = Counter(s["campusId"] for s in locaux)
    calendrier, voeux, vacataires = {}, [], {}
    for campus, total in sorted(par_site.items()):
        calendrier[campus] = {}
        quantite = max(3, ceil(total * parametres["enseignants_par_salle"]))
        n_vacataires = min(quantite - 2, max(1, round(quantite * parametres["part_vacataires"])))
        for i in range(quantite):
            tid = 1 + sum(map(len, calendrier.values()))
            disponibles = tous
            if i < n_vacataires:
                profil = types[len(vacataires) % len(types)]
                choix = [ids for jour, est_soir, ids in blocs if ids and (
                    (profil == "samedi" and jour == 6) or (profil == "soir" and est_soir)
                    or (profil == "jour" and jour < 6 and not est_soir))]
                selection = rng.sample(choix, min(len(choix), parametres["demi_journees_vacataire"]))
                disponibles = set().union(*selection)
                vacataires[tid] = profil
            calendrier[campus][tid] = disponibles
            voeux.extend(dict(enseignantId=tid, creneauId=c, type="INDISPONIBLE") for c in sorted(tous - disponibles))
    return calendrier, voeux, vacataires
