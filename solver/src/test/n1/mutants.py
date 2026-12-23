"""Vérifie que les quatre altérations convenues sont repérées par l'épreuve N1."""

import argparse
import os
from pathlib import Path
import subprocess


SOURCES = Path(__file__).resolve().parents[2] / "main/java/ma/hestim/solver/moteur"
MUTANTS = (
    ("ordre-lecons", "LeconsN1", "entrees.stream().sorted(Comparator.comparing(Lecon::getId)).toList()",
     "List.copyOf(entrees)"),
    ("profil-core", "Traduction", "sortie.valeurs(probleme.getPoidsDesRegles().getOrDefault(regle, POIDS_PAR_DEFAUT.get(regle)));",
     "sortie.valeurs(regle.equals(CHANGEMENT_SALLE) ? 0 : probleme.getPoidsDesRegles().getOrDefault(regle, POIDS_PAR_DEFAUT.get(regle)));"),
    ("epinglee-sans-creneau", "LeconsN1", "fixe ? creneaux.getOrDefault(creneau, -2) : ABSENT",
     "fixe ? -2 : ABSENT"),
    ("trajet-par-defaut", "Traduction", "parametres.trajet(depart, arrivee)",
     "parametres.getTrajets().isEmpty() ? 0 : parametres.trajet(depart, arrivee)"),
)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--classpath", required=True)
    cli.add_argument("--paires", required=True, type=Path)
    cli.add_argument("--sortie", required=True, type=Path)
    args = cli.parse_args()
    for mutant, classe, avant, apres in MUTANTS:
        dossier = args.sortie / mutant
        dossier.mkdir(parents=True, exist_ok=True)
        fichier = dossier / f"{classe}.java"
        texte = (SOURCES / fichier.name).read_text(encoding="utf-8")
        if texte.count(avant) != 1:
            raise ValueError(f"{mutant} : emplacement de mutation introuvable ou ambigu")
        fichier.write_text(texte.replace(avant, apres), encoding="utf-8")
        subprocess.run(["javac", "--release", "21", "-encoding", "UTF-8", "-cp", args.classpath,
                        "-d", str(dossier), str(fichier)], check=True)
        resultat = subprocess.run(["java", "-cp", f"{dossier}{os.pathsep}{args.classpath}",
                                  "ma.hestim.solver.moteur.EpreuveN1", str(args.paires), str(dossier / "n1"),
                                  "sans-empreintes"], capture_output=True, encoding="utf-8")
        attendu = "java.lang.AssertionError: "
        rejet = next((ligne for ligne in resultat.stderr.splitlines() if attendu in ligne), None)
        if resultat.returncode == 0 or rejet is None:
            raise RuntimeError(f"{mutant} : comparaison N1 non concluante\n{resultat.stderr}")
        print(mutant, rejet.split(attendu, 1)[1], sep="\t")


if __name__ == "__main__":
    main()
