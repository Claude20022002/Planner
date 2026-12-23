"""Rejoue les traces CX-36 et applique les critères fixés avant la mesure."""

import argparse
from collections import defaultdict
from fractions import Fraction
import json
from pathlib import Path
from statistics import median

from bench.adapters.records import read_json, write_json
from bench.analysis.starts import family
from bench.runner.e6_rapport import evaluer

PIRE_FAMILLE = Fraction(102, 100)  # question 8 de MOT-14, visée le 23 déc. : aucune famille au-dessus


def non_fiable(ligne):
    """Signale une faute nouvelle ou un témoin invalide annoncé faisable, même en relais."""
    r = ligne["run_record"]
    violations = r.get("hard_violations") or {}
    annonce = r.get("status_claimed") or ""
    return bool(ligne.get("fautes_nouvelles", 0) or violations.get("c02_unknown_reference", 0)
                or r.get("invalid")
                or ligne["verdict"] == "invalide" and (r.get("status") == "feasible" or annonce == "feasible"))


def charger(dossiers):
    lignes, env = [], None
    for dossier in dossiers:
        manifeste = read_json(dossier / "environnement.json")
        manifeste.pop("partie")
        if env is not None and manifeste != env:
            raise ValueError(f"Manifeste différent dans {dossier}.")
        env = manifeste
        lignes.extend(json.loads(ligne) for ligne in (dossier / "passages.jsonl").read_text(encoding="utf-8").splitlines())
    if env is None:
        raise ValueError("Aucun dossier de passages.")
    return lignes, env


def grouper(lignes, env):
    """Vérifie la grille complète, la provenance et les empreintes avant d'apparier."""
    from bench.runner import p3

    jeu = env["jeu"]
    cas = [tuple(c) for c in env["cas"]]
    graines = sorted({c[1] for c in cas}) if jeu == p3.CALIBRAGE else None
    grille = p3.grille(jeu, graines, env["recette"])
    if set(cas) != set(grille) or len(cas) != len(grille):
        raise ValueError("Grille du manifeste hors protocole.")
    bras = set(p3.bras(jeu, 0))
    groupes, empreintes, identifiants = defaultdict(dict), {}, set()
    for ligne in lignes:
        r, identite, arm = ligne["run_record"], tuple(ligne["cas"]), ligne["bras"]
        if ligne.get("execution_invalide"):
            raise ValueError(ligne["execution_invalide"])
        if arm not in bras or arm in groupes[identite] or r["run_id"] in identifiants:
            raise ValueError(f"Passage en double ou bras inconnu : {identite}, {arm}.")
        if (r["seed"], r["profile"], ligne["variante"], ligne["repetition"]) != identite[1:]:
            raise ValueError(f"Identité du passage incohérente : {identite}.")
        if (r["host_id"], r["git_sha"], r["campaign"], r["image_digest"], r["threads"], r["time_limit"]) != (
            env["hote"], env["revision"], jeu, env["image"], 1, 5 if env["recette"] else 60
        ):
            raise ValueError(f"Provenance ou budget incohérent : {identite}.")
        empreinte = r["instance_hash"]
        if not empreinte or empreintes.setdefault(identite[:-1], empreinte) != empreinte:
            raise ValueError(f"Empreinte absente ou différente : {identite}.")
        if ligne["verdict"] == "resolu" and (
            r["status"] != "feasible" or r["objective"] is None or r["t_total"] is None or r["oom"]
        ):
            raise ValueError(f"Résultat résolu incohérent : {identite}.")
        groupes[identite][arm] = ligne
        identifiants.add(r["run_id"])
    if groupes.keys() != set(grille) or any(groupe.keys() != bras for groupe in groupes.values()):
        raise ValueError("Grille incomplète ou passage hors grille.")
    return groupes


def rapports_cout(groupes, bras):
    stats = {}
    for arm in bras:
        ratios = [ratio(groupe[arm], groupe["avant"]) for groupe in groupes]
        ratios = [r for r in ratios if r is not None]
        stats[arm] = dict(paires=len(ratios), mediane=float(median(ratios)) if ratios else None)
    return stats


def ratio(apres, avant):
    if apres["verdict"] == avant["verdict"] == "resolu":
        a, b = (ligne["run_record"]["objective"] for ligne in (apres, avant))
        return Fraction(a + 1) / Fraction(b + 1)
    return None


def familles(resolues, ratios):
    """Médiane appariée par famille d'instances (synthétiques, supérieur privé, ITC-2007)."""
    groupes = defaultdict(list)
    for (apres, _), r in zip(resolues, ratios):
        groupes[family(apres["cas"][0])].append(r)
    return {nom: median(valeurs) for nom, valeurs in sorted(groupes.items())}


def calibrer(groupes, recette):
    from bench.runner.p3 import REGLES

    comparables = [groupe for groupe in groupes if all(l["verdict"] == "resolu" for l in groupe.values())]
    if not comparables:
        raise ValueError("Aucune instance résolue par tous les réglages du calibrage.")
    stats = rapports_cout(comparables, REGLES)
    minimum = min(v["mediane"] for v in stats.values())
    premiers = [arm for arm, v in stats.items() if v["mediane"] == minimum]
    reglage = REGLES[premiers[0]] if len(premiers) == 1 else None
    return dict(verdict="CALIBRAGE", recette=recette, reglage=reglage,
                ex_aequo=premiers if reglage is None else [], medianes=stats, exclus=len(groupes) - len(comparables))


def wilcoxon(differences):
    """Test bilatéral des rangs signés, sur les différences de coûts entiers."""
    if not any(differences):
        return 1.0
    from scipy.stats import wilcoxon as rangs_signes

    return float(rangs_signes(differences, alternative="two-sided").pvalue)


def rapport(lignes, env):
    """Évalue les sept critères E6, les trois critères P3 et la fiabilité."""
    from bench.runner import p3

    fautes = [l["run_record"]["run_id"] for l in lignes if non_fiable(l)]
    if fautes:
        return dict(verdict="NON FIABLE", passages=fautes)
    groupes = list(grouper(lignes, env).values())
    if env["jeu"] == p3.CALIBRAGE:
        return calibrer(groupes, env["recette"])
    if env["jeu"] == p3.ABLATIONS:
        return dict(verdict="ABLATIONS", ratios=rapports_cout(groupes, ("F2", "F4", "F2,F4")))
    paires = [(g["apres"], g["avant"]) for g in groupes]
    details = evaluer(paires, par_variante=True)
    criteres = details["criteres"].copy()
    pic = details["noyau"]["pic_mio"]
    criteres["memoire"] = bool(criteres["memoire"] and pic < 640)
    pertes = [avant["cas"] for apres, avant in paires
              if avant["verdict"] == "resolu" and apres["verdict"] != "resolu"]
    resolues = [(a, b) for a, b in paires if a["verdict"] == b["verdict"] == "resolu"]
    ratios = [ratio(a, b) for a, b in resolues]
    med = median(ratios) if ratios else None
    p = wilcoxon([a["run_record"]["objective"] - b["run_record"]["objective"] for a, b in resolues])
    par_famille = familles(resolues, ratios)
    criteres.update(mediane=med is not None and med <= Fraction(95, 100),
                    wilcoxon=p < 0.01, aucune_perte_faisabilite=not pertes,
                    familles=all(m <= PIRE_FAMILLE for m in par_famille.values()))
    return dict(verdict="FAVORABLE" if all(criteres.values()) and not env["recette"] else "NON FAVORABLE",
                criteres=criteres, mediane=float(med) if med is not None else None, p_wilcoxon=p,
                familles={nom: float(m) for nom, m in par_famille.items()},
                pertes=pertes, e6=dict(avant=details["timefold"], apres=details["noyau"],
                                       niveaux_ok=details["niveaux_ok"],
                                       ratio_meme_niveau=details["ratio_cout_median"]))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dossiers", nargs="+", type=Path)
    parser.add_argument("--sortie", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.sortie.exists():
            raise ValueError(f"La sortie existe déjà : {args.sortie}.")
        lignes, env = charger(args.dossiers)
        resultat = rapport(lignes, env)
        write_json(args.sortie, resultat)
        print(resultat["verdict"])
        return int(resultat["verdict"] in ("NON FIABLE", "NON FAVORABLE"))
    except (ValueError, KeyError, OSError) as erreur:
        parser.error(str(erreur))


if __name__ == "__main__":
    raise SystemExit(main())
