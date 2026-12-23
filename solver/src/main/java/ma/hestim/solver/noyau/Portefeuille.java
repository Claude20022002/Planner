// Lance plusieurs recherches du noyau en parallèle, publie le meilleur progrès et rend le meilleur témoin validé.
package ma.hestim.solver.noyau;

import java.util.Comparator;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

import ma.hestim.solver.noyau.Calcul.Affectations;
import ma.hestim.solver.noyau.Calcul.Recherche;
import ma.hestim.solver.noyau.Calcul.Resultat;

final class Portefeuille {
    private static final System.Logger JOURNAL = System.getLogger(Portefeuille.class.getName());

    /** Le moins de leçons non placées, puis le niveau moyen, puis le coût, puis la plus petite graine. */
    static final Comparator<Recherche> ORDRE = Comparator
            .comparingInt((Recherche r) -> r.resultat().nonPlacees())
            .thenComparingLong(Recherche::moyen)
            .thenComparingLong(Recherche::cout)
            .thenComparingLong(Recherche::graine);

    private final Donnees donnees;
    private final int recherches;
    private final long coups, debut;
    private final double secondes, sansProgres;
    private final BooleanSupplier arret;
    private final Consumer<Affectations> publier;
    private final boolean lns;
    private volatile boolean interrompu;
    private boolean completPublie;
    private long moyenPublie, coutPublie, grainePubliee;

    Portefeuille(Donnees donnees, int recherches, long coups, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier, boolean lns) {
        if (recherches < 2) throw new IllegalArgumentException("Un portefeuille compte au moins deux recherches.");
        this.donnees = donnees;
        this.recherches = recherches;
        this.coups = coups;
        this.secondes = secondes;
        this.sansProgres = sansProgres;
        this.debut = debut;
        this.arret = arret;
        this.publier = publier;
        this.lns = lns;
    }

    Resultat lancer() {
        return meilleure().resultat();
    }

    /** Graine 1 sur le fil appelant, les suivantes sur des fils dédiés ; arrêt commun, attente de toutes. */
    Recherche meilleure() {
        Thread principal = Thread.currentThread();
        BooleanSupplier commun = () -> interrompu || principal.isInterrupted() || arret.getAsBoolean();
        Recherche[] trouvees = new Recherche[recherches];
        Throwable[] echecs = new Throwable[recherches];
        Thread[] fils = new Thread[recherches];
        for (int i = 1; i < recherches; i++) {
            int rang = i;
            // Java 17 : le banc compile le noyau seul avec --release 17.
            fils[i] = new Thread(() -> executer(rang, commun, trouvees, echecs), "solveur-noyau-recherche-" + (i + 1));
            fils[i].start();
        }
        executer(0, commun, trouvees, echecs);
        for (int i = 1; i < recherches; i++) attendre(fils[i]);
        if (interrompu) principal.interrupt();
        return choisir(trouvees, echecs);
    }

    private void executer(int rang, BooleanSupplier commun, Recherche[] trouvees, Throwable[] echecs) {
        try {
            trouvees[rang] = Calcul.rechercher(donnees, rang + 1, coups, secondes, sansProgres, debut, commun,
                    this::publier, lns);
        } catch (RuntimeException | Error erreur) {
            echecs[rang] = erreur;
        }
    }

    private void attendre(Thread fil) {
        while (true) {
            try {
                fil.join();
                return;
            } catch (InterruptedException e) {
                interrompu = true;  // Les autres recherches le lisent et s'arrêtent.
            }
        }
    }

    private static Recherche choisir(Recherche[] trouvees, Throwable[] echecs) {
        Recherche meilleure = null;
        Throwable premier = null;
        for (int i = 0; i < trouvees.length; i++) {
            if (echecs[i] != null) {
                if (premier == null) premier = echecs[i];
                JOURNAL.log(System.Logger.Level.WARNING, "Recherche du noyau de graine " + (i + 1) + " en échec", echecs[i]);
            } else if (meilleure == null || ORDRE.compare(trouvees[i], meilleure) < 0) {
                meilleure = trouvees[i];
            }
        }
        if (meilleure != null) return meilleure;
        if (premier instanceof Error erreur) throw erreur;
        throw (RuntimeException) premier;
    }

    /** Meilleur témoin complet publié ; avant le premier, le seul progrès de la graine 1. */
    synchronized void publier(long graine, Execution e, Affectations affectations) {
        if (e.meilleursC == null) {
            if (graine == 1 && !completPublie) publier.accept(affectations);
            return;
        }
        if (completPublie && (e.moyen > moyenPublie || e.moyen == moyenPublie
                && (e.cout > coutPublie || e.cout == coutPublie && graine >= grainePubliee))) return;
        completPublie = true;
        moyenPublie = e.moyen;
        coutPublie = e.cout;
        grainePubliee = graine;
        publier.accept(affectations);
    }
}
