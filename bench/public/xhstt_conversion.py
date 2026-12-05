"""XHSTT → instance.v1 (MOT-16a, plan court de la conversion, § 4 et questions E3-4 à E3-8) : seulement les instances mesurables.

La conversion lit les décisions de la table (`xhstt.regles`) et traduit chacune selon sa clé ; elle ne décide rien seule.
Créneaux (E3-6) : un par `Time`, rang dans son jour, durée fixe dès 8 h, `suivantId` nul en fin de journée et là où une
`PreferTimes` obligatoire interdit le début des doubles. Ressources (E3-7) : `Teacher` → enseignants ; `Class` et `Student` →
feuilles sans hiérarchie ; salle fixée → jeton propre à la salle ; salle à choisir → jeton de son domaine ; capacité et effectif 1.
Sans salle dans XHSTT → distanciel (E3-4) ; une salle en plus → leçon d'ombre liée en même temps (E3-11). Poids (E3-8) : toutes les règles de Planner à 0 sauf `s04` ; une contrainte
déclarée par contrainte XHSTT traduite. Identifiants numériques dans l'ordre de l'instance. Rien n'est écrit dans le dépôt.
"""
from __future__ import annotations

from collections import defaultdict

from bench.generator.instance import problem_hash, tensions
from bench.public.xhstt import couverture, duree_creneau, lecons_visees, regles
from bench.public.xhstt_lecture import Lue, decoupe
from bench.verifier.inputs import WEIGHTS

FICTIFS = 900000  # enseignants fictifs : indisponibilités d'une classe, ou d'un événement (PreferTimes obligatoire)
JETONS = 800000  # équipements : un par salle fixée, un par domaine de salles


def _numeros(valeurs) -> dict:
    return {v: i + 1 for i, v in enumerate(dict.fromkeys(valeurs))}


def grille_creneaux(lue: Lue, exclus: set) -> tuple[list, dict]:
    duree, creneaux, numero = duree_creneau(lue), [], {}
    for j, jour in enumerate(lue.jours):
        temps = [t for t in lue.temps if lue.jour_de.get(t) == jour]
        for rang, t in enumerate(temps):
            numero[t] = len(numero) + 1
            suivant = temps[rang + 1] if rang + 1 < len(temps) and t not in exclus else None
            debut = 480 + duree * rang
            creneaux.append({"id": numero[t], "jour": j + 1, "debut": debut, "fin": debut + duree, "rang": rang + 1, "regime": "initiale",
                             "suivantId": None, "finAvecSuivant": None, "_suivant": suivant})
    for c in creneaux:
        if c.pop("_suivant") is not None:
            c["suivantId"], c["finAvecSuivant"] = c["id"] + 1, c["fin"] + duree
    return creneaux, numero


def convertir(xml) -> dict | None:
    """Instance du banc, ou None si l'instance n'est pas mesurable (rapport de couverture)."""
    if couverture(xml)["verdict"] != "mesurable":
        return None
    lue = Lue(xml)
    morceaux, _ = decoupe(lue)
    decisions = [d for d in regles(lue, morceaux) if d["statut"] != "ignoree"]
    types = lue.type_de
    enseignant = _numeros(r for r, t in types.items() if t == "Teacher")
    feuille = _numeros(r for r, t in types.items() if t in ("Class", "Student"))
    salle = _numeros(r for r, t in types.items() if t == "Room")
    evenement = _numeros(lue.evenements)
    lecon = {(e, i): f"{e}-{i + 1}" for e, m in morceaux.items() for i in range(len(m))}
    par_ressource: dict[str, list] = defaultdict(list)  # ressource XHSTT → clés de ses leçons
    for (e, i) in lecon:
        for r in dict.fromkeys(r for r, _, _ in lue.evenements[e]["ressources"] if r):
            par_ressource[r].append((e, i))
    porteurs: dict[tuple, set] = defaultdict(set)  # leçon → enseignants fictifs
    jetons: dict[tuple, set] = defaultdict(set)  # (événement, morceau, rang de salle) → équipements requis
    places = {e: [(r, role) for r, role, t in ev["ressources"] if t == "Room"] for e, ev in lue.evenements.items()}
    equipements: dict[int, set] = defaultdict(set)  # salle → équipements
    voeux, declarees, fictif, exclus, domaines = [], [], {}, set(), 0

    def lecons_de(ressource):
        return [lecon[k] for k in par_ressource[ressource]]

    def exiger(evenement, rang, jeton):
        for i in range(len(morceaux[evenement])):
            jetons[(evenement, i, rang)].add(jeton)

    def declarer(d, famille, **champs):
        niveau = {"niveau": "DUR"} if d["obligatoire"] else {"niveau": "SOUPLE", "poids": d["poids"]}
        declarees.append({"id": len(declarees) + 1, "famille": famille, **niveau, **champs})

    for e in morceaux:
        for rang, (r, _) in enumerate(places[e]):
            if r is not None:
                equipements[salle[r]].add(JETONS + salle[r])
                exiger(e, rang, JETONS + salle[r])

    s04 = 0
    for d in decisions:
        c, cle = d["element"], d["traduction"]
        if cle == "suivant_nul":
            exclus |= set(lue.temps) - lue.temps_de(c)
        elif cle == "s04":
            s04 = max(s04, d["poids"])
        elif cle == "jeton":
            domaines += 1
            jeton, role = JETONS + len(salle) + domaines, c.findtext("Role")
            for r in _preferees(lue, c):
                equipements[salle[r]].add(jeton)
            for e in (e for e in lue.evenements_de(c) if e in morceaux):
                for rang, (r, rl) in enumerate(places[e]):
                    if rl == role and r is None:
                        exiger(e, rang, jeton)
        elif cle in ("indisponible", "plage", "plage_salle"):
            _indisponibilites(lue, d, morceaux, lecon, par_ressource, salle, enseignant, fictif, porteurs, voeux, declarer)
        elif cle == "plafond_seances":
            paquets = [{"a": [lecon[(e, i)] for e, i, _ in lecons_visees(lue, morceaux, g)]} for g in lue.evenements_de(c, par_groupe=True)]
            declarer(d, "PLAFOND", quoi="SEANCES", seuil=max(mx for _, _, mx in lue.groupes_de_temps(c)), paquets=paquets)
        elif cle == "plafond_heures":
            seuil = max(mx for _, _, mx in lue.groupes_de_temps(c)) * duree_creneau(lue) // 60
            declarer(d, "PLAFOND", quoi="HEURES", seuil=seuil, paquets=[{"a": lecons_de(r)} for r in lue.ressources_de(c)])
        elif cle == "ensemble":
            paquets = [{"a": [lecon[(g[0], i)] for _, i, _ in lecons_visees(lue, morceaux, g[:1])],
                        "b": [lecon[(o, i)] for _, i, _ in lecons_visees(lue, morceaux, [o])]}
                       for g in lue.evenements_de(c, par_groupe=True) for o in g[1:]]
            declarer(d, "ENSEMBLE", relation="EN_MEME_TEMPS", paquets=paquets)

    creneaux, numero = grille_creneaux(lue, exclus)
    voeux = [{"enseignantId": n, "creneauId": numero[t], "type": "INDISPONIBLE"} for n, t in dict.fromkeys(voeux)]
    for c in declarees:
        if c["famille"] == "PLAGE":
            c["creneaux"] = sorted(numero[t] for t in c["creneaux"])
    lecons, liens = [], []
    for (e, i), ident in lecon.items():
        ressources = lue.evenements[e]["ressources"]
        groupes = sorted({feuille[r] for r, _, t in ressources if t in ("Class", "Student") and r})
        lecons.append({"id": ident, "enseignementId": evenement[e], "coursId": evenement[e], "type": "TD", "regime": "initiale",
                       "longueur": morceaux[e][i], "enseignants": sorted({enseignant[r] for r, _, t in ressources if t == "Teacher" and r} | porteurs[(e, i)]),
                       "groupes": groupes, "groupesDirects": groupes, "feuilles": groupes, "effectif": 1, "typeSalleRequis": None,
                       "equipementsRequis": sorted(jetons[(e, i, 0)]), "distanciel": not places[e], "epinglee": False})
        for rang in range(1, len(places[e])):  # E3-11 : leçon d'ombre, sans enseignant ni groupe, à la même heure
            ombre = {**lecons[-1], "id": f"{ident}-salle{rang + 1}", "enseignants": [], "groupes": [], "groupesDirects": [], "feuilles": [],
                     "equipementsRequis": sorted(jetons[(e, i, rang)])}
            lecons.append(ombre)
            liens.append({"a": [ident], "b": [ombre["id"]]})
    if liens:
        declarees.append({"id": len(declarees) + 1, "famille": "ENSEMBLE", "niveau": "DUR", "relation": "EN_MEME_TEMPS", "paquets": liens})
    problem = {"creneaux": creneaux, "lecons": lecons, "voeux": voeux,
               "salles": [{"id": n, "nom": f"Salle {n}", "capacite": 1, "type": "salle", "equipements": sorted(equipements[n]), "campusId": 1} for n in salle.values()],
               "ressources": [{"nature": "ENSEIGNANT", "id": n} for n in enseignant.values()] + [{"nature": "GROUPE", "id": n} for n in feuille.values()],
               "parametres": {"maxMinutesJourGroupe": 1440, "maxMinutesJourEnseignant": 1440, "trajetDefautMinutes": 0, "trajets": {}},
               "poidsDesRegles": {nom: (s04 if code == "s04_gaps" else 0) for code, (nom, _) in WEIGHTS.items()}}
    if declarees:
        problem["contraintesDeclarees"] = declarees
    rho = tensions(problem)
    meta = {"scenario": lue.id, "tension": "real", "seed": 0, "generator_version": "xhstt-1", "spec": {"source": "XHSTT-2014", "duree_creneau": duree_creneau(lue)},
            **rho, "rho": max(rho.values()), "n_lessons": len(lecons), "n_slots": len(creneaux), "n_rooms": len(salle),
            "n_teachers": len(enseignant), "n_leaf_groups": len(feuille), "n_students": 0, "n_subjects": len(evenement)}
    return {"schema_version": "instance.v1", "instance_id": f"xhstt-{lue.id}", "instance_hash": problem_hash(problem),
            "meta": meta, "problem": problem, "planted": None, "expected_feasibility": "unknown"}


def _preferees(lue: Lue, c) -> list[str]:
    """Salles préférées d'une `PreferResources` : ressources et groupes donnés hors de `AppliesTo`."""
    refs = [r.get("Reference") for r in c.findall("./Resources/Resource")]
    refs += [m for g in c.findall("./ResourceGroups/ResourceGroup") for m in lue.groupes_ressources[g.get("Reference")]]
    return list(dict.fromkeys(r for r in refs if lue.type_de.get(r) == "Room"))


def _indisponibilites(lue, d, morceaux, lecon, par_ressource, salle, enseignant, fictif, porteurs, voeux, declarer) -> None:
    """AvoidUnavailableTimes (par ressource) et PreferTimes (par événement) : vœux INDISPONIBLE ou d_plage."""
    c = d["element"]
    if d["type"] == "PreferTimes":
        duree = int(c.findtext("Duration")) if c.findtext("Duration") else None
        vises, hors = lecons_visees(lue, morceaux, lue.evenements_de(c), duree), set(lue.temps) - lue.temps_de(c)
        if d["traduction"] == "plage":
            declarer(d, "PLAGE", lecons=[lecon[(e, i)] for e, i, _ in vises], creneaux=sorted(hors), salles=[])
            return
        for e in dict.fromkeys(e for e, _, _ in vises):  # un enseignant fictif par événement : aucun conflit inventé
            n = FICTIFS + fictif.setdefault((c.get("Id"), e), len(fictif) + 1)
            for _, i, _ in (v for v in vises if v[0] == e):
                porteurs[(e, i)].add(n)
            voeux.extend((n, t) for t in sorted(hors))
        return
    temps, par_salle = sorted(lue.temps_de(c)), d["traduction"] == "plage_salle"
    salles = [salle[r] for r in lue.ressources_de(c) if lue.type_de.get(r) == "Room"]
    if par_salle and salles and temps:
        declarer(d, "PLAGE", lecons=[], creneaux=temps, salles=salles)
    for r in (r for r in lue.ressources_de(c) if not (par_salle and lue.type_de.get(r) == "Room")):
        if not d["obligatoire"]:
            declarer(d, "PLAGE", lecons=[lecon[k] for k in par_ressource[r]], creneaux=temps, salles=[])
            continue
        if lue.type_de.get(r) == "Teacher":
            n = enseignant[r]
        else:  # classe, élève ou salle fixée : enseignant fictif propre à la ressource, porté par ses leçons
            n = FICTIFS + fictif.setdefault(("ressource", r), len(fictif) + 1)
            for k in par_ressource[r]:
                porteurs[k].add(n)
        voeux.extend((n, t) for t in temps)
