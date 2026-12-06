// Maintient les compteurs des seuls paquets et plages touchés par un placement.
final class DeltaDeclare {
    private final Etat etat;
    private final Donnees d;
    private final Declarations declarations;
    private final PaquetActif[] actifs;
    long correctionConstruction;

    DeltaDeclare(Etat etat) {
        this.etat = etat;
        d = etat.d;
        declarations = d.declarations;
        actifs = new PaquetActif[declarations.paquets.length];
    }

    void modifier(int l, int sens) {
        int c = etat.creneau[l], s = etat.salle[l], p = etat.position[l];
        for (Declarations.Plage plage : declarations.plagesLecons[l]) modifierPlage(plage, l, c, sens);
        if (s >= 0 && !d.lecons[l].fixe) {
            for (Declarations.Plage plage : declarations.plagesSalles[s]) modifierPlage(plage, l, c, sens);
        }
        for (Declarations.Membre membre : declarations.lecons[l]) {
            int id = membre.paquet();
            PaquetActif actif = actifs[id];
            if (actif == null) actifs[id] = actif = new PaquetActif(declarations.paquets[id], etat);
            Declarations.Regle regle = declarations.paquets[id].regle();
            boolean corriger = regle.type() == Declarations.SIMULTANE && regle.niveau() == 0;
            long avant = corriger ? actif.excesAttentes() : 0;
            long delta = actif.modifier(l, p, membre.cotes(), sens);
            regle.ajouter(etat.score, delta);
            if (corriger) correctionConstruction += actif.excesAttentes() - avant - delta;
        }
    }

    private void modifierPlage(Declarations.Plage plage, int l, int c, int sens) {
        plage.regle().ajouter(etat.score, sens * plage.touches(d.grille, c, d.lecons[l].longueur));
    }
}
