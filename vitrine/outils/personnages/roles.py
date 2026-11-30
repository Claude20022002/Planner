# Préréglages des six figurines : palette, coiffure, silhouette, devant du vêtement, pose des bras et accessoires.
#
# Clés facultatives (valeur par défaut entre parenthèses) :
#   masse (1.53, .50, .11) couverture de la masse de cheveux ; evasement (0) cheveux qui tombent sous les oreilles ;
#   oreilles (True) ; carrure (1) largeur du buste ; stature (1) taille de toute la figurine ;
#   bas : sections du bas du vêtement (manteau) ; manche_droite : coude et poignet du bras droit ;
#   main_gauche ("poing" ou "ouverte") ; teintes : matières propres aux accessoires.
from math import pi

ROLES = {
    "enseignant": {
        "peau": "9E5F42", "levres": "552522", "cheveux": "322029",
        "haut": "25606C", "bord": "194552", "tissu": "EFE3C9",
        "pantalon": "725850", "chaussures": "292C38", "accent": "DA9856",
        "boucles": 44, "volume": .117, "allongement": 1.18, "raie": None,
        "manche": ((-.89, .03, 4.03), (-1.24, -.30, 4.24)),
        "devant": "glissiere", "semelle": "encre", "main_gauche": "ouverte", "accessoires": ("carnet",),
    },
    "eleve": {
        "peau": "D9986F", "levres": "863F36", "cheveux": "52382F",
        "haut": "836CB0", "bord": "60508A", "tissu": "E8DDF2",
        "pantalon": "37475D", "chaussures": "4D566B", "accent": "DEB565",
        "boucles": 22, "volume": .163, "allongement": 1.65, "raie": -.44,
        "manche": ((-.77, .01, 3.97), (-.80, -.31, 3.53)),
        "devant": "poches", "semelle": "ivoire", "accessoires": ("sac",),
    },
    # Secrétariat ou scolarité : carré lisse, casque d’accueil, classeur à onglets.
    "administration": {
        "peau": "C99467", "levres": "7A3E30", "cheveux": "231B1E",
        "haut": "D9765F", "bord": "B05644", "tissu": "F4E9DA",
        "pantalon": "3B4254", "chaussures": "6B4436", "accent": "35608C",
        "boucles": 26, "volume": .105, "allongement": 1.6, "raie": .30,
        "masse": (2.34, 1.12, .28), "evasement": .04, "oreilles": False,
        "manche": ((-.77, .01, 3.97), (-.80, -.31, 3.53)),
        "devant": "boutons", "semelle": "encre", "carrure": .96, "stature": .97,
        "teintes": {"onglet_a": "DEB565", "onglet_b": "7FA36B", "onglet_c": "836CB0"},
        "accessoires": ("casque", "classeur"),
    },
    # Parent : manteau long, écharpe, barbe, téléphone tendu vers le spectateur.
    "parent": {
        "peau": "5C3828", "levres": "3A1C18", "cheveux": "2A2224",
        "haut": "6F7A4C", "bord": "535C37", "tissu": "EDE4D3",
        "pantalon": "3A4A6A", "chaussures": "3B2B26", "accent": "D9A441",
        "boucles": 70, "volume": .072, "allongement": 1.0, "raie": None,
        "manche": ((-.80, -.08, 3.88), (-.52, -.56, 4.12)),
        "manche_droite": ((.77, .01, 3.97), (.80, -.31, 3.53)),
        "bas": ((.03, 2.28, .56, .40), (.03, 2.32, .62, .43), (.03, 2.80, .60, .40)),
        "devant": "manteau", "semelle": "encre", "carrure": 1.10, "stature": 1.02,
        "teintes": {"ecran": "A7D3EA"},
        "accessoires": ("barbe", "echarpe", "telephone"),
    },
    # Vacataire, de passage entre deux cours : queue de cheval, sacoche en bandoulière, gobelet.
    "vacataire": {
        "peau": "F1C9AE", "levres": "A2524A", "cheveux": "8C4A2C",
        "haut": "8FAE8B", "bord": "6B8A68", "tissu": "F3EBDD",
        "pantalon": "5F7FA6", "chaussures": "C46E4E", "accent": "9A6440",
        "boucles": 18, "volume": .15, "allongement": 1.9, "raie": pi / 2,
        "masse": (1.60, .50, .14),
        "manche": ((-.77, .01, 3.97), (-.80, -.31, 3.53)),
        "manche_droite": ((.80, -.05, 3.85), (.56, -.52, 4.08)),
        "devant": "boutons", "semelle": "ivoire", "carrure": .94, "stature": .96,
        "teintes": {"gobelet": "F4EEE4", "couvercle": "3C3A40", "bord_sac": "7E4F33"},
        "accessoires": ("queue", "sacoche", "gobelet"),
    },
    # Direction d’établissement (comparatif) : veste à revers et pochette, cheveux gris, lunettes, tablette.
    "direction": {
        "peau": "A86B4A", "levres": "5A2A22", "cheveux": "BDB7B2",
        "haut": "7C3A4A", "bord": "4E2230", "tissu": "F2ECE4",
        "pantalon": "33343D", "chaussures": "1F1C22", "accent": "DEB565",
        "boucles": 52, "volume": .105, "allongement": 1.0, "raie": None,
        "manche": ((-.77, .01, 3.97), (-.80, -.31, 3.53)),
        "devant": "revers", "semelle": "encre", "stature": .99,
        "teintes": {"ecran": "B9D8EA"},
        "accessoires": ("lunettes", "tablette"),
    },
}
