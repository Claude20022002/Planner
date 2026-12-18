"""Agrège les semaines par répétition, puis calcule les médianes par moteur."""

from collections import Counter, defaultdict
from statistics import median


def reduire(valeurs, operation, *, absentes_zero):
    """Réduit l’arbre de compteurs, en conservant les clés de toutes les semaines."""
    presentes = [v for v in valeurs if v is not None]
    if not presentes:
        return None
    exemple = presentes[0]
    if isinstance(exemple, dict):
        cles = sorted({cle for valeur in presentes for cle in valeur})
        return {cle: reduire([v.get(cle) if v is not None else None for v in valeurs], operation,
                             absentes_zero=absentes_zero) for cle in cles}
    if isinstance(exemple, list):
        return [reduire([v[i] if v is not None else None for v in valeurs], operation,
                        absentes_zero=absentes_zero) for i, _ in enumerate(exemple)]
    return operation([0 if v is None else v for v in valeurs] if absentes_zero else presentes)


def taux(numerateur, denominateur):
    return numerateur / denominateur if denominateur else None


def bilan(lignes):
    """Conserve les verdicts, en attribuant les mesures aux témoins du moteur demandé."""
    mesures = [ligne["mesures"] for ligne in lignes if ligne["mesures"] is not None and ligne["verdict"] != "relais"]
    resultat = dict(passages=len(lignes), verdicts=dict(Counter(ligne["verdict"] for ligne in lignes)),
                    temoins_attribues=len(mesures), mesures=None, temps=None, taux=None)
    if not mesures:
        return resultat
    cumuls = reduire([{cle: valeur for cle, valeur in mesure.items() if cle != "temps"} for mesure in mesures],
                     sum, absentes_zero=True)
    durees = {cle: [m["temps"][cle] for m in mesures if m["temps"][cle] is not None]
              for cle in mesures[0]["temps"]}
    occupation = cumuls["salles"]
    seances = cumuls["seances_placees"]
    resultat.update(mesures=cumuls,
                    temps={cle: dict(semaines=len(v), moyenne=sum(v) / len(v) if v else None)
                           for cle, v in durees.items()},
                    taux=dict(occupation=taux(*occupation["occupation"]),
                              seances_placees=taux(*seances["total"]),
                              seances_par_feuille={k: taux(*part) for k, part in seances["feuilles"].items()}))
    return resultat


def agreger(comparaisons):
    """Aligne les répétitions et rend visibles les effectifs derrière les médianes."""
    par_moteur = defaultdict(lambda: defaultdict(list))
    for ligne in comparaisons:
        par_moteur[ligne["moteur"]][ligne["repetition"]].append(ligne)
    resultat = {}
    for moteur, groupes in par_moteur.items():
        repetitions = {str(n): bilan(lignes) for n, lignes in sorted(groupes.items())}
        valeurs = list(repetitions.values())
        medianes = {
            cle: reduire([r[cle] for r in valeurs], median, absentes_zero=cle == "verdicts")
            for cle in valeurs[0]
        }
        temoins = [r["mesures"] for r in valeurs if r["mesures"] is not None]
        medianes["mesures"] = reduire(temoins, median, absentes_zero=True)
        resultat[moteur] = dict(repetitions=repetitions, medianes=medianes)
    return resultat
