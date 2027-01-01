"""Prépare la simulation et son bilan de couverture hors du dépôt Planner."""

import argparse
from collections import Counter
from datetime import date
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

from .benchmark import statistiques
from .observations import extraire
from .parameters import PROVENANCES, VERSION, hypotheses


def preparer(dossier, cbctt, aujourd_hui):
    """Assemble les plages de simulation, les mesures CB-CTT et les repères terrain."""
    banc = statistiques(cbctt)
    donnees = extraire(dossier, aujourd_hui)
    parametres, raisons = hypotheses()
    parametres["seances_par_cours"] = banc["parameters"]["seances_par_cours"]
    raisons["seances_par_cours"] = "Nombre hebdomadaire de séances par cours dans les onze instances impaires CB-CTT."
    return dict(schema_version=VERSION, context="private_higher_ed", as_of=aujourd_hui.isoformat(),
                parameters=parametres, reasons=raisons, benchmark=banc, field_evidence=donnees)


def couverture(profil):
    """Calcule les parts et consigne les limites de la simulation."""
    parametres = profil["parameters"]
    repartition = Counter(p["provenance"] for p in parametres.values())
    repères = profil["field_evidence"]
    comptes = Counter(r["parameter"]["provenance"] for r in repères
                      if not r["public_reference_only"] and r["parameter"]["n_obs"])
    valeurs = [v for r in repères for v in r["observations"] if v is not None]
    lignes = [
        "# Couverture du profil supérieur privé simulé", "",
        f"Date de préparation · {profil['as_of']}", "",
        "Les plages de simulation décrivent une semaine représentative. Les observations terrain restent isolées par périmètre. "
        "Les fiches publiques du supérieur servent de bornes de contexte. Les profils de verdict restent scellés.", "",
        "| Provenance | Paramètres de simulation | Part | Repères privés renseignés |",
        "|---|---:|---:|---:|",
    ]
    lignes.extend(f"| {p} | {repartition[p]} | {repartition[p] / len(parametres):.1%} | {comptes[p]} |" for p in PROVENANCES)
    lignes.extend(("", f"{sum(v['old'] for v in valeurs)} observations anciennes, "
                   f"{sum(v['confidence'] == 'C' for v in valeurs)} de confiance C et "
                   f"{sum(v['qualifier'] == 'minimum_exclusive' for v in valeurs)} bornes ouvertes. "
                   "Les valeurs C et anciennes n’utilisent qu’un périmètre doté d’un appui récent A ou B. "
                   "Les bornes ouvertes restent consignées sans être traitées comme des valeurs exactes.", "",
                   "## Statistiques CB-CTT des onze instances de développement", "",
                   "| Mesure | Min | Mode | Max | Observations |",
                   "|---|---:|---:|---:|---:|"))
    lignes.extend(f"| {k} | {v['low']:.4g} | {v['mode']:.4g} | {v['high']:.4g} | {v['n_obs']} |"
                  for k, v in profil["benchmark"]["parameters"].items())
    lignes.extend(("", "La disponibilité est la part des créneaux autorisés par cours. L’occupation est "
                   "le rapport séances sur créneaux-salles, calculé par instance sur les fichiers bruts.", "",
                   "## Paramètres de simulation", "",
                   "| Paramètre | Min | Mode | Max | Unité | Motif |", "|---|---:|---:|---:|---|---|"))
    lignes.extend(f"| {k} | {v['low']} | {v['mode']} | {v['high']} | {v['unit']} | {profil['reasons'][k]} |"
                  for k, v in parametres.items())
    return "\n".join(lignes) + "\n"


def main(argv=None):
    analyseur = argparse.ArgumentParser(description="Prépare le profil simulé du supérieur privé hors du dépôt.")
    analyseur.add_argument("dossier", type=Path)
    analyseur.add_argument("--cbctt", type=Path)
    analyseur.add_argument("--date", type=date.fromisoformat, default=date.today())
    options = analyseur.parse_args(argv)
    dossier = options.dossier.resolve()
    destination = (dossier / "prepared").resolve()
    depot = Path(__file__).resolve().parents[2]
    if destination.is_relative_to(depot) or any((p / ".git").exists() for p in (destination, *destination.parents)):
        analyseur.error("La destination doit être hors d'un dépôt Git.")
    cbctt = options.cbctt or dossier.parent / "instances-publiques" / "cbctt"
    profil = preparer(dossier, cbctt, options.date)
    destination.mkdir(exist_ok=True)
    for nom, contenu in (("private_higher_ed.json", json.dumps(profil, ensure_ascii=False, indent=2) + "\n"),
                         ("private_higher_ed.md", couverture(profil))):
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=destination, delete=False) as sortie:
            temporaire = Path(sortie.name)
            try:
                sortie.write(contenu)
                sortie.close()
                temporaire.replace(destination / nom)
            finally:
                temporaire.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
