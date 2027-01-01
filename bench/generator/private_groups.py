"""Promotions, groupes superposés et feuilles disjointes du supérieur privé."""

from collections import defaultdict
from dataclasses import dataclass
from math import ceil


@dataclass(frozen=True)
class Activite:
    famille: str
    type: str
    salle: str
    regime: str
    campus: int
    cours: int
    directs: tuple
    groupes: tuple
    feuilles: tuple
    effectif: int


def repartir(total, nombre, rng):
    """Répartit exactement un effectif en groupes positifs de poids inégaux."""
    poids = [rng.uniform(0.55, 1.45) for _ in range(nombre)]
    quotas = [(total - nombre) * p / sum(poids) for p in poids]
    tailles = [int(q) + 1 for q in quotas]
    restants = total - sum(tailles)
    for i in sorted(range(nombre), key=lambda i: quotas[i] % 1, reverse=True)[:restants]:
        tailles[i] += 1
    return tailles


def structure(students, parametres, rng):
    """Compile les intersections de chaque TD avec deux groupes de langue."""
    groupes, feuilles, promotions = {}, {}, []
    n_campus = parametres["campus"]
    n_continue = round(students * parametres["part_continue"])
    continue_par_site = repartir(n_continue, n_campus, rng)
    initiale = students - n_continue
    n_initiale = max(2 * n_campus, ceil(initiale / parametres["taille_promotion"]))
    effectifs = repartir(initiale, n_initiale, rng)

    def groupe(membres):
        gid = len(groupes) + 1
        groupes[gid] = tuple(membres)
        return gid

    for numero, effectif in enumerate(effectifs + continue_par_site):
        continu = numero >= n_initiale
        index = numero // n_campus
        campus = 1 + ((numero - n_initiale) if continu else numero % n_campus)
        regime = "continue" if continu else "initiale"
        salles_td, langues = [], [[], []]
        taille = parametres["taille_feuille"]
        portions = ceil(effectif / (2 * taille))
        for i in range(portions):
            taille_td = effectif // portions + (i < effectif % portions)
            gauche = min(taille_td - 1, max(1, round(taille_td * parametres["dualite_langue"])))
            td = []
            for j, n in enumerate((gauche, taille_td - gauche)):
                if not n:
                    continue
                gid = len(groupes) + 1
                feuilles[gid] = n
                td.append(groupe([gid]))
                langues[j].append(gid)
            salles_td.append(groupe(td))

        membres = [f for td in salles_td for f in groupes[td]]
        promotions.append(dict(id=groupe(membres), effectif=effectif, campus=campus, regime=regime,
                               filiere=(index % parametres["filieres"]) + 1,
                               niveau=(index // 2 % parametres["niveaux"]) + 1,
                               td=salles_td, langues=[groupe(m) for m in langues if m]))
    return groupes, feuilles, promotions


def activites(groupes, effectifs, promotions):
    """Associe à chaque activité la fermeture hiérarchique et son effectif."""
    par_campus, catalogue, ids_cours = defaultdict(list), [], {}
    # Deux groupes qui se recoupent (TD et langue) ne sont pas forcément parents.
    ensembles = {gid: set(membres) for gid, membres in groupes.items()}
    par_feuille = defaultdict(set)
    for gid, membres in groupes.items():
        for f in membres:
            par_feuille[f].add(gid)
    lies = {
        gid: {g for f in ensemble for g in par_feuille[f]
              if ensembles[g] <= ensemble or ensemble <= ensembles[g]}
        for gid, ensemble in ensembles.items()
    }

    def ajouter(famille, type_cours, salle, promo, directs, cle):
        membres = sorted({f for g in directs for f in groupes[g]})
        cours = ids_cours.setdefault(cle, len(ids_cours) + 1)
        # Les ateliers et cours à temps aménagé peuvent utiliser les deux grilles.
        regime = "continue" if famille == "continue" else None
        catalogue.append(Activite(famille, type_cours, salle, regime, promo["campus"],
                                  cours, tuple(directs), tuple(sorted({g for d in directs for g in lies[d]})),
                                  tuple(membres), sum(effectifs[f] for f in membres)))

    for promo in promotions:
        gid = promo["id"]
        continu = promo["regime"] == "continue"
        if not continu:
            par_campus[promo["campus"], promo["niveau"]].append(promo)
        ajouter("continue" if continu else "cm", "CM", "amphi", promo, [gid], ("module", gid))
        for td in promo["td"]:
            ajouter("td", "TD", "salle", promo, [td], ("module", gid))
        for f in groupes[gid]:
            ajouter("tp", "TP", "labo", promo, [f], ("module", gid))
        for g in promo["langues"]:
            ajouter("langue", "TD", "salle", promo, [g], ("langue", g))
    for liste in par_campus.values():
        for a, b in zip(liste[::2], liste[1::2]):
            ajouter("tronc", "CM", "amphi", a, [a["id"], b["id"]], ("tronc", a["id"]))
    return catalogue
