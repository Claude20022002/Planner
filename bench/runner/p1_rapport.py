"""Apparie les passages de P1 et rend chaque critère du verdict CX-35."""

import argparse
from collections import defaultdict
from fractions import Fraction
import json
from pathlib import Path
from statistics import median

from bench.adapters.records import read_json, write_json
from bench.analysis.starts import family
from bench.runner.e6_rapport import evaluer
from bench.runner.m0 import partie


def non_fiable(ligne):
    """Détecte une faute nouvelle ou un résultat invalide, y compris en cas de relais."""
    r = ligne["run_record"]
    violations = r.get("hard_violations") or {}
    return bool(ligne.get("fautes_nouvelles") or violations.get("c02_unknown_reference")
                or r.get("invalid") or ligne["verdict"] == "invalide"
                and (r.get("status") == "feasible" or r.get("status_claimed") == "feasible"))


def charger(dossiers):
    """Contrôle les manifestes et rattache chaque passage à sa partie de la grille."""
    lignes, env, parties = [], None, set()
    for dossier in dossiers:
        manifeste = read_json(dossier / "environnement.json")
        indice = manifeste.pop("partie")
        if indice in parties or (parties and any(i[-1] != indice[-1] for i in parties)):
            raise ValueError(f"Partie en double ou découpage différent dans {dossier}.")
        if indice not in ("1/1", "1/2", "2/2") or (env is not None and manifeste != env):
            raise ValueError(f"Partie ou manifeste incohérent dans {dossier}.")
        env = manifeste
        parties.add(indice)
        cas = {tuple(c) for c in partie(env["cas"], indice)}
        with (dossier / "passages.jsonl").open(encoding="utf-8") as source:
            for texte in source:
                ligne = json.loads(texte)
                if tuple(ligne["cas"]) not in cas:
                    raise ValueError(f"Passage hors de sa partie dans {dossier}.")
                lignes.append(ligne)
    if env is None:
        raise ValueError("Aucun dossier de passages.")
    return lignes, env


def grouper(lignes, env):
    """Vérifie la grille, les bras, le budget et leurs empreintes avant l'appariement."""
    from bench.runner import p1

    jeu = env["jeu"]
    grille = p1.grille(jeu, recette=env["recette"])
    if list(map(tuple, env["cas"])) != grille:
        raise ValueError("Grille du manifeste hors protocole.")
    groupes, identifiants = defaultdict(dict), set()
    for ligne in lignes:
        r, cas, bras = ligne["run_record"], tuple(ligne["cas"]), ligne["bras"]
        if ligne.get("execution_invalide"):
            raise ValueError(ligne["execution_invalide"])
        if (p1.RECHERCHES.get(bras) != ligne["recherches"] or bras not in p1.RECHERCHES
                or bras in groupes[cas] or r["run_id"] in identifiants):
            raise ValueError(f"Bras incohérent ou passage en double pour {cas}.")
        identite = (f"{r['scenario']}-{r['tension']}", r["seed"], r["profile"], ligne["variante"], ligne["repetition"])
        if identite != cas:
            raise ValueError(f"Identité du passage incohérente pour {cas}.")
        if (r["host_id"], r["git_sha"], r["campaign"], r["image_digest"], r["threads"], r["time_limit"], r["solver"]) != (
            env["hote"], env["revision"], jeu, env["image"], 1, 5 if env["recette"] else 60, "planner-noyau"
        ):
            raise ValueError(f"Provenance ou budget incohérent pour {cas}.")
        if ligne["verdict"] == "resolu" and (
            r["status"] != "feasible" or r["objective"] is None or r["t_total"] is None or r["oom"]
        ):
            raise ValueError(f"Résultat résolu incohérent pour {cas}.")
        groupes[cas][bras] = ligne
        identifiants.add(r["run_id"])
    if groupes.keys() != set(grille) or any(groupe.keys() != p1.RECHERCHES.keys() for groupe in groupes.values()):
        raise ValueError("Grille incomplète ou passage hors grille.")
    paires = [(groupes[c][p1.APRES], groupes[c][p1.AVANT]) for c in grille]
    for apres, avant in paires:
        empreinte = avant["run_record"]["instance_hash"]
        if not empreinte or apres["run_record"]["instance_hash"] != empreinte:
            raise ValueError(f"Empreinte absente ou différente pour {avant['cas']}.")
    return paires


def wilcoxon(differences):
    """Teste les rangs signés des écarts de coût dans les deux directions."""
    if not any(differences):
        return 1.0
    from scipy.stats import wilcoxon as rangs_signes

    return float(rangs_signes(differences, alternative="two-sided").pvalue)


def rapport(lignes, env):
    """Compare après et avant en appliquant les sept seuils E6 et les quatre seuils P1."""
    from bench.runner import p1

    fautes = [l["run_record"]["run_id"] for l in lignes if non_fiable(l)]
    if fautes:
        return dict(verdict="NON FIABLE", passages=fautes)
    paires = grouper(lignes, env)
    details = evaluer(paires, par_variante=True)
    criteres = details["criteres"]
    pic = details["noyau"]["pic_mio"]
    criteres["memoire"] = criteres["memoire"] and pic < p1.LIMITE_MIO
    par_variante, par_famille = defaultdict(list), defaultdict(list)
    ratios, differences = [], []
    for apres, avant in paires:
        scenario, _, _, variante, _ = avant["cas"]
        par_variante[variante].append((apres, avant))
        valeurs = par_famille[(family(scenario), scenario)]
        if apres["verdict"] == avant["verdict"] == "resolu":
            a, b = (l["run_record"]["objective"] for l in (apres, avant))
            ratio = Fraction(a + 1) / Fraction(b + 1)
            valeurs.append(ratio)
            ratios.append(ratio)
            differences.append(a - b)
    completude = {v or "sans_epinglage": evaluer(p, par_variante=True)["criteres"]["completude"]
                  for v, p in par_variante.items()}
    criteres["completude"] &= all(completude.values())
    familles = {scenario: median(v) if v else None for (_, scenario), v in sorted(par_famille.items())}
    med = median(ratios) if ratios else None
    p = wilcoxon(differences)
    premier_a, premier_b = (details[k]["t_premier_median"] for k in ("noyau", "timefold"))
    criteres.update(
        mediane=med is not None and med <= Fraction(97, 100),
        wilcoxon=p < 0.01,
        familles=all(m is not None and m <= Fraction(102, 100) for m in familles.values()),
        premiere_solution=(premier_a is not None and premier_b is not None
                           and Fraction(str(premier_a)) <= Fraction(11, 10) * Fraction(str(premier_b))),
    )
    favorable = all(criteres.values()) and not env["recette"]
    return dict(verdict="FAVORABLE" if favorable else "NON FAVORABLE", criteres=criteres, recette=env["recette"],
                prediction=env["prediction"], paires=len(paires), paires_resolues=len(ratios),
                mediane=float(med) if med is not None else None, p_wilcoxon=p,
                familles={c: float(m) if m is not None else None for c, m in familles.items()},
                completude_par_variante=completude,
                e6=dict(avant=details["timefold"], apres=details["noyau"], niveaux_ok=details["niveaux_ok"],
                        ratio_meme_niveau=details["ratio_cout_median"]))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dossiers", nargs="+", type=Path)
    parser.add_argument("--sortie", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.sortie.exists():
            raise ValueError(f"La sortie existe déjà ({args.sortie}).")
        lignes, env = charger(args.dossiers)
        resultat = rapport(lignes, env)
        write_json(args.sortie, resultat)
        print(resultat["verdict"])
        return int(resultat["verdict"] != "FAVORABLE")
    except (ValueError, KeyError, OSError, TypeError, ImportError) as erreur:
        parser.error(str(erreur))


if __name__ == "__main__":
    raise SystemExit(main())
