"""Exporte les faits du contrat du banc sous forme d'identifiants denses."""

from collections import Counter, defaultdict
from dataclasses import dataclass

from bench.margin import bounds
from bench.verifier.inputs import WEIGHTS, parse

from . import calendrier

ABSENT = -1


def _index(keys):
    return {key: i for i, key in enumerate(dict.fromkeys(keys))}


def _texte(values):
    return " ".join(map(str, values)) + "\n"


def _references(lecons):
    groupes = [set(x["feuilles"] or x["groupesDirects"]) for x in lecons]
    enseignants = [set(x["enseignants"]) for x in lecons]
    cours = defaultdict(list)
    directs = [set(x["groupesDirects"]) for x in lecons]
    lies = [set(x["groupes"]) for x in lecons]
    voisins = [[] for _ in lecons]
    for i, lecon in enumerate(lecons):
        for j in cours[lecon["coursId"]]:
            if ((lecon["type"] == "CM") != (lecons[j]["type"] == "CM")
                    and (directs[i] & lies[j] or directs[j] & lies[i])):
                voisins[i].append(j)
                voisins[j].append(i)
        cours[lecon["coursId"]].append(i)
    return groupes, enseignants, voisins


@dataclass(frozen=True)
class Index:
    """Traduit les lignes du noyau vers les affectations v1."""

    lecons: tuple
    creneaux: tuple
    salles: tuple

    def affectations(self, lignes):
        return [
            dict(lesson_id=self.lecons[i], slot_id=self.creneaux[c] if c >= 0 else None,
                 room_id=self.salles[s] if s >= 0 else None)
            for i, c, s in lignes
        ]


def _depart(solution, instance, lecons, creneaux, salles):
    if solution is None:
        return {}
    parse(instance, solution)
    depart = {}
    for a in solution["assignments"]:
        i, c, s = a["lesson_id"], a["slot_id"], a["room_id"]
        if i not in lecons or i in depart or (c is not None and c not in creneaux) or (s is not None and s not in salles):
            raise ValueError("Le démarrage contient une leçon, une salle ou un créneau inconnu ou dupliqué.")
        depart[i] = creneaux.get(c, ABSENT), salles.get(s, ABSENT)
    return depart


def _ids(valeurs, index):
    return sorted({index[v] for v in valeurs if v in index})


def _declarations(ligne, contraintes, lecons, creneaux, salles):
    niveaux = ("DUR", "MOYEN", "SOUPLE")
    plafonds = ("SEANCES", "HEURES", "SEANCES_A_LA_SUITE")
    relations = ("EN_MEME_TEMPS", "JAMAIS_LE_MEME_JOUR", "JAMAIS_A_LA_SUITE")
    ligne("DECLAREES", len(contraintes))
    for regle in contraintes:
        famille = regle["famille"]
        niveau = niveaux.index(regle["niveau"])
        poids = regle["poids"] if niveau == 2 else 1
        if famille == "PLAGE":
            cs = _ids(regle["creneaux"], creneaux)
            rs = _ids(regle["salles"], salles)
            ls = _ids(regle["lecons"], lecons)
            ligne(0, niveau, poids, int(bool(regle["salles"])), len(cs), *cs, len(rs), *rs, len(ls), *ls)
            continue
        if famille == "PLAFOND":
            type_regle, seuil = 1 + plafonds.index(regle["quoi"]), regle["seuil"]
        elif famille == "REPARTITION":
            type_regle, seuil = 4, regle["ecart"]
        else:
            type_regle, seuil = 5 + relations.index(regle["relation"]), 0
        ligne(type_regle, niveau, poids, min(seuil, 2**31 - 1), len(regle["paquets"]))
        for paquet in regle["paquets"]:
            a = _ids(paquet["a"], lecons)
            b = _ids(paquet.get("b", []), lecons) if famille == "ENSEMBLE" else []
            ligne(len(a), *a, len(b), *b)


def exporter(instance, destination, profile="core", warm_start=None):
    """Écrit les sections N1 et retourne les tables de correspondance."""
    date = instance["problem"].get("calendrier")
    if isinstance(date, dict) and date.get("cmParRang") is True:
        raise ValueError("Le noyau accepte le calendrier v1.3 uniquement avec cmParRang faux.")
    if profile not in ("core", "full"):
        raise ValueError(f"Profil inconnu : {profile}.")
    probleme, creneaux, salles, lecons = parse(instance, dict(
        schema_version="solution.v1", instance_hash=instance["instance_hash"], solver="kernel", assignments=[],
    ))
    if "calendrier" in probleme:
        from bench.verifier.calendar_inputs import validate

        validate(probleme, lecons)
    ids_lecons = tuple(sorted(lecons))
    lecons = [lecons[i] for i in ids_lecons]
    ic, ir = _index(creneaux), _index(salles)
    depart = _depart(warm_start, instance, ids_lecons, ic, ir)
    groupes, enseignants, voisins = _references(lecons)
    ig = _index(g for gs in groupes for g in sorted(gs, key=lambda x: (type(x).__name__, x)))
    it = _index(t for ts in enseignants for t in sorted(ts, key=lambda x: (type(x).__name__, x)))
    ie = _index(l["enseignementId"] for l in lecons)
    regimes = _index(x["regime"] for x in [*creneaux.values(), *lecons] if x["regime"] is not None)
    types = _index(x for x in [*(s["type"] for s in salles.values()), *(l["typeSalleRequis"] for l in lecons)] if x is not None)
    equipements = _index(x for liste in [*(s["equipements"] for s in salles.values()),
                                         *(l["equipementsRequis"] for l in lecons)] for x in liste)
    campus = _index(s["campusId"] for s in salles.values())
    campus.setdefault(None, len(campus))
    params = probleme["parametres"]
    poids = [probleme.get("poidsDesRegles", {}).get(nom, defaut) for nom, defaut in WEIGHTS.values()]
    if profile == "core":
        poids[-1] = 0
    voeux = Counter((it[v["enseignantId"]], ic[v["creneauId"]],
                     ("INDISPONIBLE", "EVITER", "PREFERE").index(v["type"]))
                    for v in probleme["voeux"]
                    if date is None and v["enseignantId"] in it and v["creneauId"] in ic)
    with destination.open("w", encoding="ascii", newline="\n") as sortie:
        ligne = lambda *valeurs: sortie.write(_texte(valeurs))
        ligne("N1", len(lecons), len(ic), len(ir), len(ig), len(it), len(ie), len(campus), len(voeux))
        ligne("POIDS", *poids)
        ligne("LIMITES", params["maxMinutesJourGroupe"], params["maxMinutesJourEnseignant"])
        ligne("CRENEAUX")
        for c in creneaux.values():
            ligne(c["jour"] - 1, c["debut"], c["fin"], c["rang"], regimes.get(c["regime"], ABSENT),
                  ic.get(c["suivantId"], ABSENT), c["finAvecSuivant"] or c["fin"])
        ligne("SALLES")
        for s in salles.values():
            ligne(s["capacite"], *bounds(s), types.get(s["type"], ABSENT), campus[s["campusId"]],
                  len(s["equipements"]), *(equipements[e] for e in s["equipements"]))
        ligne("TRAJETS")
        for a in campus:
            ligne(*(_trajet(a, b, params) for b in campus))
        if date is not None:
            calendrier.ecrire(ligne, probleme, lecons, groupes, ig, it, ic, ie)
        ligne("VOEUX")
        for (enseignant, creneau, type_voeu), nombre in sorted(voeux.items()):
            ligne(enseignant, creneau, type_voeu, nombre)
        ligne("LECONS")
        for i, lecon in enumerate(lecons):
            c = (lecon.get("creneau") or {}).get("id")
            s = (lecon.get("salle") or {}).get("id")
            fixe = lecon["epinglee"]
            ligne(ie[lecon["enseignementId"]], int(lecon["type"] == "CM"), regimes.get(lecon["regime"], ABSENT),
                  lecon["longueur"] - 1, lecon["effectif"], types.get(lecon["typeSalleRequis"], ABSENT),
                  int(lecon["distanciel"]), int(fixe), ic.get(c, -2) if fixe else ABSENT,
                  ir.get(s, -2) if fixe and s is not None else ABSENT,
                  *depart.get(lecon["id"], (ABSENT, ABSENT)))
            gs = sorted(ig[g] for g in groupes[i])
            ts = sorted(len(ig) + it[t] for t in enseignants[i])
            eq = [equipements[e] for e in lecon["equipementsRequis"]]
            ligne(len(gs) + len(ts), *gs, *ts, len(eq), *eq, len(voisins[i]), *voisins[i])
        _declarations(ligne, probleme.get("contraintesDeclarees", []), _index(ids_lecons), ic, ir)
    return Index(ids_lecons, tuple(ic), tuple(ir))


def _trajet(a, b, params):
    if a == b or a is None or b is None:
        return 0
    ordre = sorted((a, b), key=lambda k: (type(k).__name__, k))
    return params["trajets"].get("-".join(map(str, ordre)), params["trajetDefautMinutes"])
