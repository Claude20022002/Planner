"""Entrée du scénario de semaine représentative du supérieur privé."""

from collections import Counter
from math import isfinite
from random import Random

from bench.field.parameters import HYPOTHESES, PROVENANCES, VERSION

from .instance import assemble
from .margins import apply_margin
from .private_groups import activites, structure
from .private_planting import Placement
from .private_resources import enseignants, grille, salles
from .specs import GenerationError, TENSIONS, normalize_margin

TAILLES = (300, 800, 2000)


def echantillonner(profil, rng):
    """Tire chaque paramètre numérique dans la plage justifiée du profil."""
    if not isinstance(profil, dict) or profil.get("schema_version") != VERSION:
        raise GenerationError("Un profil préparé private_higher_ed.v1 est requis.")
    mesures = profil.get("parameters", {})
    limites = HYPOTHESES | {"seances_par_cours": (1, 3, 50, "seance", "")}
    parametres = {}
    for nom, (minimum, _, maximum, unite, _) in limites.items():
        mesure = mesures.get(nom, {})
        bas, mode, haut = (mesure.get(k) for k in ("low", "mode", "high"))
        if (any(type(v) not in (int, float) or not isfinite(v) for v in (bas, mode, haut))
                or not minimum <= bas <= mode <= haut <= maximum or bas == haut
                or mesure.get("unit") != unite or mesure.get("provenance") not in PROVENANCES
                or type(mesure.get("n_obs")) is not int or mesure["n_obs"] < 0):
            raise GenerationError(f"Plage invalide : {nom}.")
        valeur = rng.triangular(bas, haut, mode)
        parametres[nom] = round(valeur) if unite != "ratio" else valeur
    return parametres


def generer_prive(spec, seed=None):
    """Construit une instance v1.1 et son témoin sur la grille tirée."""
    seed = spec.get("seed", 1) if seed is None else seed
    students, tension = spec.get("students"), spec.get("tension")
    if type(students) is not int or students not in TAILLES:
        raise GenerationError(f"Taille du supérieur privé attendue parmi {TAILLES}.")
    if not isinstance(tension, str) or tension not in TENSIONS:
        raise GenerationError("Tension du supérieur privé attendue parmi easy, medium et tight.")
    if type(seed) is not int or not 0 <= seed < 2**64:
        raise GenerationError("Graine hors limites.")
    if spec.get("variant") is not None:
        raise GenerationError("Le profil du supérieur privé produit des cas faisables avec témoin.")
    margin = normalize_margin(spec.get("margin"))
    rng = Random(seed)
    parametres = echantillonner(spec.get("profile"), rng)
    groupes, feuilles, promotions = structure(students, parametres, rng)
    activite = activites(groupes, feuilles, promotions)
    etudiants_par_site = Counter()
    for p in promotions:
        etudiants_par_site[p["campus"]] += p["effectif"]
    creneaux, blocs = grille(parametres)
    facteur_offre = TENSIONS["easy"] / TENSIONS[tension]
    locaux = salles(etudiants_par_site, activite, parametres, facteur_offre, rng)
    calendrier, voeux, vacataires = enseignants(parametres, creneaux, blocs, locaux, rng)
    ressources = ([dict(nature="GROUPE", id=g) for g in feuilles]
                  + [dict(nature="ENSEIGNANT", id=t) for personnes in calendrier.values() for t in personnes])
    minutes_jour = max(sum(c["fin"] - c["debut"] for c in creneaux if c["jour"] == jour) for jour in range(1, 7))
    probleme = dict(creneaux=creneaux, salles=locaux, ressources=ressources, lecons=[], voeux=voeux, poidsDesRegles={},
                    parametres=dict(maxMinutesJourGroupe=minutes_jour, maxMinutesJourEnseignant=minutes_jour,
                                    trajetDefautMinutes=parametres["trajet"], trajets={}))
    pose = Placement(probleme, calendrier, vacataires, parametres, rng)
    assignations = pose.planter(activite, TENSIONS[tension])
    rng.shuffle(probleme["lecons"])
    rng.shuffle(probleme["voeux"])
    # Les observations de terrain, leurs sources et leurs identifiants restent dans le profil local.
    config = dict(scenario="private_higher_ed", students=students, tension=tension, rho=TENSIONS[tension],
                  seed=seed, subjects=len({a.cours for a in activite}), variant=None, parameters=parametres,
                  facteur_offre_salles=facteur_offre)
    if "margin" in spec:
        config["margin"] = margin
    apply_margin(probleme, assignations, margin, None)
    resultat = assemble(probleme, config, assignations, expected="feasible")
    resultat["meta"]["context"] = dict(
        promotions=promotions, taille_feuilles=feuilles, vacataires=vacataires,
        parametres_provenance={nom: spec["profile"]["parameters"][nom]["provenance"] for nom in parametres},
    )
    return resultat
