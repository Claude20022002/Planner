package ma.hestim.solver.preuve;

import java.util.ArrayList;
import java.util.List;

import com.google.ortools.sat.CpSolverStatus;

/**
 * Petit ensemble de raisons qui suffit à rendre le problème impossible (QuickXplain de Junker). Chaque
 * essai refait un modèle ; le temps restant borne l'ensemble. Un essai coupé par le temps est compté
 * « possible » : l'ensemble reste prouvé, mais il n'est plus dit minimal.
 */
final class Explication {

    private static final double ESSAI_SECONDES = 1.5;

    private static final class TempsEcoule extends RuntimeException {
    }

    private final Relaxation relaxation;
    private final long echeance;
    private int essais;
    private boolean coupe;

    Explication(Relaxation relaxation, long echeance) {
        this.relaxation = relaxation;
        this.echeance = echeance;
    }

    /** Vide si le temps a manqué ou si l'ensemble trouvé n'a pas pu être re-prouvé. */
    List<Raison> chercher() {
        try {
            List<Raison> trouvees = reduire(List.of(), false, relaxation.raisons());
            return impossible(trouvees) ? trouvees : List.of();
        } catch (TempsEcoule e) {
            return List.of();
        }
    }

    /** Vrai si chaque retrait a vraiment rendu la relaxation possible. */
    boolean minimale() {
        return !coupe;
    }

    int essais() {
        return essais;
    }

    private List<Raison> reduire(List<Raison> acquis, boolean ajout, List<Raison> candidates) {
        if (ajout && impossible(acquis)) {
            return List.of();
        }
        if (candidates.size() <= 1) {
            return candidates;
        }
        int moitie = candidates.size() / 2;
        List<Raison> gauche = candidates.subList(0, moitie);
        List<Raison> droite = candidates.subList(moitie, candidates.size());
        List<Raison> deDroite = reduire(union(acquis, gauche), true, droite);
        List<Raison> deGauche = reduire(union(acquis, deDroite), !deDroite.isEmpty(), gauche);
        return union(deGauche, deDroite);
    }

    private boolean impossible(List<Raison> raisons) {
        double reste = (echeance - System.nanoTime()) * 1e-9;
        if (reste <= 0) {
            throw new TempsEcoule();
        }
        essais++;
        CpSolverStatus statut = relaxation.resoudre(raisons, Math.min(ESSAI_SECONDES, reste));
        coupe |= statut == CpSolverStatus.UNKNOWN;
        return statut == CpSolverStatus.INFEASIBLE;
    }

    private static List<Raison> union(List<Raison> a, List<Raison> b) {
        List<Raison> tout = new ArrayList<>(a);
        tout.addAll(b);
        return tout;
    }
}
