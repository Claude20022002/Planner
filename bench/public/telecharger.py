"""Télécharge les jeux publics du benchmark (MOT-16a) à leur adresse officielle, hors du dépôt, et vérifie leur empreinte.

Le manifeste (`manifeste.json`) donne l'adresse et le SHA-256 de chaque fichier. Une empreinte différente arrête tout et
rien n'est gardé ; une empreinte absente ne s'inscrit qu'avec --noter (premier téléchargement, relu avant le commit du
manifeste). Les instances scellées (juge de la note sur 10 de MOT-14) ne sont jamais lues ; celles qui demandent un compte
sont déposées à la main par le chef : leur empreinte est vérifiée, ou notée avec --noter, sans aucun accès au réseau (E4-1).
    python -m bench.public.telecharger [--jeu itc2007] [--dossier ..\\instances-publiques] [--noter]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import sys
import urllib.request

MANIFESTE = pathlib.Path(__file__).with_name("manifeste.json")
DEPOT = pathlib.Path(__file__).resolve().parents[2]
DOSSIER = DEPOT.parent / "instances-publiques"
JEUX = ("itc2007", "xhstt", "itc2019")


class Arret(Exception):
    """Empreinte fausse ou absente, ou destination interdite : le téléchargement s'arrête."""


def empreinte(chemin: pathlib.Path) -> str:
    calcul = hashlib.sha256()
    with chemin.open("rb") as fichier:
        for bloc in iter(lambda: fichier.read(1 << 20), b""):
            calcul.update(bloc)
    return calcul.hexdigest()


def lire_reseau(adresse: str) -> bytes:
    requete = urllib.request.Request(adresse, headers={"User-Agent": "planner-bench"})
    with urllib.request.urlopen(requete, timeout=120) as reponse:
        return reponse.read()


def verifier_dossier(dossier: pathlib.Path, depot: pathlib.Path = DEPOT) -> pathlib.Path:
    """Refuse toute destination dans le dépôt : il est public et les jeux n'y entrent jamais (question 4 du plan)."""
    cible, depot = dossier.resolve(), depot.resolve()
    if cible == depot or depot in cible.parents:
        raise Arret(f"{cible} est dans le dépôt : les instances publiques restent hors du dépôt")
    return cible


def depose(entree: dict, dossier: pathlib.Path, noter: bool) -> str:
    """Accès « compte » (E4-1) : le chef dépose le fichier à la main ; on vérifie ou note son empreinte, sans réseau."""
    cible, attendue = dossier / entree["chemin"], entree["sha256"]
    if not cible.exists():
        return "compte"
    obtenue = empreinte(cible)
    if attendue:
        if obtenue != attendue:
            raise Arret(f"{entree['id']} : SHA-256 {obtenue} au lieu de {attendue} ; fichier déposé à revoir")
        return "present"
    if not noter:
        raise Arret(f"{entree['id']} : empreinte absente du manifeste ; relancer avec --noter, puis relire le manifeste")
    entree["sha256"] = obtenue
    return "note"


def telecharger(entree: dict, dossier: pathlib.Path, noter: bool = False, lire=lire_reseau) -> str:
    """Rend l'état du fichier : present, telecharge, note, scellee ou compte."""
    if entree["acces"] == "compte":
        return depose(entree, dossier, noter)
    if entree["acces"] != "libre":
        return entree["acces"]
    cible, attendue = dossier / entree["chemin"], entree["sha256"]
    if attendue and cible.exists() and empreinte(cible) == attendue:
        return "present"
    if not attendue and not noter:
        raise Arret(f"{entree['id']} : empreinte absente du manifeste ; relancer avec --noter, puis relire le manifeste")
    contenu = lire(entree["adresse"])
    obtenue = hashlib.sha256(contenu).hexdigest()
    if attendue and obtenue != attendue:
        raise Arret(f"{entree['id']} : SHA-256 {obtenue} au lieu de {attendue} ; fichier non gardé")
    cible.parent.mkdir(parents=True, exist_ok=True)
    partiel = cible.with_name(cible.name + ".partiel")
    partiel.write_bytes(contenu)
    partiel.replace(cible)
    if attendue:
        return "telecharge"
    entree["sha256"] = obtenue
    return "note"


def principal(arguments=None, lire=lire_reseau, manifeste: pathlib.Path = MANIFESTE) -> int:
    analyseur = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    analyseur.add_argument("--jeu", choices=JEUX)
    analyseur.add_argument("--dossier", type=pathlib.Path, default=DOSSIER)
    analyseur.add_argument("--noter", action="store_true", help="inscrire au manifeste les empreintes absentes")
    options = analyseur.parse_args(arguments)
    donnees = json.loads(manifeste.read_text(encoding="utf-8"))
    etats: dict[str, int] = {}
    try:
        dossier = verifier_dossier(options.dossier)
        for entree in donnees["fichiers"]:
            if options.jeu and entree["jeu"] != options.jeu:
                continue
            etat = telecharger(entree, dossier, options.noter, lire)
            etats[etat] = etats.get(etat, 0) + 1
            print(f"{entree['id']:<26} {etat}")
    except Arret as erreur:
        print(f"arrêt : {erreur}", file=sys.stderr)
        return 1
    finally:
        if etats.get("note"):
            texte = json.dumps(donnees, ensure_ascii=False, indent=1) + "\n"
            manifeste.write_text(texte, encoding="utf-8", newline="\n")
        print(" · ".join(f"{etat} {nombre}" for etat, nombre in sorted(etats.items())))
    return 0


if __name__ == "__main__":
    sys.exit(principal())
