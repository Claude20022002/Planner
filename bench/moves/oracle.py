"""Compare les verdicts locaux au recalcul indépendant sur des positions tirées."""

from collections import Counter, defaultdict

from bench.verifier import verify

from bench.kernel.deplacements import Verdict

COULEURS = ("rouge", "vert", "orange")
MINIMUM_NON_ROUGE = 200


def solution_avec(depart, placements):
    """Recompose le format du vérificateur à partir des placements courants."""
    solution = {cle: valeur for cle, valeur in depart.items() if cle not in ("overcapacity", "assignments")}
    return dict(solution, assignments=[dict(lesson_id=l, slot_id=c, room_id=s) for l, (c, s) in placements.items()])


def verdict_oracle(avant, apres):
    """Interprète la hausse de chaque compteur et la perte de vœux préférés."""
    def aggravees(niveau):
        return {code for code, valeur in apres[niveau].items()
                if (valeur < avant[niveau][code] if code == "s06_preferred" else valeur > avant[niveau][code])}

    dures = aggravees("hard")
    regles = tuple(sorted(dures | aggravees("medium") | aggravees("soft")))
    return Verdict("rouge" if dures else "orange" if regles else "vert", regles)


def verifier_positions(instance, depart, placements, lecon, positions):
    """Vérifie la couleur et la liste exacte des règles de chaque position tirée."""
    avant = verify(instance, solution_avec(depart, placements))
    if not avant["feasible"]:
        raise AssertionError("Le planning courant a perdu sa faisabilité.")
    for position, verdict in positions.items():
        apres = verify(instance, solution_avec(depart, placements | {lecon: position}))
        attendu = verdict_oracle(avant, apres)
        if verdict != attendu:
            raise AssertionError(f"{instance['instance_id']}, séance {lecon}, position {position} : "
                                 f"noyau {verdict}, vérificateur {attendu}.")


class OracleStratifie:
    """Garde un tirage uniforme par couleur parmi toutes les grilles de la recette."""

    def __init__(self, nombre, hasard):
        self.nombre = nombre
        self.hasard = hasard
        self.disponibles = Counter(dict.fromkeys(COULEURS, 0))
        self.reservoirs = {couleur: [] for couleur in COULEURS}

    def relever(self, indice, instance, depart, placements, lecon, grille):
        """Mémorise le planning avant le geste pour les positions retenues."""
        if not self.nombre:
            return
        contexte = indice, instance, depart, placements.copy(), lecon
        for position, verdict in grille.items():
            couleur = verdict.couleur
            reservoir = self.reservoirs[couleur]
            self.disponibles[couleur] += 1
            vues = self.disponibles[couleur]
            if vues <= self.nombre:
                reservoir.append((contexte, position, verdict))
            else:
                rang = self.hasard.randrange(vues)
                if rang < self.nombre:
                    reservoir[rang] = contexte, position, verdict

    def _quotas(self):
        minimum = min(MINIMUM_NON_ROUGE, self.nombre // 2)
        quotas = dict(rouge=0, vert=min(minimum, self.disponibles["vert"]),
                      orange=min(minimum, self.disponibles["orange"]))
        reste = self.nombre - sum(quotas.values())
        for couleur in COULEURS:
            ajout = min(reste, self.disponibles[couleur] - quotas[couleur])
            quotas[couleur] += ajout
            reste -= ajout
        return quotas

    def verifier(self):
        """Vérifie le tirage par grille et rend les nombres réellement vérifiés."""
        contextes = {}
        grilles = defaultdict(dict)
        par_geste = defaultdict(Counter)
        for couleur, quota in self._quotas().items():
            for contexte, position, verdict in self.hasard.sample(self.reservoirs[couleur], quota):
                indice, *_ = contexte
                contextes[indice] = contexte
                grilles[indice][position] = verdict
                par_geste[indice][couleur] += 1
        for indice, (_, instance, depart, placements, lecon) in contextes.items():
            verifier_positions(instance, depart, placements, lecon, grilles[indice])
        return par_geste
