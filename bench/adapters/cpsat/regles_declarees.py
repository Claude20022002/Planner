"""Formulations CP-SAT des plafonds, ensembles et plages déclarés."""

from collections import defaultdict
from itertools import product

from ortools.sat.python import cp_model

from .entree_declaree import refus
from .neighbors import all_of

MAX_C_EXACT = 2**53


def membres(identifiants, decisions):
    return [decisions[cle] for cle in dict.fromkeys(identifiants) if cle in decisions]


def lecons_distinguees(regles):
    """Recense les leçons dont le nom intervient dans une déclaration."""
    nommees = set()
    for regle in regles:
        if regle["famille"] == "PLAGE":
            if not regle["salles"]:
                nommees.update(regle["lecons"])
        else:
            for paquet in regle["paquets"]:
                nommees.update(paquet["a"])
                nommees.update(paquet.get("b", ()))
    return nommees


def plafond(modele, regle, decisions, dur):
    heures = regle["quoi"] == "HEURES"
    limite = regle["seuil"] * (60 if heures else 1)
    for paquet in regle["paquets"]:
        termes, maxima = defaultdict(list), defaultdict(int)
        for choix in membres(paquet["a"], decisions):
            if heures:
                maximum = defaultdict(int)
                for temps in choix.times:
                    duree = temps.end - temps.start
                    termes[temps.day].append((duree, choix.y[temps.slot]))
                    maximum[temps.day] = max(maximum[temps.day], duree)
                for jour, duree in maximum.items():
                    maxima[jour] += duree
            else:
                for jour, indicateur in choix.days.items():
                    termes[jour].append((1, indicateur))
                    maxima[jour] += 1
        for jour, termes_du_jour in termes.items():
            maximum = maxima[jour]
            if maximum <= limite:
                continue
            # Les égalités peuvent contenir à la fois le décompte et son excès.
            if sum(coefficient for coefficient, _ in termes_du_jour) + maximum + 60 > cp_model.INT_MAX // 2:
                raise refus(regle, "Le domaine du plafond dépasse les entiers représentables par CP-SAT.")
            compte = sum(coefficient * indicateur for coefficient, indicateur in termes_du_jour)
            if dur:
                modele.add(compte <= limite)
                continue
            exces = modele.new_int_var(0, maximum - limite, "exces_plafond")
            modele.add_max_equality(exces, [0, compte - limite])
            if heures:
                unites = modele.new_int_var(0, (maximum - limite + 59) // 60, "heures_excedentaires")
                modele.add(exces <= 60 * unites)
                modele.add(60 * unites - 59 <= exces)
                yield unites
            else:
                yield exces


def par_debut(choix):
    heures = defaultdict(list)
    for lecon in choix:
        for temps in lecon.times:
            heures[temps.start].append(lecon.y[temps.slot])
    return heures


def presence(modele, indicateurs):
    if len(indicateurs) == 1:
        return indicateurs[0]
    indicateur = modele.new_bool_var("presence_declaree")
    modele.add_max_equality(indicateur, indicateurs)
    return indicateur


def synchroniser(modele, gauche, droite, dur):
    a, b = par_debut(gauche), par_debut(droite)
    for heure in sorted(a.keys() | b.keys()):
        premier, second = a.get(heure, ()), b.get(heure, ())
        if not premier or not second:
            seuls = premier or second
            if dur:
                modele.add(sum(seuls) == 0)
            else:
                yield from seuls
            continue
        devant, derriere = presence(modele, premier), presence(modele, second)
        if dur:
            modele.add(devant == derriere)
        else:
            for cote, oppose in ((premier, derriere), (second, devant)):
                for indicateur in cote:
                    yield all_of(modele, [indicateur, ~oppose], "sans_vis_a_vis")


def jamais_a_la_suite(a, b):
    for premier, second in product(a.times, b.times):
        if premier.day == second.day and 0 <= max(second.start - premier.end, premier.start - second.end) <= 30:
            yield a.y[premier.slot], b.y[second.slot]


def ensembles(modele, regle, decisions, dur):
    relation = regle["relation"]
    for paquet in regle["paquets"]:
        gauche, droite = (membres(paquet[cote], decisions) for cote in ("a", "b"))
        if relation == "EN_MEME_TEMPS":
            yield from synchroniser(modele, gauche, droite, dur)
            continue
        for a, b in product(gauche, droite):
            if a is b:
                continue
            paires = ((a.days[jour], b.days[jour]) for jour in sorted(a.days.keys() & b.days.keys())) if (
                relation == "JAMAIS_LE_MEME_JOUR"
            ) else jamais_a_la_suite(a, b)
            for premier, second in paires:
                if dur:
                    modele.add_bool_or([~premier, ~second])
                else:
                    yield all_of(modele, [premier, second], "ensemble_interdit")


def plages(modele, regle, decisions, creneaux, dur):
    cibles, salles = set(regle["creneaux"]), set(regle["salles"])
    if not cibles:
        return
    choix_vises = (d for d in decisions.values() if not d.lesson["epinglee"]) if salles else membres(regle["lecons"], decisions)
    for choix in choix_vises:
        en_salle = [indicateur for salle, indicateur in choix.z.items() if salle in salles]
        if salles and not en_salle:
            continue
        for temps in choix.times:
            touches = int(temps.slot in cibles)
            if choix.lesson["longueur"] == 2:
                touches += int(creneaux[temps.slot]["suivantId"] in cibles)
            if not touches:
                continue
            indicateur = choix.y[temps.slot]
            if dur:
                for salle in en_salle:
                    modele.add_bool_or([~indicateur, ~salle])
                if not salles:
                    modele.add(indicateur == 0)
            elif salles:
                for salle in en_salle:
                    yield touches * all_of(modele, [indicateur, salle], "plage_salle")
            else:
                yield touches * indicateur


def amplitude(modele, expression):
    """Majore la valeur absolue d'une expression à partir des domaines natifs."""
    if isinstance(expression, int):
        return abs(expression)
    lineaire = cp_model.FlatIntExpr(expression)
    minimum = maximum = lineaire.offset
    for variable, coefficient in zip(lineaire.vars, lineaire.coeffs, strict=True):
        domaine = list(modele.proto.variables[variable.index].domain)
        a, b = coefficient * domaine[0], coefficient * domaine[-1]
        minimum += min(a, b)
        maximum += max(a, b)
    return max(abs(minimum), abs(maximum))


def couts_declares(modele, decisions, creneaux, regles, couts):
    """Ajoute les règles dures et les occurrences pondérées à C."""
    marge = MAX_C_EXACT - sum(amplitude(modele, c) for c in couts)
    for regle in regles:
        dur = regle["niveau"] == "DUR"
        poids = 0 if dur else regle["poids"]
        if not dur and not poids:
            continue
        famille = regle["famille"]
        if famille == "PLAFOND":
            termes = plafond(modele, regle, decisions, dur)
        elif famille == "ENSEMBLE":
            termes = ensembles(modele, regle, decisions, dur)
        else:
            termes = plages(modele, regle, decisions, creneaux, dur)
        terme = sum(termes)
        borne = amplitude(modele, terme) * poids
        if borne > max(0, marge):
            raise refus(regle, "Le coût C dépasse la précision entière de l’interface CP-SAT.")
        if borne:
            couts.append(poids * terme)
            marge -= borne
    if marge < 0:
        raise refus(regles[0], "Le coût C dépasse la précision entière de l’interface CP-SAT.")
