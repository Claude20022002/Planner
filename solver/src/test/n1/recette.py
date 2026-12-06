"""Prépare les problèmes E3 et exporte leurs références avec le banc MOT-14."""

import argparse
from copy import deepcopy
import json
from pathlib import Path
import sys


RESSOURCES = Path(__file__).resolve().parents[1] / "resources"
CAPTURES_FIGEES = ("generation-01", "generation-03")


def lire(chemin):
    return json.loads(chemin.read_text(encoding="utf-8-sig"))


def ecrire(chemin, probleme):
    lignes = []
    for cle, valeur in probleme.items():
        if isinstance(valeur, list) and valeur:
            valeur = "[\n" + ",\n".join("    " + json.dumps(x, ensure_ascii=False) for x in valeur) + "\n  ]"
        else:
            valeur = json.dumps(valeur, ensure_ascii=False)
        lignes.append(f"  {json.dumps(cle)}: {valeur}")
    chemin.write_text("{\n" + ",\n".join(lignes) + "\n}\n", encoding="utf-8", newline="\n")


def declaratif():
    probleme = lire(RESSOURCES / "concordance-declarees.json")
    for creneau in probleme["creneaux"]:
        creneau.setdefault("suivantId", None)
        creneau.setdefault("finAvecSuivant", None)
    for salle in probleme["salles"]:
        salle.setdefault("equipements", [])
    for lecon in probleme["lecons"]:
        lecon.update(type="TD", enseignementId=None, enseignants=[], groupes=[], groupesDirects=[],
                     feuilles=[], effectif=0, typeSalleRequis=None, equipementsRequis=[],
                     distanciel=False, epinglee=False)
    probleme.update(voeux=[], ressources=[], parametres=dict(maxMinutesJourGroupe=480,
                    maxMinutesJourEnseignant=480, trajetDefautMinutes=30, trajets={}))
    probleme["_role"] = "Fixture E3 complète dérivée de concordance-declarees.json."
    return probleme


def generees(toutes):
    from bench.generator import edge_cases, generate, permute, relabel
    from bench.generator.specs import VARIANTS, normalize
    from bench.generator.tests.test_private_higher_ed import spec

    base = normalize("S1-easy")
    deux_regimes = generate(dict(base, n_campus=2, n_declared=2, weights={
        "Même salle pour deux cours qui se suivent": 13,
    }), seed=1)["problem"]
    for creneau in deux_regimes["creneaux"]:
        if creneau["jour"] >= 4:
            creneau["regime"] = "continue"
    deux_regimes["lecons"][0].update(distanciel=True, regime="continue")
    yield "deux-regimes", deux_regimes
    marge = generate(dict(base, variant="margin_only", margin={
        "tolerance": {"relative_pct": 10, "places": 5},
    }), seed=1)["problem"]
    for salle in marge["salles"]:
        if "tolerance" in salle:
            salle["hard_cap"] = salle["capacite"] + 4
    yield "marge-active", marge
    variantes = tuple(v for v in VARIANTS if v != "margin_only") if toutes else ("pinned_room_clash",)
    for variante in variantes:
        yield variante.replace("_", "-"), generate(dict(base, variant=variante), seed=1)["problem"]
    if not toutes:
        return
    for taille in range(1, 7):
        for tension in ("easy", "medium", "tight") if taille == 1 else ("easy",):
            nom = f"S{taille}-{tension}"
            yield nom.lower(), generate(nom, seed=1)["problem"]
    for tension in ("easy", "medium", "tight"):
        yield f"prive-300-{tension}", generate(spec(300, tension), seed=1)["problem"]
    for cas in (edge_cases.empty_lists, edge_cases.zero_capacity, edge_cases.zero_weight,
                edge_cases.max_weight, edge_cases.absent_teacher_wish):
        yield cas.__name__.replace("_", "-"), cas()["problem"]
    transforme, _ = relabel(permute(generate("S1-easy", seed=1), 5), 7)
    yield "re-etiquetage", transforme["problem"]
    equipements = deepcopy(deux_regimes)
    equipements["salles"][0]["equipements"] = ["zeta", "alpha"]
    equipements["salles"][1]["equipements"] = ["alpha"]
    equipements["lecons"][0]["equipementsRequis"] = ["alpha", "zeta", "beta"]
    yield "equipements-ordonnes", equipements


def exporter_cas(nom, probleme, dossier):
    from bench.kernel.export import exporter

    enveloppe = dict(schema_version="instance.v1", instance_id=nom, meta={}, instance_hash="0" * 64,
                     problem=probleme)
    chemin = dossier / f"{nom}.n1"
    index = exporter(enveloppe, chemin, profile="full")
    return index


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--banc", required=True, type=lambda s: Path(s).resolve())
    mode = cli.add_mutually_exclusive_group(required=True)
    mode.add_argument("--references", action="store_true")
    mode.add_argument("--epreuve", type=Path, metavar="DOSSIER")
    cli.add_argument("--e3b", type=Path, metavar="DOSSIER")
    args = cli.parse_args()
    sys.path.insert(0, str(args.banc))
    sortie = RESSOURCES / "n1" if args.references else args.epreuve
    sortie.mkdir(parents=True, exist_ok=True)

    def preparer(nom, probleme):
        index = exporter_cas(nom, probleme, sortie)
        if not args.references or nom != "college-fictif":
            ecrire(sortie / f"{nom}.json", probleme)
        if args.epreuve:
            (sortie / f"{nom}.index").write_text(
                "\n".join(",".join(map(str, valeurs)) for valeurs in (index.lecons, index.creneaux, index.salles)) + "\n",
                encoding="utf-8", newline="\n")

    preparer("college-fictif", lire(RESSOURCES / "college-fictif.json"))
    preparer("concordance-declarees-e3", declaratif())
    for nom, probleme in generees(toutes=bool(args.epreuve)):
        preparer(nom, probleme)
        if nom == "equipements-ordonnes":
            canonique = deepcopy(probleme)
            for objets, champ in ((canonique["salles"], "equipements"), (canonique["lecons"], "equipementsRequis")):
                for objet in objets:
                    if champ in objet:
                        objet[champ] = sorted(objet[champ])
            exporter_cas(nom + ".canonique", canonique, sortie)
    if args.e3b:
        captures = {chemin.stem: lire(chemin)["envoye"] for chemin in sorted(args.e3b.glob("*.json"))}
        for nom in CAPTURES_FIGEES if args.references else captures:
            preparer("e3b-" + nom, captures[nom])
    elif args.references:
        for nom in CAPTURES_FIGEES:
            capture = sortie / f"e3b-{nom}.json"
            if capture.is_file():
                preparer(capture.stem, lire(capture))


if __name__ == "__main__":
    main()
