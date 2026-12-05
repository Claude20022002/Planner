"""Rapport de couverture d'une instance publique (MOT-16, plan § 4.2) : ce que le contrat du banc traduit, approche ou ignore.

Chaque contrainte officielle reçoit un statut : `traduite` (exactement), `approchee` ou `ignoree`. Règle de publication :
une contrainte obligatoire ignorée, ou un trait de structure que le contrat ne sait pas dire (ex. un 7e jour), rend
l'instance « non prise en charge » : elle est listée avec ses raisons, jamais mesurée. Sinon elle est mesurable, avec la
part du poids souple ignoré (non modélisé) et celle du poids souple approché : poids de ces contraintes sur la somme des
poids souples, comptés par contrainte (pas par point d'application) ; c'est un repère, le validateur officiel compte le vrai coût.
"""
from __future__ import annotations

from collections import Counter

STATUTS = ("traduite", "approchee", "ignoree")


def contrainte(type_: str, obligatoire: bool, statut: str, poids: int = 0, raison: str = "") -> dict:
    if statut not in STATUTS:
        raise ValueError(f"statut inconnu : {statut}")
    return {"type": type_, "obligatoire": obligatoire, "statut": statut, "poids": poids, "raison": raison}


def rapport(instance_id: str, jeu: str, contraintes: list[dict], structure: list[str] = (), notes: list[str] = ()) -> dict:
    """Synthèse d'une instance : comptes par type et statut, verdict, raisons, parts du poids souple ignoré et approché.

    `notes` : ce que la conversion fait sans changer le verdict (ex. événements sans salle mis en distanciel)."""
    comptes: dict[str, Counter] = {}
    for c in contraintes:
        comptes.setdefault(c["type"], Counter())[c["statut"]] += 1
    bloquantes = sorted({f"{c['type']} obligatoire ignorée : {c['raison']}" for c in contraintes if c["obligatoire"] and c["statut"] == "ignoree"})
    raisons = list(structure) + bloquantes
    souples = [c for c in contraintes if not c["obligatoire"]]
    total = sum(c["poids"] for c in souples)
    part = {s: round(100 * sum(c["poids"] for c in souples if c["statut"] == s) / total, 1) if total else 0.0 for s in ("ignoree", "approchee")}
    return {
        "instance": instance_id,
        "jeu": jeu,
        "verdict": "non prise en charge" if raisons else "mesurable",
        "raisons": raisons,
        "notes": list(notes),
        "obligatoires_approchees": sorted({c["type"] for c in contraintes if c["obligatoire"] and c["statut"] == "approchee"}),
        "poids_souple_ignore_pct": part["ignoree"],
        "poids_souple_approche_pct": part["approchee"],
        "contraintes": {t: {s: n[s] for s in STATUTS if n[s]} for t, n in sorted(comptes.items())},
    }


def synthese(rapports: list[dict]) -> dict:
    """Comptes par verdict et raisons les plus fréquentes, pour le tableau public."""
    raisons = Counter(r for rap in rapports for r in rap["raisons"])
    return {"instances": len(rapports), "verdicts": dict(Counter(r["verdict"] for r in rapports)), "raisons": dict(raisons.most_common())}
