// Cherche un couplage de salles au moyen de chemins augmentants.
package ma.hestim.solver.noyau;
import java.util.Arrays;
import java.util.SplittableRandom;

final class Couplage {
    private final Etat etat;
    private final Donnees d;
    private final SplittableRandom hasard;
    private final int[] proprietaires, visites, rangs;
    private final CouplageCalendrier calendrier;
    private Coup coup;
    private int estampille;

    Couplage(Etat etat, SplittableRandom hasard) {
        this.etat = etat;
        d = etat.d;
        this.hasard = hasard;
        proprietaires = new int[d.salles.length];
        visites = new int[d.salles.length];
        rangs = new int[d.lecons.length];
        calendrier = d.calendrier == null ? null : new CouplageCalendrier(etat, hasard);
    }

    boolean reaffecterChaine(Coup candidat) {
        boolean[] traites = new boolean[d.grille.creneaux.length];
        boolean valide = true;
        for (int i = 0; valide && i < candidat.taille; i++) {
            int creneau = candidat.creneaux[i];
            if (traites[creneau]) continue;
            valide = reaffecter(candidat, creneau);
            if (!valide) break;
            traites[creneau] = true;
            // Rendre visibles aux prochains couplages les salles utilisées sur des intervalles qui se croisent.
            for (int j = i; j < candidat.taille; j++) {
                if (candidat.creneaux[j] == creneau) etat.poser(candidat.lecons[j], creneau, candidat.salles[j]);
            }
        }
        for (int i = 0; i < candidat.taille; i++) {
            if (traites[candidat.creneaux[i]]) etat.retirer(candidat.lecons[i]);
        }
        return valide;
    }

    boolean reaffecter(Coup candidat, int creneau) {
        if (calendrier != null) return calendrier.reaffecter(candidat, creneau);
        coup = candidat;
        Arrays.fill(proprietaires, -1);
        for (int i = 0; i < coup.taille; i++) {
            if (coup.creneaux[i] != creneau) continue;
            int[] choix = d.lecons[coup.lecons[i]].choixS;
            rangs[i] = hasard.nextInt(choix.length);
        }
        for (int i = 0; i < coup.taille; i++) {
            if (coup.creneaux[i] != creneau) continue;
            estampille++;
            if (!augmenter(i)) return false;
        }
        return true;
    }

    private boolean augmenter(int i) {
        int l = coup.lecons[i];
        int[] choix = d.lecons[l].choixS;
        if (d.lecons[l].distance && d.lecons[l].accepteSalle(-1)) {
            coup.salles[i] = -1;
            return true;
        }
        int p = 2 * coup.creneaux[i] + d.lecons[l].longueur;
        for (int j = 0; j < choix.length; j++) {
            int s = choix[(j + rangs[i]) % choix.length];
            if (visites[s] == estampille || etat.collisions(d.ressources + s, p) != 0) continue;
            visites[s] = estampille;
            int autre = proprietaires[s];
            if (autre >= 0 && !augmenter(autre)) continue;
            proprietaires[s] = i;
            coup.salles[i] = s;
            return true;
        }
        return false;
    }
}
