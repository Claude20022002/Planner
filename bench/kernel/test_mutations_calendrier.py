"""Compile et confronte les mutants du calendrier à leurs témoins."""

from os import pathsep
from subprocess import run

import pytest

from bench.generator import generate
from bench.generator.specs import normalize

from . import OUTILS, SOURCES, commande
from .export import exporter
from .test_calendrier import (
    test_jour_ferme_voeux_et_volume_par_delta as _volume,
    test_masque_de_feuille_seul_dans_une_semaine as _feuille,
    test_masques_lecon_feuille_et_enseignant as _masques,
    test_pic_trajet_unique_et_journees_ponderees as _journee,
)
from .test_classes_semaines import test_quarante_classes_avec_plafond_journalier as _quarante_classes
from .test_noyau import _java


def _compiler(source, classes):
    autres = sorted(p for p in SOURCES.glob("*.java") if p.name != source.name)
    retour = run(["javac", "--release", "17", "-encoding", "UTF-8", "-d", str(classes),
                  *map(str, autres), *map(str, OUTILS.glob("*.java")), str(source)], capture_output=True, text=True, timeout=60)
    assert retour.returncode == 0, retour.stderr


def _couplage(tmp_path, java=_java):
    cas = generate(dict(normalize("S1-easy"), calendar="calendar_only"))
    chemin = tmp_path / "couplage.n1"
    exporter(cas, chemin, "full")
    source = tmp_path / "SondeCouplage.java"
    source.write_text("""package ma.hestim.solver.noyau;
import java.nio.file.Path;
import java.util.SplittableRandom;

public class SondeCouplage {
    public static void main(String[] args) throws Exception {
        Etat etat = new Etat(Donnees.lire(Path.of(args[0])));
        Coup coup = new Coup(etat);
        for (int l = 0; l < etat.d.lecons.length; l++) coup.ajouter(l, 0, 0);
        Couplage couplage = new Couplage(etat, new SplittableRandom(19));
        if (!couplage.reaffecter(coup, 0)) throw new AssertionError("Couplage refuse");
        coup.poser();
        if (etat.dur() != 0) throw new AssertionError("Couplage en conflit");
    }
}
""", encoding="ascii")
    classes = tmp_path / "sonde"
    classes.mkdir()
    _compiler(source, classes)
    java(chemin, sonde=classes)


def _java_avec_classes(chemin, *options, mutant=None, sonde=None):
    cmd = commande(chemin, *options)
    i = cmd.index("-cp")
    classes = [p for p in (mutant, sonde) if p is not None]
    if classes:
        cmd[i + 1] = pathsep.join(map(str, classes))
    if sonde is not None:
        cmd[i + 2] = "ma.hestim.solver.noyau.SondeCouplage"
    retour = run(cmd, capture_output=True, text=True, encoding="utf-8", timeout=60)
    assert retour.returncode == 0, retour.stderr
    return retour.stdout


MUTANTS = [
    ("masque", "Calendrier", "jours[j] = actif & calendrier.ouverts[j];",
     "jours[j] = calendrier.ouverts[j];", _masques),
    ("fermeture", "Calendrier", "jours[j] = actif & calendrier.ouverts[j];",
     "jours[j] = actif;", _volume),
    ("poids", "ClassesSemaines", "poids[debuts[i] + k] = nombre;",
     "poids[debuts[i] + k] = 1;", _journee),
    ("raffinement-feuille", "ClassesSemaines", "raffiner(l.presence.masque(i));",
     "raffiner(l.presence.actif);", _feuille),
    ("classes-ouvertes-sur-32-bits", "ClassesSemaines", "ouvertes[i] |= 1L << k;",
     "ouvertes[i] |= 1 << k;", _quarante_classes),
    ("encodage-sur-32-bits", "ClassesSemaines", "masque |= 1L << i;",
     "masque |= 1 << i;", _quarante_classes),
    ("h11-somme", "EtatCalendrier", "score[Score.MINUTES] += maximum - ancienMax;",
     "int somme = 0; for (int i = base; i < classes.debuts[jour + 1]; i++) "
     "if (journees[i] != null) somme += Score.plafond(journees[i].minutes, limite); "
     "score[Score.MINUTES] += somme - ancienMax; maxima[jour] = somme;", _journee),
    ("volume", "EtatCalendrier", "h.duree() * lecon.presence.poidsJours[jour]",
     "h.duree() * lecon.presence.poidsJours[0]", _volume),
    ("couplage", "CouplageCalendrier", " || (masque & lecon(autre).presence.jours[jour]) == 0",
     "", _couplage),
]


@pytest.mark.parametrize("nom,classe,avant,apres,temoin", MUTANTS, ids=[m[0] for m in MUTANTS])
def test_tue_le_mutant(tmp_path, nom, classe, avant, apres, temoin):
    original = (SOURCES / f"{classe}.java").read_text(encoding="utf-8")
    assert original.count(avant) == 1
    mutant = tmp_path / f"{classe}.java"
    mutant.write_text(original.replace(avant, apres), encoding="utf-8")
    _compiler(mutant, tmp_path)
    dossier_temoin = tmp_path / "original"
    dossier_temoin.mkdir()
    temoin(dossier_temoin, _java_avec_classes)
    with pytest.raises(AssertionError):
        temoin(tmp_path, lambda *args, **kwargs: _java_avec_classes(*args, mutant=tmp_path, **kwargs))
