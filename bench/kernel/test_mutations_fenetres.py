"""Compile des noyaux mutants isolés et exige un échec ciblé pour chacun."""

from subprocess import run

import pytest

from . import SOURCES
from .test_fenetres import cas_delta, cas_propositions, cas_reprise, dossier, lancer


MUTANTS_VOISINAGES = [
    ("echange", "FILTRE", "int b = mobile();\n        if (a == b)",
     "int[] toutes = new Fenetre(d, null).mobiles;\n"
     "        int b = toutes[hasard.nextInt(toutes.length)];\n        if (a == b)"),
    ("kempe", "FILTRE", "d.lecons[b].fixe || refuserGelee(b) || !accepte(b, autre)",
     "d.lecons[b].fixe || !accepte(b, autre)"),
    ("chevauchements", "KEMPE", "d.lecons[b].fixe || refuserGelee(b) ? -1",
     "d.lecons[b].fixe ? -1"),
    ("reaffectation", "FILTRE", "for (int autre : mobiles)",
     "for (int autre : new Fenetre(d, null).mobiles)"),
]

MUTANTS_DELTA = [
    ("h11_daily_minutes", "j.minutes += h.duree() * sens;", "if (l != 0) j.minutes += h.duree() * sens;"),
    ("h12_travel", "if (pause < d.trajets[", "if (a != 0 && b != 0 && pause < d.trajets["),
    ("s04_gaps", "if (groupe) j.changerGroupe(", "if (groupe && l != 0) j.changerGroupe("),
    ("s09_room_change", "if (groupe && pause <= 30", "if (a != 0 && b != 0 && groupe && pause <= 30"),
]


def compiler_mutant(dossier, *mutations):
    sources = {}
    for fichier, original, mutant in mutations:
        texte = sources.get(fichier, (SOURCES / fichier).read_text(encoding="utf-8"))
        assert texte.count(original) == 1, (fichier, original)
        sources[fichier] = texte.replace(original, mutant)
    classes = dossier / "classes"
    classes.mkdir()
    fichiers = []
    for fichier in sorted(SOURCES.glob("*.java")):
        if fichier.name in sources:
            copie = dossier / fichier.name
            copie.write_text(sources[fichier.name], encoding="utf-8")
            fichier = copie
        fichiers.append(str(fichier))
    compilation = run(["javac", "-encoding", "UTF-8", "--release", "17", "-d", str(classes), *fichiers],
                      capture_output=True, text=True, encoding="utf-8", timeout=60)
    assert compilation.returncode == 0, compilation.stderr
    return classes


def exiger_echec(classes, args, message):
    resultat = lancer(*args, classes=classes, verifier_sortie=False)
    assert resultat.returncode != 0 and message in resultat.stderr, (resultat.stdout, resultat.stderr)


def test_mutant_gel_confond_epinglage(dossier):
    classes = compiler_mutant(
        dossier,
        ("Donnees.java", "final boolean cm, distance, fixe;", "final boolean cm, distance; boolean fixe;"),
        ("Fenetre.java", "for (int l : mobiles) libres.set(l);", """for (int l : mobiles) libres.set(l);
        if (selection != null) {
            for (int l = 0; l < donnees.lecons.length; l++) {
                if (!libre(l)) donnees.lecons[l].fixe = true;
            }
        }"""),
    )
    chemin, selection = cas_propositions(dossier)
    exiger_echec(classes, ("propositions", chemin, "FILTRE", selection), "Delta incorrect au coup 0")


@pytest.mark.parametrize("nom,strategie,original,mutant", MUTANTS_VOISINAGES,
                         ids=[ligne[0] for ligne in MUTANTS_VOISINAGES])
def test_mutant_voisinages(dossier, nom, strategie, original, mutant):
    classes = compiler_mutant(dossier, ("Voisinages.java", original, mutant))
    chemin, selection = cas_propositions(dossier)
    exiger_echec(classes, ("propositions", chemin, strategie, selection), "Gelee proposee.")


def test_mutant_reprise_globale(dossier):
    classes = compiler_mutant(dossier, ("Recuit.java", "private void reprendreMeilleur() {\n        if (temoin != null)",
                                        "private void reprendreMeilleur() {\n        if (false)"))
    chemin, lecon, creneau = cas_reprise(dossier)
    exiger_echec(classes, ("reprise", chemin, "FILTRE", lecon, creneau), "Gelee reprise depuis le temoin global.")


@pytest.mark.parametrize("regle,original,mutant", MUTANTS_DELTA, ids=[ligne[0] for ligne in MUTANTS_DELTA])
def test_mutant_delta(dossier, regle, original, mutant):
    classes = compiler_mutant(dossier, ("Etat.java", original, mutant))
    args, _, _ = cas_delta(dossier, regle)
    exiger_echec(classes, args, "Delta incorrect au coup 1")
