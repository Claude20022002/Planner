"""Borne temporelle par grappes pour s02, s03 et les vœux.

Tout placement faisable se projette en une affectation admissible de chaque grappe.
Les cours et les enseignements sont entiers : chaque paire s02 ou s03 appartient
à une seule grappe, tout comme chaque vœu et son décalage de préférence.
À l'entier, chaque grappe facture exactement ces termes du placement projeté.
La somme des bornes duales minore donc leur somme sur l'instance.
Le bloc salles facture d'autres termes. Les coûts restants, dont s04, sont positifs ou nuls.
"""
from collections import Counter, defaultdict
from itertools import combinations, product
from math import ceil, isfinite

import highspy


# 16 séances bornent les fusions facultatives et le nombre de choix du MILP.
# Au-delà, un cours (ou ensemble d'enseignements liés) reste entier et isolé.
PLAFOND_GRAPPE = 16
# Une grande instance cumule plusieurs dizaines de grappes. La durée s'applique à chaque MILP.
SECONDES_GRAPPE = 0.5


def _index(cles, lecons, champ):
    groupes = defaultdict(list)
    for cle in cles:
        groupes[lecons[cle][champ]].append(cle)
    return groupes


def grappes(lecons, utilisateurs, plafond):
    """Regroupe les cours et enseignements entiers, puis privilégie les ressources partagées."""
    contenus = {i: [cle] for i, cle in enumerate(lecons)}
    groupes = {cle: i for i, cle in enumerate(lecons)}

    def fusionner(a, b):
        if a == b:
            return
        for cle in contenus[b]:
            groupes[cle] = a
        contenus[a].extend(contenus.pop(b))

    for champ in ("coursId", "enseignementId"):
        for premiere, *autres in _index(lecons, lecons, champ).values():
            for cle in autres:
                fusionner(groupes[premiere], groupes[cle])

    ancres = {i: cles[0] for i, cles in contenus.items()}
    liens = Counter()
    for cles in utilisateurs.values():
        liens.update(combinations(sorted({groupes[cle] for cle in cles}), 2))
    for (gauche, droite), _ in sorted(liens.items(), key=lambda lien: (-lien[1], lien[0])):
        a, b = groupes[ancres[gauche]], groupes[ancres[droite]]
        if a != b and len(contenus[a]) + len(contenus[b]) <= plafond:
            fusionner(a, b)
    return list(contenus.values())


def solveur_temporel(secondes):
    """Configure HiGHS pour une recherche entière bornée en temps, à un fil."""
    solveur = highspy.Highs()
    solveur.setOptionValue("output_flag", False)
    solveur.setOptionValue("time_limit", secondes)
    solveur.setOptionValue("threads", 1)
    solveur.setOptionValue("mip_rel_gap", 0.0)
    return solveur


def borne_duale(solveur):
    """Arrondit prudemment la borne HiGHS puisque le coût à l'entier est entier."""
    solveur.minimize()
    statut, info = solveur.getModelStatus(), solveur.getInfo()
    borne = info.mip_dual_bound
    if (statut not in (highspy.HighsModelStatus.kOptimal, highspy.HighsModelStatus.kTimeLimit)
            or not info.valid or not isfinite(borne)):
        return 0
    return max(0, ceil(borne - 1e-6))


def sans_chevauchement(solveur, cellules):
    """Limite à une séance active à chaque début d'intervalle d'une ressource."""
    for valeurs in cellules.values():
        for moment in sorted({debut for debut, _, _ in valeurs}):
            actives = [var for debut, fin, var in valeurs if debut <= moment < fin]
            if len(actives) > 1:
                solveur.addConstr(solveur.qsum(actives) <= 1)


def jours_distincts(solveur, jours, effectifs, poids):
    """Facture n(n-1)/2 pour n séances d'un enseignement le même jour."""
    if not poids:
        return
    for (enseignement, _), variables in jours.items():
        n = effectifs[enseignement]
        if n > 1:
            paires = solveur.addVariable(lb=0, obj=poids)
            places = solveur.qsum(variables)
            for k in range(1, n):
                solveur.addConstr(k * places - paires <= k * (k + 1) // 2)


def _ordre_cm(solveur, lecons, cours, colonnes, poids):
    if not poids:
        return
    directs = {cle: set(lecons[cle]["groupesDirects"]) for cle in colonnes}
    groupes = {cle: set(lecons[cle]["groupes"]) for cle in colonnes}
    for cles in cours.values():
        cm = [cle for cle in cles if lecons[cle]["type"] == "CM"]
        autres = [cle for cle in cles if lecons[cle]["type"] != "CM"]
        for a, b in product(cm, autres):
            if not (directs[a] & groupes[b] or directs[b] & groupes[a]):
                continue
            # La différence des préfixes vaut 1 à une coupure si le TD/TP précède le CM.
            dernier_cm = max(moment for moment, _ in colonnes[a])
            coupures = sorted({moment for moment, _ in colonnes[b] if moment < dernier_cm})
            if not coupures:
                continue
            faute = solveur.addVariable(lb=0, ub=1, obj=poids)
            for coupure in coupures:
                avant_b = solveur.qsum(var for moment, var in colonnes[b] if moment <= coupure)
                apres_a = solveur.qsum(var for moment, var in colonnes[a] if moment > coupure)
                solveur.addConstr(avant_b + apres_a - faute <= 1)


def _borne_grappe(donnees, cles, ressources, secondes):
    if any(not donnees.times[cle] for cle in cles):
        return 0
    if len(cles) == 1:
        cle, = cles
        return donnees.best[cle] + min(v for _, _, _, v in donnees.times[cle].values())
    solveur = solveur_temporel(secondes)
    colonnes, cellules, jours = {}, defaultdict(list), defaultdict(list)
    for cle in cles:
        for jour, debut, fin, voeu in donnees.times[cle].values():
            var = solveur.addBinary(obj=voeu + donnees.best[cle])
            colonnes.setdefault(cle, []).append(((jour, debut), var))
            jours[donnees.lessons[cle]["enseignementId"], jour].append(var)
            for ressource in ressources[cle]:
                cellules[ressource, jour].append((debut, fin, var))
        solveur.addConstr(solveur.qsum(var for _, var in colonnes[cle]) == 1)
    sans_chevauchement(solveur, cellules)
    effectifs = Counter(donnees.lessons[cle]["enseignementId"] for cle in cles)
    jours_distincts(solveur, jours, effectifs, donnees.weights["s02_distinct_days"])
    _ordre_cm(solveur, donnees.lessons, _index(cles, donnees.lessons, "coursId"),
              colonnes, donnees.weights["s03_cm_first"])
    return borne_duale(solveur)


def borne_grappes(donnees, secondes, plafond):
    """Additionne les bornes s02, s03 et vœux sur une partition des séances."""
    ressources = defaultdict(list)
    for ressource, cles in donnees.users.items():
        for cle in cles:
            ressources[cle].append(ressource)
    groupes = grappes(donnees.lessons, donnees.users, plafond)
    return sum(_borne_grappe(donnees, cles, ressources, secondes) for cles in groupes)
