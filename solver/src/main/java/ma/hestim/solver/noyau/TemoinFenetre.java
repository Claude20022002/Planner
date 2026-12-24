// Conserve le meilleur témoin atteignable avec les positions gelées du recuit.
package ma.hestim.solver.noyau;
final class TemoinFenetre {
    private final Etat etat;
    private final int[] mobiles, creneaux, salles;
    private long moyen = Long.MAX_VALUE, cout = Long.MAX_VALUE;

    TemoinFenetre(Etat etat, Fenetre fenetre) {
        this.etat = etat;
        mobiles = fenetre.mobiles;
        creneaux = new int[mobiles.length];
        salles = new int[mobiles.length];
        conserver();
    }

    long moyen() {
        return moyen;
    }

    long cout() {
        return cout;
    }

    void conserver() {
        long niveau = etat.moyen(), candidat = etat.cout();
        if (niveau > moyen || niveau == moyen && candidat >= cout) return;
        moyen = niveau;
        cout = candidat;
        for (int i = 0; i < mobiles.length; i++) {
            creneaux[i] = etat.creneau[mobiles[i]];
            salles[i] = etat.salle[mobiles[i]];
        }
    }

    void reprendre() {
        for (int lecon : mobiles) etat.retirer(lecon);
        for (int i = 0; i < mobiles.length; i++) etat.poser(mobiles[i], creneaux[i], salles[i]);
    }
}
