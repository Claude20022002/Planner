"""Vérifie l'arrêt demandé, l'inactivité et la trajectoire en l'absence de signal."""

from subprocess import run

from bench.generator import generate
from bench.verifier import verify
from bench.verifier.tests.fixtures import assignment, documents, example, slot
from bench.verifier.tests.test_pinned import epingler

from . import SOURCES, commande, lire_resultat
from .export import exporter
from .mesure_calendrier import empreinte
from .test_noyau import _java, dossier


def test_arret_demande_avant_la_construction(dossier):
    probleme, _ = example()
    epingler(probleme["lecons"][0], 1, 1)
    instance, depart = documents(probleme, [assignment("a", 1), assignment("b", 4)])
    chemin = dossier / "arret.n1"
    index = exporter(instance, chemin, "full", depart)
    signal = dossier / "signal"
    signal.touch()
    resultat, _, coups = lire_resultat(_java(chemin, "--moves", 1000, "--stop-file", signal, "--stats"), index)
    rapport = verify(instance, documents(probleme, resultat["assignments"])[1])
    assert coups == 0 and resultat["coups_recuit"] == 0 and resultat["nodes_or_iterations"] == 0
    assert rapport["partial"] and rapport["n_unplaced"] == 1
    assert resultat["assignments"][0] == assignment("a", 1)


def test_arret_sans_progres_garde_le_partiel(dossier):
    probleme, _ = example()
    probleme["creneaux"] = [slot(1, 1, 1, 480)]
    instance, _ = documents(probleme, [])
    chemin = dossier / "sans-progres.n1"
    index = exporter(instance, chemin, "full")
    resultat, _, coups = lire_resultat(_java(chemin, "--moves", 2000000, "--idle-seconds", 0.1, "--stats"), index)
    rapport = verify(instance, documents(probleme, resultat["assignments"])[1])
    assert 0 < coups < 2000000 and resultat["coups_recuit"] == 0
    assert rapport["partial"] and rapport["n_unplaced"] == 1


def test_arret_demande_pendant_le_recuit(dossier):
    instance = generate("S1-easy")
    chemin = dossier / "recuit.n1"
    exporter(instance, chemin, "full", instance["planted"])
    source = dossier / "SondeArret.java"
    source.write_text("""package ma.hestim.solver.noyau;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

final class SondeArret {
    public static void main(String[] args) throws Exception {
        Etat etat = new Etat(Donnees.lire(Path.of(args[0])));
        Path signal = Path.of(args[1]);
        Execution execution = new Execution(etat, 5, Long.MAX_VALUE, 0, Double.POSITIVE_INFINITY,
                System.nanoTime(), false, signal, Double.POSITIVE_INFINITY);
        if (!new Construction(execution).construire()) throw new AssertionError("Construction incomplete");
        execution.conserver();
        long debutRecuit = execution.coups;
        FutureTask<Long> recherche = new FutureTask<>(() -> {
            new Recuit(execution, Strategie.FILTRE).ameliorer();
            return System.nanoTime();
        });
        Thread fil = new Thread(recherche);
        fil.setDaemon(true);
        fil.start();

        // Attendre un coup du recuit avant de creer le signal et de lancer le chronometre.
        long debutAttente = System.nanoTime();
        while (Arrays.stream(fil.getStackTrace()).noneMatch(cadre ->
                cadre.getClassName().equals(Recuit.class.getName()) && cadre.getMethodName().equals("essayer"))) {
            if (recherche.isDone() || System.nanoTime() - debutAttente >= TimeUnit.SECONDS.toNanos(5)) {
                throw new AssertionError("Aucun coup de recuit observe");
            }
            Thread.sleep(1);
        }
        long demande = System.nanoTime();
        Files.createFile(signal);
        long delai;
        try {
            delai = recherche.get(200, TimeUnit.MILLISECONDS) - demande;
        } catch (TimeoutException erreur) {
            throw new AssertionError("Le recuit n'a pas vu le signal en moins de 200 ms", erreur);
        }
        if (execution.coups <= debutRecuit || delai < 0 || delai >= TimeUnit.MILLISECONDS.toNanos(200)) {
            throw new AssertionError("Arret hors delai : " + delai + " ns");
        }
        System.out.println(delai);
    }
}
""", encoding="ascii")
    compilation = run(["javac", "--release", "17", "-encoding", "UTF-8", "-d", str(dossier),
                       *sorted(map(str, SOURCES.glob("*.java"))), str(source)],
                      capture_output=True, text=True, timeout=60)
    assert compilation.returncode == 0, compilation.stderr
    cmd = commande(chemin, dossier / "signal")
    position = cmd.index("-cp") + 1
    cmd[position:position + 2] = [str(dossier), "ma.hestim.solver.noyau.SondeArret"]
    resultat = run(cmd, capture_output=True, text=True, timeout=15)
    assert resultat.returncode == 0, resultat.stderr


def test_fichier_arret_absent_conserve_empreinte(dossier):
    instance = generate("S1-easy")
    chemin = dossier / "empreinte.n1"
    index = exporter(instance, chemin, "full", instance["planted"])
    options = ("--moves", 100_000, "--seed", 5, "--stats")
    reference = _java(chemin, *options)
    avec_signal_absent = _java(chemin, *options, "--stop-file", dossier / "signal-absent")
    resultat, _, coups = lire_resultat(avec_signal_absent, index)
    assert resultat["coups_recuit"] == coups == 100_000
    assert empreinte(avec_signal_absent) == empreinte(reference)
