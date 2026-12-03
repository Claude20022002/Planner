"""Plages de simulation et raisons des hypothèses de la semaine représentative."""

VERSION = "private_higher_ed.v1"
PROVENANCES = ("published", "derived", "public_benchmark", "assumed")
HYPOTHESES = {
    "campus": (1, 1, 2, "campus", "Périmètre du pilote. Les réseaux nationaux sont hors échelle."),
    "filieres": (2, 4, 7, "filiere", "Les catalogues sont partiels. Il faut pouvoir jumeler deux filières."),
    "niveaux": (2, 3, 5, "niveau", "Les catalogues ne ventilent pas les effectifs par année."),
    "taille_promotion": (35, 70, 120, "etudiant", "Les effectifs par promotion sont absents."),
    "taille_feuille": (9, 17, 28, "etudiant", "La taille des sous-groupes TD et langues reste inconnue."),
    "dualite_langue": (0.20, 0.42, 0.70, "ratio", "Ventilation des deux langues par TD inconnue."),
    "part_continue": (0.04, 0.13, 0.30, "ratio", "Offre de formation continue publiée sans effectif."),
    "part_vacataires": (0.12, 0.37, 0.65, "ratio", "Aucun taux comparable en personnes pour un établissement entier."),
    "demi_journees_vacataire": (1, 2, 4, "demi_journee", "Disponibilités contractuelles absentes des sources."),
    "duree_creneau": (45, 65, 90, "minute", "Les blocs publiés varient. Deux créneaux peuvent former un bloc de 180 min."),
    "pause_midi": (30, 65, 120, "minute", "Des pauses sont visibles, sans distribution exploitable."),
    "debut_soir": (1020, 1080, 1140, "minute", "Fenêtre autour de 18 h publiée pour le temps aménagé."),
    "etudiants_par_salle": (15, 30, 55, "etudiant", "Taille du parc inconnue, simulée avec des rapports serrés."),
    "enseignants_par_salle": (1.15, 1.9, 3.5, "ratio", "Les inventaires de salles et profils des enseignants ne coïncident pas."),
    "part_laboratoires": (0.13, 0.29, 0.51, "ratio", "Les inventaires partiels ne donnent pas la part de laboratoires."),
    "trajet": (15, 35, 75, "minute", "Temps de transfert absent. Matrice symétrique du contrat v1.1."),
}


def hypotheses():
    """Retourne des plages explicites et des raisons, séparées des observations."""
    parametres, raisons = {}, {}
    for nom, (bas, mode, haut, unite, raison) in HYPOTHESES.items():
        parametres[nom] = dict(low=bas, mode=mode, high=haut, unit=unite, n_obs=0, provenance="assumed")
        raisons[nom] = raison
    return parametres, raisons
