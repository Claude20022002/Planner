"""Regroupe les semaines équivalentes et écrit la section calendrier de N1."""

from collections import Counter


def _masque(semaines):
    return sum(1 << (s - 1) for s in semaines)


def _raffiner(semaines, masques):
    # Deux semaines restent ensemble exactement quand chaque masque donne la même
    # présence pour les deux. L'ouverture du jour rend alors identiques les réunions,
    # les présences par feuille et les vœux de ce jour, pour tout placement possible.
    # Les décomptes d'une journée se répètent donc avec le cardinal du segment.
    segments = [semaines]
    for masque in dict.fromkeys(masques):
        segments = [partie for s in segments for partie in (s & masque, s & ~masque) if partie]
    return sorted(segments, key=lambda s: s & -s)


def preparer(probleme, lecons, groupes, ig, it, ic):
    """Prépare les masques des segments dans les mêmes ordres que les faits N1."""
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
    tous_ouverts = 0
    for m in ouverts:
        tous_ouverts |= m
    jours = {ic[c["id"]]: {c["jour"] - 1} for c in probleme["creneaux"]}
    for c in probleme["creneaux"]:
        if c.get("suivantId") in ic:
            jours[ic[c["suivantId"]]].add(c["jour"] - 1)
    segments = _raffiner(toutes, (
        *ouverts, *(m & tous_ouverts for m in actifs),
        *(m & tous_ouverts for gs in feuilles for m in gs),
        *(m & ouverts[j] for _, c, _, m in voeux for j in sorted(jours[c])),
    ))

    def encoder(masque):
        return sum(1 << i for i, s in enumerate(segments) if (s & -s) & masque)

    return (
        [s.bit_count() for s in segments],
        [encoder(m) for m in ouverts],
        [(m, encoder(m), *(encoder(f) for f in fs)) for m, fs in zip(actifs, feuilles)],
        [(t, c, k, m, encoder(m), n) for (t, c, k, m), n in sorted(voeux.items())],
    )


def ecrire(ligne, probleme, lecons, groupes, ig, it, ic, ie):
    poids, ouverts, lecons_actives, voeux = preparer(probleme, lecons, groupes, ig, it, ic)
    volumes, fixe = _volumes(probleme, lecons, lecons_actives, ie)
    ligne("CALENDRIER", len(poids), *poids)
    ligne(*ouverts)
    for masques in lecons_actives:
        ligne(len(masques) - 2, *masques)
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
