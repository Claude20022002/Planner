"""Écrit les masques de semaines et les vœux datés dans N1."""

from collections import Counter


def _masque(semaines):
    return sum(1 << (s - 1) for s in semaines)


def preparer(probleme, lecons, groupes, ig, it, ic):
    """Prépare les masques de semaines dans les mêmes ordres que les faits N1."""
    calendrier = probleme["calendrier"]
    semaines = range(1, calendrier["semaines"] + 1)
    toutes = _masque(semaines)
    ouverts = [toutes] * 6
    for fermeture in calendrier.get("joursFermes", ()):
        ouverts[fermeture["jour"] - 1] &= ~(1 << (fermeture["semaine"] - 1))
    actifs = [_masque(l.get("semaines", semaines)) for l in lecons]
    feuilles = [
        [_masque(par_feuille[str(g)]) if str(g) in par_feuille else actif
         for g in sorted(gs, key=ig.__getitem__)]
        for l, gs, actif in zip(lecons, groupes, actifs)
        for par_feuille in (l.get("semainesParFeuille", {}),)
    ]
    types = ("INDISPONIBLE", "EVITER", "PREFERE")
    voeux = Counter(
        (it[v["enseignantId"]], ic[v["creneauId"]], types.index(v["type"]),
         _masque(v.get("semaines", semaines)))
        for v in probleme["voeux"] if v["enseignantId"] in it and v["creneauId"] in ic
    )
    return (
        toutes, ouverts,
        [(m, *fs) for m, fs in zip(actifs, feuilles)],
        [(t, c, k, m, n) for (t, c, k, m), n in sorted(voeux.items())],
    )


def ecrire(ligne, probleme, lecons, groupes, ig, it, ic, ie):
    semaines, ouverts, lecons_actives, voeux = preparer(probleme, lecons, groupes, ig, it, ic)
    volumes, fixe = _volumes(probleme, lecons, lecons_actives, ie)
    ligne("CALENDRIER_SEMAINES", semaines)
    ligne(*ouverts)
    for masques in lecons_actives:
        ligne(len(masques) - 1, *masques)
    ligne(len(voeux))
    for voeu in voeux:
        ligne(*voeu)
    ligne(fixe, len(volumes))
    for volume in volumes:
        ligne(*volume)


def _volumes(probleme, lecons, masques, ie):
    cibles = probleme.get("volumes", ())
    if not cibles:
        return [], 0
    creneaux = probleme["creneaux"]
    maximum = {
        1: max((c["fin"] - c["debut"] for c in creneaux), default=0),
        2: max(((c["finAvecSuivant"] or c["fin"]) - c["debut"] for c in creneaux), default=0),
    }
    bornes = Counter()
    for l, (semaines, *_) in zip(lecons, masques):
        bornes[l["enseignementId"]] += semaines.bit_count() * maximum[l["longueur"]]
    volumes, fixe = [], 0
    for v in cibles:
        enseignement, minutes = v["enseignementId"], v["minutes"]
        if enseignement not in ie:
            fixe += (minutes + 59) // 60
            continue
        # Toute heure au-delà de la borne est une constante du score. La décaler
        # d'heures entières conserve l'arrondi et permet les volumes non bornés du contrat.
        heures_inatteignables = max(0, minutes - bornes[enseignement]) // 60
        volumes.append((ie[enseignement], minutes - 60 * heures_inatteignables))
        fixe += heures_inatteignables
    return volumes, fixe
