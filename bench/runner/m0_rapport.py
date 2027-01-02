"""Rapport de M0 (MOT-14, CX-34), sans seuil : `python -m bench.runner.m0_rapport DOSSIER`.

Coûts comparés en (C + 1), à niveau moyen égal, comme les critères d'E6. Seuls les passages `feasible` comptent ;
les autres sont dénombrés à part.
"""

from collections import defaultdict
from itertools import permutations
import json
from pathlib import Path
from statistics import fmean, median, pstdev
import sys


def quartiles(valeurs):
    v = sorted(valeurs)
    if not v:
        return None
    rang = lambda q: v[min(len(v) - 1, int(q * (len(v) - 1) + 0.5))]  # noqa: E731
    return dict(n=len(v), q25=round(rang(0.25), 4), mediane=round(median(v), 4), q75=round(rang(0.75), 4),
                q90=round(rang(0.9), 4), max=round(v[-1], 4))


def lire(dossier, experience):
    lignes = []
    for chemin in sorted(Path(dossier).glob(f"passages-{experience}-*.jsonl")):
        lignes += [json.loads(l) for l in chemin.read_text(encoding="utf-8").splitlines() if l.strip()]
    return lignes


def cle(ligne):
    return ligne["scenario"], ligne["graine"], ligne["profil"], ligne["variante"]


def meilleur_de(couts, k):
    """Rapport attendu du meilleur de k graines au coût d'une graine seule, sur toutes les combinaisons."""
    return fmean((min(groupe) + 1) / (groupe[0] + 1) for groupe in permutations(couts, k))


def graines(lignes):
    par = defaultdict(list)
    for l in lignes:
        par[cle(l)].append(l)
    echecs = sum(1 for l in lignes if l["status"] != "feasible")
    cv, ecart, gain2, gain3, familles = [], [], [], [], defaultdict(list)
    for k, groupe in par.items():
        ok = [l for l in groupe if l["status"] == "feasible"]
        if len(ok) < 2 or len({l["medium"] for l in ok}) != 1:
            continue
        couts = [l["objective"] for l in ok]
        decales = [c + 1 for c in couts]
        cv.append(pstdev(decales) / fmean(decales))
        ecart.append((max(decales) - min(decales)) / min(decales))
        gain2.append(meilleur_de(couts, 2))
        if len(couts) >= 3:
            gain3.append(meilleur_de(couts, 3))
        familles[k[0]].append(gain2[-1])
    return dict(instances=len(par), passages=len(lignes), non_resolus=echecs,
                coefficient_de_variation=quartiles(cv), ecart_relatif=quartiles(ecart),
                meilleur_de_2=quartiles(gain2), meilleur_de_3=quartiles(gain3),
                meilleur_de_2_par_scenario={f: quartiles(v) for f, v in sorted(familles.items())})


def temps(lignes):
    par = defaultdict(dict)
    for l in lignes:
        if l["status"] == "feasible":
            par[cle(l)][l["budget"]] = l
    budgets = sorted({l["budget"] for l in lignes})
    rapports = {}
    for a, b in zip(budgets, budgets[1:]):
        r = [(p[a]["objective"] + 1) / (p[b]["objective"] + 1) for p in par.values()
             if a in p and b in p and p[a]["medium"] == p[b]["medium"]]
        rapports[f"C({a})/C({b})"] = quartiles(r)
    return dict(passages=len(lignes), non_resolus=sum(1 for l in lignes if l["status"] != "feasible"), rapports=rapports)


def sondage(lignes):
    par = defaultdict(dict)
    for l in lignes:
        par[cle(l)][l["sondage"]] = l
    cadences = sorted({l["sondage"] for l in lignes}, reverse=True)
    lent, rapide = (cadences[0], cadences[-1]) if len(cadences) == 2 else (None, None)
    paires = [p for p in par.values() if lent in p and rapide in p]
    utiles = [p for p in paires if all(p[s]["status"] == "feasible" for s in (lent, rapide))
              and p[lent]["medium"] == p[rapide]["medium"]]
    champ = lambda nom: quartiles([p[lent][nom] / p[rapide][nom] for p in utiles  # noqa: E731
                                   if p[lent].get(nom) and p[rapide].get(nom)])
    verdicts = defaultdict(int)
    for l in lignes:
        verdicts[f"{l['sondage']} s : {l.get('verdict')}"] += 1
    return dict(paires=len(paires), comparables=len(utiles), verdicts=dict(verdicts),
                cout=quartiles([(p[lent]["objective"] + 1) / (p[rapide]["objective"] + 1) for p in utiles]),
                t_best=champ("t_best"), cpu_time=champ("cpu_time"),
                pic_memoire_max=max((l["peak_rss_mb"] or 0 for l in lignes), default=None),
                relais=sum(1 for l in lignes if l.get("utilise") not in (None, "planner-noyau")))


def rapport(dossier):
    dossier = Path(dossier)
    resultat = dict(graines=graines(lire(dossier, "graines")), temps=temps(lire(dossier, "temps")),
                    sondage=sondage(lire(dossier, "sondage")))
    profil = dossier / "profil.json"
    if profil.exists():
        resultat["profil"] = json.loads(profil.read_text(encoding="utf-8"))
    (dossier / "rapport.json").write_text(json.dumps(resultat, ensure_ascii=False, indent=1), encoding="utf-8")
    (dossier / "rapport.md").write_text(markdown(resultat), encoding="utf-8")
    return resultat


def markdown(r):
    lignes = ["# M0 · rapport (sans seuil)", ""]
    g = r["graines"]
    lignes += ["## Graines de recherche", "",
               f"{g['instances']} instances, {g['passages']} passages, {g['non_resolus']} non résolus.", "",
               "| Mesure | n | q25 | médiane | q75 | q90 | max |", "|---|---:|---:|---:|---:|---:|---:|"]
    for nom in ("coefficient_de_variation", "ecart_relatif", "meilleur_de_2", "meilleur_de_3"):
        lignes.append(ligne_quartiles(nom, g[nom]))
    for famille, q in g["meilleur_de_2_par_scenario"].items():
        lignes.append(ligne_quartiles(f"meilleur de 2, {famille}", q))
    lignes += ["", "## Coût du vérificateur selon le temps", "",
               "| Rapport | n | q25 | médiane | q75 | q90 | max |", "|---|---:|---:|---:|---:|---:|---:|"]
    lignes += [ligne_quartiles(nom, q) for nom, q in r["temps"]["rapports"].items()]
    s = r["sondage"]
    lignes += ["", "## Sondage (lent / rapide)", "", f"{s['comparables']} paires comparables sur {s['paires']} ; "
               f"relais : {s['relais']} ; pic mémoire max : {s['pic_memoire_max']} Mio ; verdicts : {s['verdicts']}.", "",
               "| Rapport | n | q25 | médiane | q75 | q90 | max |", "|---|---:|---:|---:|---:|---:|---:|"]
    lignes += [ligne_quartiles(nom, s[nom]) for nom in ("cout", "t_best", "cpu_time")]
    for nom, p in r.get("profil", {}).items():
        lignes += ["", f"## Profil JFR : {nom} ({p['lecons']} leçons, {p['echantillons']} échantillons)", "",
                   "| Méthode (incluse) | % |", "|---|---:|"]
        lignes += [f"| {m} | {v} |" for m, v in p["incluses_pct"].items()]
        lignes += ["", "| Méthode (propre) | % |", "|---|---:|"] + [f"| {m} | {v} |" for m, v in p["propres_pct"][:10]]
    return "\n".join(lignes) + "\n"


def ligne_quartiles(nom, q):
    if not q:
        return f"| {nom} | 0 | | | | | |"
    return f"| {nom} | {q['n']} | {q['q25']} | {q['mediane']} | {q['q75']} | {q['q90']} | {q['max']} |"


if __name__ == "__main__":
    print(json.dumps(rapport(sys.argv[1]), ensure_ascii=False, indent=1)[:4000])
