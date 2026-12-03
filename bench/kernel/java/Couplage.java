// Cherche un couplage de salles au moyen de chemins augmentants.
import java.util.Arrays;
import java.util.SplittableRandom;

final class Couplage {
    private final Etat etat;
    private final Donnees d;
    private final SplittableRandom hasard;
    private final int[] proprietaires, visites, rangs;
    private Coup coup;
    private int estampille;

    Couplage(Etat etat, SplittableRandom hasard) {
        this.etat = etat;
        d = etat.d;
        this.hasard = hasard;
        proprietaires = new int[d.salles.length];
        visites = new int[d.salles.length];
        rangs = new int[d.lecons.length];
    }

    boolean reaffecter(Coup candidat, int creneau) {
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
