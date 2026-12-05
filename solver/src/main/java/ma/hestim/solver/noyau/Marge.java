// Passe finale : retire les dépassements de capacité qu'une salle suffisante du même campus, libre, permet d'éviter.
package ma.hestim.solver.noyau;
import java.util.Comparator;
import java.util.stream.IntStream;

final class Marge {
    private final Execution execution;
    private final Etat etat;
    private final Donnees d;

    Marge(Execution execution) {
        this.execution = execution;
        etat = execution.etat;
        d = etat.d;
    }

    /** Créneaux figés. Chaque changement supprime un dépassement : la boucle finit. Le coût peut monter (choix du chef, § 3.6). */
    void retirerEvitables() {
        if (execution.meilleursC == null || !dePasse()) return;
        for (int l = 0; l < etat.creneau.length; l++) if (etat.creneau[l] >= 0) etat.retirer(l);
        for (int l = 0; l < etat.creneau.length; l++) etat.poser(l, execution.meilleursC[l], execution.meilleuresS[l]);
        long moyen = etat.moyen();
        // Le plus gros effectif d'abord : c'est lui qui a le moins de salles suffisantes
        int[] ordre = IntStream.range(0, d.lecons.length).boxed()
                .sorted(Comparator.comparingInt((Integer l) -> -d.lecons[l].effectif)).mapToInt(Integer::intValue).toArray();
        boolean change = false, encore = true;
        while (encore) {
            encore = false;
            for (int l : ordre) encore |= deplacer(l, moyen);
            change |= encore;
        }
        if (change) execution.remplacer();
    }

    private boolean dePasse() {
        for (int l = 0; l < d.lecons.length; l++) {
            int s = execution.meilleuresS[l];
            if (s >= 0 && !d.lecons[l].fixe && d.lecons[l].effectif > d.salles[s].capacite()) return true;
        }
        return false;
    }

    private boolean deplacer(int l, long moyen) {
        Donnees.Lecon lecon = d.lecons[l];
        int c = etat.creneau[l], s = etat.salle[l], p = etat.position[l];
        if (lecon.fixe || s < 0 || lecon.effectif <= d.salles[s].capacite()) return false;
        int choisie = -1;
        long meilleur = Long.MAX_VALUE;
        for (int i = 0; i < lecon.suffisantes; i++) {
            int t = lecon.choixS[i];
            if (t < 0 || d.salles[t].campus() != d.salles[s].campus()
                    || etat.collisions(l, d.ressources + t, p) != 0) continue;
            etat.retirer(l);
            etat.poser(l, c, t);
            if (etat.dur() == 0 && etat.moyen() <= moyen && etat.cout() < meilleur) {
                meilleur = etat.cout();
                choisie = t;
            }
            etat.retirer(l);
            etat.poser(l, c, s);
        }
        if (choisie < 0) return false;
        etat.retirer(l);
        etat.poser(l, c, choisie);
        return true;
    }
}
