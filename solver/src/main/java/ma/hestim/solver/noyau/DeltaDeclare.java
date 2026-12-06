// Maintient les compteurs des seuls paquets et plages touchés par un placement.
package ma.hestim.solver.noyau;
final class DeltaDeclare {
    private final Etat etat;
    private final Donnees d;
    private final Declarations declarations;
    private final PaquetActif[] actifs;
    private final HeritagePaquet[] heritages;
    long correctionConstruction, correctionSimultanes, correctionPlafonds;

    DeltaDeclare(Etat etat) {
        this.etat = etat;
        d = etat.d;
        declarations = d.declarations;
        actifs = new PaquetActif[declarations.paquets.length];
        heritages = etat.epinglees == null ? null : new HeritagePaquet[actifs.length];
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
            HeritagePaquet heritage = heritages == null ? null : heritages[id];
            boolean corriger = regle.type() == Declarations.SIMULTANE && regle.niveau() == 0;
            if (heritages != null && heritage == null && d.lecons[l].fixe
                    && regle.niveau() == 0 && (corriger || estPlafond(regle.type()))) {
                heritage = heritages[id] = new HeritagePaquet(declarations.paquets[id], etat);
                if (corriger) heritage.attente = actif.excesAttentes() - actif.total;
            }
            long avant = corriger ? actif.excesAttentes() : 0;
            long delta = actif.modifier(l, p, membre.cotes(), sens);
            actif.total += delta;
            regle.ajouter(etat.score, delta);
            if (heritage != null) {
                long ancienneCorrection = heritage.correction, ancienneAttente = heritage.attente;
                PaquetActif reference = etat.epinglees.declare.actifs[id];
                heritage.actualiser(sens < 0 ? l : -1, actif.total, reference == null ? 0 : reference.total);
                long ecart = heritage.correction - ancienneCorrection;
                if (corriger) {
                    correctionSimultanes += ecart;
                    correctionConstruction += heritage.attente - ancienneAttente;
                } else correctionPlafonds += ecart;
            } else if (corriger) correctionConstruction += actif.excesAttentes() - avant - delta;
        }
    }

    private static boolean estPlafond(int type) {
        return type >= Declarations.SEANCES && type <= Declarations.SUITE;
    }

    private void modifierPlage(Declarations.Plage plage, int l, int c, int sens) {
        plage.regle().ajouter(etat.score, sens * plage.touches(d.grille, c, d.lecons[l].longueur));
    }
}
