package ma.hestim.solver.preuve;

import java.util.ArrayList;
import java.util.List;

import com.google.ortools.sat.CpSolverStatus;

/**
 * Plus petit ensemble de raisons qui suffit à rendre le problème impossible (QuickXplain de Junker) :
 * en retirer une seule rend la relaxation possible, ou sa preuve trop longue. Chaque essai refait un
 * modèle ; le temps restant borne l'ensemble.
 */
final class Explication {

    private static final double ESSAI_SECONDES = 1.5;

    private static final class TempsEcoule extends RuntimeException {
    }

    private final Relaxation relaxation;
    private final long echeance;
    private int essais;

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
        return relaxation.resoudre(raisons, Math.min(ESSAI_SECONDES, reste)) == CpSolverStatus.INFEASIBLE;
    }

    private static List<Raison> union(List<Raison> a, List<Raison> b) {
        List<Raison> tout = new ArrayList<>(a);
        tout.addAll(b);
        return tout;
    }
}
