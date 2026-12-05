"""XHSTT (format de l'ITC 2011, archive XHSTT-2014) : table de règles et rapport de couverture (MOT-16, plan court de la conversion, § 4).

Une seule table, `regles`, lue par le rapport de couverture et par la conversion (`xhstt_conversion`) : une contrainte n'est
jamais dite traduite sans l'être. Ordre de préférence : règle native exacte, contrainte déclarée exacte, approchée, ignorée.
Chaque décision porte son statut, sa raison et la clé de sa traduction (lue par la conversion ; nulle pour une règle native
ou une contrainte sans effet). L'archive reste hors du dépôt.
    python -m bench.public.xhstt ..\\instances-publiques\\xhstt\\XHSTT-2014.zip [--json couverture.json] [--convertir dossier]
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

from bench.public.couverture import contrainte, rapport, synthese
from bench.public.xhstt_lecture import Lue, decoupe, fonction, lire_archive

__all__ = ["couverture", "duree_creneau", "lecons_visees", "lire_archive", "principal", "regles"]

NATIVES = {"AssignTime": "c01 (toutes les leçons placées)", "AvoidClashes": "h01 à h03"}
IGNOREES = {"ClusterBusyTimes", "OrderEvents", "AvoidSplitAssignments", "LimitWorkload"}
NON_CLASSES = {"Teacher", "Room", None}


def duree_creneau(lue: Lue) -> int:
    """E3-6 : 60 min si la journée la plus chargée tient en 16 créneaux, sinon 960 // n minutes."""
    n = max((len(t) for t in lue.ensembles_jours()), default=len(lue.temps))
    return 60 if n <= 16 else 960 // n


def lecons_visees(lue: Lue, morceaux: dict, evenements, duree: int | None = None) -> list[tuple[str, int, int]]:
    """(événement, rang du morceau, longueur) des leçons des événements donnés, filtrées par longueur si `duree`."""
    return [(e, i, m) for e in evenements for i, m in enumerate(morceaux.get(e, [])) if duree is None or m == duree]


def _decision(statut: str, raison: str, traduction: str | None = None) -> dict:
    return {"statut": statut, "raison": raison, "traduction": traduction}


def _jours(lue: Lue, groupes) -> tuple[bool, bool]:
    """(chaque groupe est un jour, tous les jours sont visés)."""
    jours = [frozenset(j) for j in lue.ensembles_jours()]
    vus = {frozenset(g) for g, _, _ in groupes}
    seuls = bool(groupes) and vus <= set(jours)
    return seuls, seuls and vus == set(jours)


def _approche_si(ecarts: list[str], raison: str, cle: str) -> dict:
    return _decision("approchee", f"{raison} ; {' ; '.join(ecarts)}", cle) if ecarts else _decision("traduite", raison, cle)


def _prefer_times(lue, morceaux, c, obligatoire) -> dict:
    duree = int(c.findtext("Duration")) if c.findtext("Duration") else None
    vises, hors = lecons_visees(lue, morceaux, lue.evenements_de(c), duree), set(lue.temps) - lue.temps_de(c)
    if not vises or not hors:
        return _decision("traduite", "sans effet")
    doubles = {(e, i) for e, i, m in lecons_visees(lue, morceaux, lue.evenements) if m == 2}
    if obligatoire and {(e, i) for e, i, _ in vises} == doubles:
        return _decision("traduite", "suivantId nul aux créneaux exclus (E3-6)", "suivant_nul")
    raison = "vœu INDISPONIBLE d'un enseignant fictif par événement" if obligatoire else "d_plage SOUPLE"
    ecarts = [] if all(m == 1 for _, _, m in vises) else ["XHSTT juge le début, une double l'est sur ses deux créneaux (E3-9)"]
    return _approche_si(ecarts, raison, "indisponible" if obligatoire else "plage")


def _spread_events(lue, c) -> dict:
    groupes = lue.groupes_de_temps(c)
    seuls, tous = _jours(lue, groupes)
    if not seuls:
        return _decision("ignoree", "groupes de temps autres que les jours : aucun équivalent")
    ecarts = (["minimum ignoré"] * any(mn for _, mn, _ in groupes) + ["jours non visés plafonnés aussi"] * (not tous)
              + ["plafonds différents selon les jours : le plus haut"] * (len({mx for _, _, mx in groupes}) > 1))
    return _approche_si(ecarts, "d_plafond SEANCES par groupe d'événements et par jour", "plafond_seances")


def _link_events(lue, morceaux, c) -> dict:
    for groupe in lue.evenements_de(c, par_groupe=True):
        formes = {tuple(morceaux.get(e, ())) for e in groupe}
        if len(formes) > 1 or any(len(f) > 1 and set(f) != {1} for f in formes):
            return _decision("approchee", "d_ensemble EN_MEME_TEMPS ; morceaux différents ou doubles découpées", "ensemble")
    return _decision("traduite", "d_ensemble EN_MEME_TEMPS (premier événement, chacun des autres)", "ensemble")


def _limit_busy_times(lue, c) -> dict:
    groupes = lue.groupes_de_temps(c)
    seuls, tous = _jours(lue, groupes)
    if not seuls:
        return _decision("ignoree", "groupe de temps autre qu'un jour : aucun équivalent")
    minimum = any(mn for _, mn, _ in groupes)
    if all(mx >= len(g) for g, _, mx in groupes):
        return _decision("ignoree", "minimum seul : aucun équivalent") if minimum else _decision("traduite", "sans effet")
    ecarts = (["minimum ignoré"] * minimum + ["jours non visés plafonnés aussi"] * (not tous)
              + ["plafonds différents selon les jours : le plus haut"] * (len({mx for _, _, mx in groupes}) > 1)
              + [f"créneaux de {duree_creneau(lue)} min"] * (duree_creneau(lue) != 60))
    return _approche_si(ecarts, "d_plafond HEURES par ressource et par jour", "plafond_heures")


def _ressources(lue, c, type_, obligatoire) -> dict:
    if not lue.types_vises(c) <= {"Room"}:
        return _decision("ignoree", "Planner ne choisit ni l'enseignant ni le groupe d'un cours")
    raison, cle = ("salle requise en présentiel (h07)", None) if type_ == "AssignResource" else ("jeton du domaine de salles", "jeton")
    return _decision("traduite", raison, cle) if obligatoire else _decision("approchee", f"{raison}, rendue obligatoire", cle)


def _une(lue, morceaux, c) -> dict:
    type_, obligatoire = c.tag.removesuffix("Constraint"), c.findtext("Required") == "true"
    if type_ in NATIVES:
        return _decision("traduite", NATIVES[type_])
    if type_ in ("SplitEvents", "DistributeSplitEvents"):
        return _decision("traduite", "respectée par la découpe fixée") if obligatoire else _decision("approchee", "découpe fixée (E3-5)")
    if type_ == "AvoidUnavailableTimes":
        if "Room" in lue.types_vises(c) and lue.salles_a_choisir():  # sinon une salle fixée se dit comme une classe
            return _decision("traduite", "d_plage sur les salles", "plage_salle")
        return _decision("traduite", "vœu INDISPONIBLE" if obligatoire else "d_plage SOUPLE par ressource", "indisponible" if obligatoire else "plage")
    if type_ == "PreferTimes":
        return _prefer_times(lue, morceaux, c, obligatoire)
    if type_ == "SpreadEvents":
        return _spread_events(lue, c)
    if type_ == "LinkEvents":
        return _link_events(lue, morceaux, c)
    if type_ == "LimitBusyTimes":
        return _limit_busy_times(lue, c)
    if type_ == "LimitIdleTimes":
        if lue.types_vises(c) & NON_CLASSES:
            return _decision("ignoree", "trous des enseignants : aucun équivalent")
        return _decision("approchee", "s04 (trous des groupes)", "s04")
    if type_ in ("AssignResource", "PreferResources"):
        return _ressources(lue, c, type_, obligatoire)
    return _decision("ignoree", "aucun équivalent" if type_ in IGNOREES else "type inconnu du convertisseur")


def regles(lue: Lue, morceaux: dict) -> list[dict]:
    """Décision de la table pour chaque contrainte de l'instance, dans l'ordre de l'instance."""
    decisions = []
    for c in lue.contraintes():
        d = _une(lue, morceaux, c)
        obligatoire = c.findtext("Required") == "true"
        if d["statut"] == "traduite" and not obligatoire and fonction(c) != "Linear":
            d = {**d, "statut": "approchee", "raison": f"{d['raison']}, coût non linéaire (E3-8)"}
        decisions.append({**d, "element": c, "type": c.tag.removesuffix("Constraint"), "obligatoire": obligatoire,
                          "poids": int(c.findtext("Weight") or 0)})
    return decisions


def couverture(instance) -> dict:
    lue = Lue(instance)
    morceaux, impossibles = decoupe(lue)
    lignes = [contrainte(d["type"], d["obligatoire"], d["statut"], d["poids"], d["raison"]) for d in regles(lue, morceaux)]
    coupes = sum(1 for m in morceaux.values() if len(m) > 1)
    if coupes:
        lignes.append(contrainte("Découpe d'événement", True, "approchee", 0, f"{coupes} événements découpés en leçons de 1 ou 2 créneaux"))
    # Raisons sans compte, pour que la synthèse les regroupe ; les comptes vont dans les notes
    fixes = sum(1 for e in lue.evenements.values() if e["heure"])
    sans_salle = sum(1 for e in lue.evenements.values() if all(t != "Room" for _, _, t in e["ressources"]))
    salles = {e: sum(t == "Room" for _, _, t in ev["ressources"]) for e, ev in lue.evenements.items()}
    plusieurs, ombres = sum(n > 1 for n in salles.values()), sum((n - 1) * len(morceaux.get(e, ())) for e, n in salles.items() if n > 1)
    structure = ([f"{len(lue.jours)} jours (le contrat en dit 6 au plus)"] * (len(lue.jours) > 6)
                 + ["découpe obligatoire impossible en leçons de 1 ou 2 créneaux (E3-2)"] * bool(impossibles)
                 + ["événements à heure fixée d'avance : non traités par le convertisseur"] * bool(fixes))
    notes = ([f"{len(impossibles)} événements sans découpe possible"] * bool(impossibles)
             + [f"{fixes} événements à heure fixée d'avance"] * bool(fixes)
             + [f"{sans_salle} événements sans salle dans XHSTT : distanciel (E3-4)"] * bool(sans_salle)
             + [f"salles multiples : {ombres} leçons d'ombre ({plusieurs} événements) (E3-11)"] * bool(plusieurs)
             + [f"{lue.roles_facultatifs()} rôles de salle sans AssignResource obligatoire : salle exigée quand même (h07) : plus stricte que l'original, coût jamais comparé à la meilleure solution connue"] * bool(lue.roles_facultatifs()))
    if duree_creneau(lue) != 60:
        notes.append(f"créneaux de {duree_creneau(lue)} min : règles en heures approchées (E3-6)")
    return rapport(f"xhstt-{lue.id}", "xhstt", lignes, structure, notes)


def principal(arguments=None) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    analyseur.add_argument("archive", type=pathlib.Path)
    analyseur.add_argument("--json", type=pathlib.Path)
    analyseur.add_argument("--convertir", type=pathlib.Path, help="dossier hors du dépôt : une instance.v1 par instance mesurable")
    options = analyseur.parse_args(arguments)
    instances = list(lire_archive(options.archive).find("Instances"))
    if options.convertir:
        from bench.public.telecharger import verifier_dossier  # refuse une destination dans le dépôt
        from bench.public.xhstt_conversion import convertir
        dossier = verifier_dossier(options.convertir)
        dossier.mkdir(parents=True, exist_ok=True)
        for xml in instances:
            converti = convertir(xml)
            if converti is not None:
                (dossier / f"{converti['instance_id']}.json").write_text(json.dumps(converti, ensure_ascii=False), encoding="utf-8")
    rapports = [couverture(i) for i in instances]
    for r in rapports:
        print(f"{r['instance']:<16} {r['verdict']:<20} souple ignoré {r['poids_souple_ignore_pct']:>5} % · approché {r['poids_souple_approche_pct']:>5} %  {' ; '.join(r['raisons'])}")
    resume = synthese(rapports)
    print(json.dumps(resume, ensure_ascii=False, indent=1))
    if options.json:
        options.json.write_text(json.dumps({"synthese": resume, "instances": rapports}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(principal())
