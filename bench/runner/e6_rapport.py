"""Rejoue le verdict du protocole E6 à partir des traces brutes."""

import argparse
from collections import Counter, defaultdict
from fractions import Fraction
import json
from math import ceil
from pathlib import Path
import re
from statistics import median

from bench.adapters.records import read_json, write_json
from bench.generator.specs import PROFILS_REGLES
from bench.runner.e6 import ITC, JEUX, MOTEURS, anomalie, instance_de, paires

NOYAU, TIMEFOLD = MOTEURS["noyau"], MOTEURS["timefold"]
JEUX_PAR_CAMPAGNE = {campagne: jeu for jeu, campagne in JEUX.items()}
VERDICTS = ("resolu", "partiel", "unknown", "invalide", "relais", "timeout", "oom", "erreur", "incident_http")


def cle(ligne):
    """Identifie la paire prévue dans la grille, indépendamment de l'empreinte mesurée."""
    r = ligne["run_record"]
    scenario = r["scenario"] if r["campaign"] == JEUX["itc2007"] else f"{r['scenario']}-{r['tension']}"
    return scenario, r["seed"], r["profile"], ligne["variante"], ligne["repetition"]


def apparier(lignes, environnement):
    """Contrôle la grille, les réglages, la provenance et les paires sans écarter les échecs métier."""
    erreurs, groupes, empreintes, identifiants = [], defaultdict(dict), {}, set()
    campagne = environnement.get("campagne", "e6")
    recette = campagne == "e6-recette"
    grille = list(paires(recette, JEUX_PAR_CAMPAGNE.get(campagne, "developpement")))
    attendus = {(c.spec, c.seed, c.profile, c.variant, c.repeat, c.solver): c.key() for p in grille for c in p}
    attendues = {k[:-1] for k in attendus}
    image, hote, revision = (environnement[k] for k in ("image", "host_id", "git_sha"))
    if not all((image, hote, revision)):
        erreurs.append("Image, hôte ou révision absente du manifeste.")
    if campagne not in JEUX_PAR_CAMPAGNE and not recette:
        erreurs.append(f"Campagne inconnue : {campagne}.")
    if environnement.get("git_dirty") and not recette:
        erreurs.append("Le banc diffère de la révision gelée.")
    if environnement.get("calculs") != 2 * len(attendues) or len(lignes) != 2 * len(attendues):
        erreurs.append(f"Nombre de passages incorrect : {len(lignes)} lus, {2 * len(attendues)} attendus.")
    if campagne == JEUX["itc2007"]:
        sources = environnement.get("sources_itc", {})
        if sources.keys() != set(ITC) or any(not re.fullmatch(r"[a-f0-9]{64}", h) for h in sources.values()):
            erreurs.append("Manifeste des empreintes ITC absent ou incomplet.")

    demandes = {solveur: moteur for moteur, solveur in MOTEURS.items()}
    for ligne in lignes:
        r, identite = ligne["run_record"], cle(ligne)
        identifiant, solveur = r["run_id"], r["solver"]
        if identifiant in identifiants or solveur in groupes[identite]:
            erreurs.append(f"{identifiant} : passage en double.")
        identifiants.add(identifiant)
        groupes[identite][solveur] = ligne
        if attendus.get((*identite, solveur)) != identifiant:
            erreurs.append(f"{identifiant} : cellule hors grille.")
            continue
        if r["time_limit"] != (5 if recette else 60) or r["threads"] != 1:
            erreurs.append(f"{identifiant} : budget demandé ou nombre de fils hors protocole.")
        if (r["host_id"], r["git_sha"], r["campaign"]) != (hote, revision, campagne):
            erreurs.append(f"{identifiant} : hôte, révision ou campagne différents du manifeste.")
        cause = ligne.get("execution_invalide") or anomalie(r, ligne, demandes[solveur], image)
        if cause:
            erreurs.append(f"{identifiant} : {cause}.")
        empreinte = r["instance_hash"]
        if not empreinte or empreintes.setdefault(identite[:-1], empreinte) != empreinte:
            erreurs.append(f"{identifiant} : empreinte absente ou différente pour une même instance.")
        verdict = ligne["verdict"]
        utilise = (ligne["moteur"] or {}).get("utilise") if isinstance(ligne["moteur"], dict) else None
        if verdict not in VERDICTS or (verdict == "relais") != (solveur == NOYAU and utilise == "timefold"):
            erreurs.append(f"{identifiant} : verdict ou provenance incohérents.")
        if verdict == "resolu" and (r["t_total"] is None or r["objective"] is None or r["status"] != "feasible"
                                    or ligne.get("arret_externe") or r["oom"] or utilise is None):
            erreurs.append(f"{identifiant} : données manquantes ou incohérentes pour un passage résolu.")
    manquantes = attendues - groupes.keys()
    incompletes = len(manquantes) + sum(g.keys() != demandes.keys() for g in groupes.values())
    if incompletes:
        erreurs.append(f"{incompletes} paires absentes ou incomplètes.")
    return [(g[NOYAU], g[TIMEFOLD]) for g in groupes.values() if g.keys() == demandes.keys()], erreurs


def utilisable(ligne):
    """Reconnaît un témoin valide qui place une séance libre dans le cas partiel."""
    r = ligne["run_record"]
    if ligne["verdict"] in ("relais", "invalide", "oom", "erreur", "incident_http"):
        return False
    if r["status"] == "feasible":
        return True
    if ligne.get("cout_partiel") is None:
        return False
    libres = ligne.get("seances_libres_placees")
    if libres is None:
        raise ValueError(f"{r['run_id']} : nombre de séances libres placées absent pour ce partiel.")
    return libres > 0


def par10(ligne):
    """Impute 600 secondes à tout résultat autre que résolu."""
    return ligne["run_record"]["t_total"] if ligne["verdict"] == "resolu" else 600


def stats(lignes):
    """Effectifs et statistiques de temps, de mémoire et de fautes par moteur."""
    r = [l["run_record"] for l in lignes]
    verdicts = Counter(l["verdict"] for l in lignes)
    temps = sorted(v["t_total"] for v in r if v["t_total"] is not None)
    penalises = sorted(map(par10, lignes))
    premier = [v["t_first"] for v in r if v["t_first"] is not None]
    heritees = Counter()
    for v in r:
        heritees.update(v.get("inherited_violations", {}))
    return dict(
        passages=len(r), verdicts=dict(verdicts), taux={v: n / len(r) for v, n in verdicts.items()},
        t_total_median=median(temps) if temps else None,
        t_total_p95=temps[ceil(0.95 * len(temps)) - 1] if temps else None,
        par10_median=median(penalises), par10_p95=penalises[ceil(0.95 * len(penalises)) - 1],
        t_premier_median=median(premier) if premier else None, t_premier_effectif=len(premier),
        pic_mio=max((v["peak_rss_mb"] for v in r if v["peak_rss_mb"] is not None), default=None),
        oom=sum(v["oom"] for v in r), fautes_heritees={c: n for c, n in heritees.items() if n},
    )


def evaluer(paires_completes, *, par_variante=False):
    """Calcule les sept critères et les valeurs observées dans une strate."""
    noyau, timefold = zip(*paires_completes)
    n, t = stats(noyau), stats(timefold)
    n_resolus = Fraction(n["verdicts"].get("resolu", 0), len(noyau))
    t_resolus = Fraction(t["verdicts"].get("resolu", 0), len(timefold))
    temoins_timefold = [a for a, b in paires_completes if utilisable(b)]
    inutilisables = sum(not utilisable(a) for a in temoins_timefold)
    nouvelles = sum(a.get("fautes_nouvelles", 0) for a in noyau)
    c02 = sum(a["run_record"]["hard_violations"].get("c02_unknown_reference", 0) for a in noyau)
    erreurs_temoin = sum(bool(a["run_record"]["error"]) for a in noyau if a["verdict"] == "invalide")
    couts, ratios = [], []
    for a, b in paires_completes:
        if a["verdict"] == b["verdict"] == "resolu":
            ra, rb = a["run_record"], b["run_record"]
            ma, mb = (sum(r["medium_penalties"].values()) for r in (ra, rb))
            ca, cb = ra["objective"], rb["objective"]
            couts.append([ma, mb, ca, cb])
            if ma == mb:
                ratios.append(Fraction(ca + 1) / Fraction(cb + 1))
    niveaux_ok = Fraction(sum(ma <= mb for ma, mb, _, _ in couts), len(couts)) if couts else None
    ratio_cout = median(ratios) if ratios else None
    qualite = None
    if niveaux_ok is not None and niveaux_ok < Fraction(95, 100):
        qualite = False
    elif ratio_cout is not None:
        qualite = ratio_cout <= Fraction(11, 10)
    temps_ok = Fraction(str(n["par10_median"])) <= Fraction(11, 10) * Fraction(str(t["par10_median"]))
    criteres = dict(
        completude=n_resolus >= (t_resolus if par_variante else Fraction(95, 100)),
        planning_utilisable=inutilisables == 0,
        fautes_nouvelles=nouvelles == c02 == erreurs_temoin == 0,
        relais=n["verdicts"].get("relais", 0) == 0,
        memoire=n["oom"] == 0 and n["pic_mio"] is not None and n["pic_mio"] < 1024,
        temps=temps_ok, niveau_moyen_et_cout=qualite,
    )
    return dict(criteres=criteres, noyau=n, timefold=t, temoins_timefold=len(temoins_timefold),
                noyau_inutilisables=inutilisables, fautes_nouvelles=nouvelles, c02=c02,
                erreurs_temoin=erreurs_temoin, paires_resolues=len(couts), paires_meme_niveau=len(ratios),
                niveaux_ok=float(niveaux_ok) if niveaux_ok is not None else None,
                ratio_cout_median=float(ratio_cout) if ratio_cout is not None else None,
                couts_apparies=couts)


def cause_invalide(ligne):
    """Rapproche le score dur annoncé des compteurs du vérificateur."""
    r = ligne["run_record"]
    score = re.search(r"(-?\d+)hard\b", r["status_claimed"] or "")
    annonce = int(score[1]) if score else None
    violations = {c: n for c, n in r["hard_violations"].items() if n}
    recompte = sum(violations.values()) if r["hard_violations"] else None
    return dict(passage=r["run_id"], solveur=r["solver"], score_dur_annonce=annonce, fautes_recomptees=recompte,
                accord=-annonce == recompte if annonce is not None and recompte is not None else None,
                violations=violations, fautes_nouvelles=ligne.get("fautes_nouvelles"),
                fautes_heritees=r.get("inherited_violations", {}), non_placees=r.get("n_unplaced"), erreur=r["error"])


def rapport(lignes, environnement):
    """Agrège par profil et variante. Une exécution invalide suspend le verdict global."""
    paires_completes, erreurs = apparier(lignes, environnement)
    profils, variantes = {}, []
    for profil in PROFILS_REGLES:
        strate = [p for p in paires_completes if p[0]["run_record"]["profile"] == profil]
        if not strate:
            continue
        profils[profil] = evaluer(strate)
        for variante in sorted({a["variante"] for a, _ in strate}, key=lambda v: v or ""):
            groupe = [p for p in strate if p[0]["variante"] == variante]
            indicateurs = evaluer(groupe, par_variante=True)
            profils[profil]["criteres"]["completude"] &= indicateurs["criteres"]["completude"]
            variantes.append(dict(profil=profil, variante=variante, **indicateurs))
    seuils = [v for p in profils.values() for v in p["criteres"].values()]
    verdict = "execution_invalide" if erreurs else "echec" if False in seuils else (
        "indetermine" if not seuils or None in seuils else "reussi"
    )
    return dict(verdict=verdict, passages=len(lignes), paires=len(paires_completes), erreurs=erreurs,
                profils=profils, variantes=variantes,
                invalides=[cause_invalide(l) for l in lignes if l["verdict"] == "invalide"],
                partiels=[dict(passage=r["run_id"], **r.get("placed_share", {}), cout=l["cout_partiel"])
                          for l in lignes if l.get("cout_partiel") is not None for r in (l["run_record"],)],
                itc=[dict(passage=l["run_record"]["run_id"], scenario=l["run_record"]["scenario"],
                          profil=l["run_record"]["profile"], solveur=l["run_record"]["solver"], verdict=l["verdict"],
                          **{k: v for k, v in l.items() if k.startswith("itc_") or k == "cout_itc"})
                     for l in lignes if "itc_borne" in l])


def markdown(resultat):
    """Présente les verdicts, les mesures par strate et les détails d'exécution."""
    lignes = ["# Rapport E6", "", f"Verdict **{resultat['verdict']}**. "
              f"{resultat['passages']} passages et {resultat['paires']} paires.", ""]
    lignes.extend(f"- {erreur}" for erreur in resultat["erreurs"])
    for nom, strate in [*resultat["profils"].items(),
                        *((f"{v['profil']} / {v['variante'] or 'aucune'}", v) for v in resultat["variantes"])]:
        lignes += ["", f"## {nom}", ""]
        libelles = {True: "tenu", False: "échoué", None: "indéterminé"}
        for critere, tenu in strate["criteres"].items():
            lignes.append(f"- {critere.replace('_', ' ')} · {libelles[tenu]}")
        for moteur in ("noyau", "timefold"):
            m = strate[moteur]
            taux = ", ".join(f"{v} {n}/{m['passages']} ({m['taux'][v]:.1%})" for v, n in m["verdicts"].items())
            lignes.append(f"- {moteur} · {taux}, temps brut médian {m['t_total_median']} s, "
                          f"P95 brut {m['t_total_p95']} s, PAR10 médian {m['par10_median']} s, "
                          f"P95 PAR10 {m['par10_p95']} s, première faisable médiane {m['t_premier_median']} s, "
                          f"pic {m['pic_mio']} Mio, OOM {m['oom']}, héritées {m['fautes_heritees']}.")
        lignes.append(f"- Plannings noyau inutilisables {strate['noyau_inutilisables']}/{strate['temoins_timefold']}, "
                      f"fautes nouvelles {strate['fautes_nouvelles']}, c02 {strate['c02']}. "
                      f"{strate['paires_resolues']} paires résolues et {strate['paires_meme_niveau']} à niveau égal, "
                      f"ratio médian des coûts {strate['ratio_cout_median']}.")
    for titre, cle_details in (("Résultats invalides", "invalides"), ("Partiels", "partiels"), ("Repère UD2", "itc")):
        details = resultat[cle_details]
        if details:
            lignes += ["", f"## {titre}", ""]
            lignes.extend("- " + " · ".join(f"{k.replace('_', ' ')} = {v}" for k, v in d.items()) for d in details)
    return "\n".join([*lignes, ""])


def main(argv=None):
    """Lit un dossier de mesure, écrit les deux rapports et signale une exécution inexploitable."""
    par = argparse.ArgumentParser(description=__doc__)
    par.add_argument("dossier", type=Path)
    dossier = par.parse_args(argv).dossier
    try:
        environnement = read_json(dossier / "environnement.json")
        lignes = []
        with (dossier / "passages.jsonl").open(encoding="utf-8") as source:
            for numero, texte in enumerate(source, 1):
                try:
                    ligne = json.loads(texte)
                except ValueError as erreur:
                    raise ValueError(f"passages.jsonl, ligne {numero} : {erreur}") from erreur
                r = ligne["run_record"]
                if (ligne.get("cout_partiel") is not None and "seances_libres_placees" not in ligne
                        and r["campaign"] in ("e6", "e6-recette")):
                    solution = read_json(dossier / "solutions" / f"{r['run_id']}.json")
                    scenario, graine, profil, variante, _ = cle(ligne)
                    instance = instance_de(scenario, graine, profil, variante)
                    libres = {lecon["id"] for lecon in instance["problem"]["lecons"] if not lecon["epinglee"]}
                    ligne["seances_libres_placees"] = sum(a["lesson_id"] in libres and a["slot_id"] is not None
                                                         for a in solution["assignments"])
                lignes.append(ligne)
        resultat = rapport(lignes, environnement)
    except (OSError, ValueError, KeyError, TypeError) as erreur:
        resultat = dict(verdict="execution_invalide", passages=0, paires=0, erreurs=[str(erreur)],
                        profils={}, variantes=[], invalides=[], partiels=[], itc=[])
    write_json(dossier / "rapport.json", resultat)
    (dossier / "rapport.md").write_text(markdown(resultat), encoding="utf-8")
    return int(resultat["verdict"] == "execution_invalide")


if __name__ == "__main__":
    raise SystemExit(main())
