// Réaffecte les salles d'un créneau en autorisant les réunions de semaines disjointes.
package ma.hestim.solver.noyau;
import java.util.Arrays;
import java.util.SplittableRandom;

final class CouplageCalendrier {
    private final Etat etat;
    private final Donnees d;
    private final SplittableRandom hasard;
    private final int[] membres, pieces, rangs;
    private final boolean[] visites;
    private int[] historique;
    private int nombre, profondeur, creneau, jour;
    private Coup coup;

    CouplageCalendrier(Etat etat, SplittableRandom hasard) {
        this.etat = etat;
        d = etat.d;
        this.hasard = hasard;
        int n = d.lecons.length;
        membres = new int[n];
        pieces = new int[n];
        visites = new boolean[n];
        rangs = new int[n];
        historique = new int[2 * n];
    }

    boolean reaffecter(Coup candidat, int cible) {
        coup = candidat;
        creneau = cible;
        jour = d.grille.creneaux[cible].jour();
        nombre = 0;
        for (int i = 0; i < candidat.taille; i++) {
            if (candidat.creneaux[i] != cible) continue;
            membres[nombre] = i;
            pieces[nombre] = -1;
            rangs[nombre] = hasard.nextInt(lecon(nombre).choixS.length);
            nombre++;
        }
        for (int i = 0; i < nombre; i++) {
            profondeur = 0;
            if (!augmenter(i)) return false;
        }
        for (int i = 0; i < nombre; i++) coup.salles[membres[i]] = pieces[i];
        return true;
    }

    private Donnees.Lecon lecon(int index) {
        return d.lecons[coup.lecons[membres[index]]];
    }

    private boolean augmenter(int i) {
        Donnees.Lecon lecon = lecon(i);
        if (lecon.accepteSalle(-1)) {
            changer(i, -1);
            return true;
        }
        int l = coup.lecons[membres[i]], p = 2 * creneau + lecon.longueur;
        long masque = lecon.presence.jours[jour];
        visites[i] = true;
        int[] choix = lecon.choixS;
        for (int j = 0; j < choix.length; j++) {
            int s = choix[(j + rangs[i]) % choix.length];
            if (s == pieces[i] || etat.collisions(l, d.ressources + s, p) != 0) continue;
            int sauvegarde = profondeur;
            changer(i, s);
            if (deplacerOccupants(i, s, masque)) {
                visites[i] = false;
                return true;
            }
            while (profondeur > sauvegarde) {
                int piece = historique[--profondeur];
                pieces[historique[--profondeur]] = piece;
            }
        }
        visites[i] = false;
        return false;
    }

    private boolean deplacerOccupants(int i, int s, long masque) {
        for (int autre = 0; autre < nombre; autre++) {
            if (autre == i || pieces[autre] != s || (masque & lecon(autre).presence.jours[jour]) == 0) continue;
            if (visites[autre] || !augmenter(autre)) return false;
        }
        return true;
    }

    private void changer(int i, int s) {
        if (profondeur == historique.length) historique = Arrays.copyOf(historique, 2 * profondeur);
        historique[profondeur++] = i;
        historique[profondeur++] = pieces[i];
        pieces[i] = s;
    }
}
