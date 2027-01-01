"""Statistiques du lot de développement CB-CTT sur les fichiers bruts."""

from collections import Counter
from pathlib import Path

from bench.public.cbctt import DEVELOPMENT, parse


def plage(valeurs, unite, provenance):
    """Résume les observations sans déplacer les extrêmes ni interpoler le mode."""
    if not valeurs:
        return dict(low=None, mode=None, high=None, unit=unite, n_obs=0, provenance=provenance)
    frequences = Counter(valeurs)
    mode = min(frequences, key=lambda v: (-frequences[v], v))
    return dict(low=min(valeurs), mode=mode, high=max(valeurs), unit=unite,
                n_obs=len(valeurs), provenance=provenance)


def statistiques(dossier):
    """Limite les lectures à la liste impaire du protocole et quantifie l'offre."""
    seances, effectifs, cursus, disponibilites, occupations, par_instance = [], [], [], [], [], []
    for nom in DEVELOPMENT:
        donnees = parse(Path(dossier) / f"{nom}.ctt")
        cours = donnees["courses"]
        creneaux = donnees["days"] * donnees["periods"]
        indisponibles = Counter(c for c, _, _ in set(donnees["unavailable"]))
        taux = [1 - indisponibles[c] / creneaux for c in cours]
        charge = sum(c["lectures"] for c in cours.values())
        offre = len(donnees["rooms"]) * creneaux
        seances.extend(c["lectures"] for c in cours.values())
        effectifs.extend(c["students"] for c in cours.values())
        cursus.extend(map(len, donnees["curricula"].values()))
        disponibilites.extend(taux)
        occupations.append(charge / offre)
        par_instance.append(dict(instance=nom, n_cours=len(cours), n_cursus=len(donnees["curricula"]),
                                 seances=charge, creneaux_salles=offre, occupation=charge / offre,
                                 disponibilite=sum(taux) / len(cours)))
    provenance = "public_benchmark"
    return dict(instances=par_instance, parameters=dict(
        seances_par_cours=plage(seances, "seance", provenance),
        etudiants_par_cours=plage(effectifs, "etudiant", provenance),
        cours_par_cursus=plage(cursus, "cours", provenance),
        disponibilite_par_cours=plage(disponibilites, "ratio", provenance),
        occupation_salles=plage(occupations, "ratio", provenance),
    ))
