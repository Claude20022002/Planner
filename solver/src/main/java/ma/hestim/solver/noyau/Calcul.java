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

        private Affectations(int[] creneaux, int[] salles) {
            this.creneaux = creneaux;
            this.salles = salles;
        }

        public int creneau(int lecon) { return creneaux[lecon]; }
        public int salle(int lecon) { return salles[lecon]; }
        public int taille() { return creneaux.length; }
    }

    /** Niveaux du meilleur témoin, hors fautes héritées pour le dur. */
    public record Resultat(Affectations affectations, int nonPlacees, long dur, long moyen, long souple, long heritees) {}

    /** Lance la construction, le recuit FILTRE et la passe finale de la marge. */
    public static Resultat lancer(Donnees donnees, double secondes, double sansProgres, long debut,
            BooleanSupplier arret, Consumer<Affectations> publier) {
        Etat etat = new Etat(donnees);
        MeilleurPartiel partiel = new MeilleurPartiel(donnees);
        Execution execution = new Execution(etat, 1, Long.MAX_VALUE, 0, secondes, debut, false, null,
                sansProgres, arret, e -> publier(e, partiel, publier));
        if (new Construction(execution).construire()) {
            execution.conserver();
            if (donnees.lecons.length > 0) new Recuit(execution, Strategie.FILTRE).ameliorer();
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
        return new Resultat(temoin, nonPlacees, relu.dur(), -relu.moyen(), souple, heritees);
    }

    private static void publier(Execution e, MeilleurPartiel partiel, Consumer<Affectations> publier) {
        if (e.meilleursC != null) {
            publier.accept(new Affectations(e.meilleursC, e.meilleuresS));
        } else if (partiel.aDesPaquets()) {
            if (partiel.conserver(e.etat)) publier.accept(new Affectations(partiel.creneaux, partiel.salles));
        } else {
            publier.accept(new Affectations(e.etat.creneau.clone(), e.etat.salle.clone()));
        }
    }
}
