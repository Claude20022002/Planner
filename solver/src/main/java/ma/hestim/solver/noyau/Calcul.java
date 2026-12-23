// Exécute la recherche du noyau en mémoire et publie des affectations indépendantes de son état mutable.
package ma.hestim.solver.noyau;

import java.util.Arrays;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

public final class Calcul {
    private Calcul() {}

    /** Affectations N1 dans l'ordre des leçons, avec -1 pour une valeur absente. */
    public static final class Affectations {
        private final int[] creneaux, salles;

        Affectations(int[] creneaux, int[] salles) {
            this.creneaux = creneaux;
            this.salles = salles;
        }

        public int creneau(int lecon) { return creneaux[lecon]; }
        public int salle(int lecon) { return salles[lecon]; }
        public int taille() { return creneaux.length; }
    }

    /** Niveaux du meilleur témoin, hors fautes héritées pour le dur. */
    public record Resultat(Affectations affectations, int nonPlacees, long dur, long moyen, long souple, long heritees) {}

    /** Progrès d'une recherche : sa graine, son exécution et les affectations à montrer. */
    interface Publication {
        void publier(long graine, Execution execution, Affectations affectations);
    }

    /** Témoin validé d'une recherche, avec ses niveaux bruts pour le choix du portefeuille. */
    record Recherche(Resultat resultat, long graine, long moyen, long cout) {}

    /** Lance la construction, le recuit FILTRE et la passe finale de la marge, sur une seule recherche. */
    public static Resultat lancer(Donnees donnees, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier) {
        return lancer(donnees, secondes, sansProgres, debut, arret, publier, 1);
    }

    /** Une recherche de graine 1 (chemin d'avant P1), ou un portefeuille des graines 1 à {@code recherches}. */
    public static Resultat lancer(Donnees donnees, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier, int recherches) {
        return lancer(donnees, secondes, sansProgres, debut, arret, publier, recherches, false);
    }

    /** Idem ; {@code lns} alterne le recuit global et la LNS par fenêtres (P3), hors calendrier. */
    public static Resultat lancer(Donnees donnees, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier, int recherches, boolean lns) {
        return lancer(donnees, Long.MAX_VALUE, secondes, sansProgres, debut, arret, publier, recherches, lns);
    }

    /** Même chemin, avec un budget de coups par recherche (tests déterministes). */
    static Resultat lancer(Donnees donnees, long coups, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier, int recherches) {
        return lancer(donnees, coups, secondes, sansProgres, debut, arret, publier, recherches, false);
    }

    static Resultat lancer(Donnees donnees, long coups, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier, int recherches, boolean lns) {
        if (recherches <= 1) {
            return rechercher(donnees, 1, coups, secondes, sansProgres, debut, arret,
                    (graine, e, a) -> publier.accept(a), lns).resultat();
        }
        return new Portefeuille(donnees, recherches, coups, secondes, sansProgres, debut, arret, publier, lns).lancer();
    }

    static Recherche rechercher(Donnees donnees, long graine, long coups, double secondes, double sansProgres,
            long debut, BooleanSupplier arret, Publication publication) {
        return rechercher(donnees, graine, coups, secondes, sansProgres, debut, arret, publication, false);
    }

    /** Une recherche complète, puis la relecture de son témoin sur un état neuf (G1). */
    static Recherche rechercher(Donnees donnees, long graine, long coups, double secondes, double sansProgres,
            long debut, BooleanSupplier arret, Publication publication, boolean lns) {
        Etat etat = new Etat(donnees);
        MeilleurPartiel partiel = new MeilleurPartiel(donnees);
        Execution execution = new Execution(etat, graine, coups, 0, secondes, debut, false, null,
                sansProgres, arret, e -> {
                    Affectations courant = affectations(e, partiel);
                    if (courant != null) publication.publier(graine, e, courant);
                });
        if (new Construction(execution).construire()) {
            execution.conserver();
            if (donnees.lecons.length > 0 && lns && donnees.calendrier == null) Lns.alterner(execution);
            else if (donnees.lecons.length > 0) new Recuit(execution, Strategie.FILTRE).ameliorer();
            if (!execution.arretDemande()) new Marge(execution).retirerEvitables();
        }
        Affectations temoin = new Affectations(execution.meilleursC, execution.meilleuresS);
        Etat relu = new Etat(donnees);
        for (int l = 0; l < temoin.taille(); l++) {
            if (temoin.creneau(l) >= 0) relu.poser(l, temoin.creneau(l), temoin.salle(l));
        }
        new Controle(donnees).verifier(relu, execution.coups);
        if (relu.dur() != 0 || relu.cout() != execution.cout || !execution.partiel && relu.moyen() != execution.moyen) {
            throw new IllegalStateException("Le meilleur témoin ne correspond pas au score conservé.");
        }
        int nonPlacees = (int) Arrays.stream(execution.meilleursC).filter(c -> c < 0).count();
        long heritees = Score.dur(relu.score) - relu.dur();
        long souple = donnees.preferences * donnees.poids[Score.PREFERE - Score.CAMPUS] - relu.cout();
        return new Recherche(new Resultat(temoin, nonPlacees, relu.dur(), -relu.moyen(), souple, heritees),
                graine, relu.moyen(), relu.cout());
    }

    private static Affectations affectations(Execution e, MeilleurPartiel partiel) {
        if (e.meilleursC != null) return new Affectations(e.meilleursC, e.meilleuresS);
        if (partiel.aDesPaquets()) return partiel.conserver(e.etat) ? new Affectations(partiel.creneaux, partiel.salles) : null;
        return new Affectations(e.etat.creneau.clone(), e.etat.salle.clone());
    }
}
