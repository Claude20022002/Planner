// Oriente les tirages avec les pénalités unitaires et les agendas entretenus par delta.
package ma.hestim.solver.noyau;
final class Guide {
    private final Etat etat;
    private final Donnees d;

    Guide(Etat etat) {
        this.etat = etat;
        d = etat.d;
        etat.activerGuidage();
    }

    long lecon(int l) {
        int jour = d.grille.positions[etat.position[l]].jour();
        if (etat.calendrier != null) {
            long cout = etat.prixHoraire(l, etat.creneau[l]);
            for (int g : d.lecons[l].ressources) {
                if (g >= d.groupes) break;
                cout += etat.calendrier.trous(l, g, jour) * d.poids[3];
            }
            return cout;
        }
        long cout = etat.poidsGuide(l);
        for (int g : d.lecons[l].ressources) {
            if (g >= d.groupes) break;
            Journee agenda = etat.journee(g, jour);
            cout += (agenda.trous(d.grille.rangs) - agenda.trousApres(d.grille, etat.position[l], -1)) * (long)d.poids[3];
        }
        return cout;
    }

    long creneau(int l, int c) {
        Grille g = d.grille;
        int ancien = etat.position[l], nouveau = 2 * c + d.lecons[l].longueur;
        if (nouveau == ancien) return 0;
        int avant = g.positions[ancien].jour(), apres = g.positions[nouveau].jour();
        long cout = etat.prixHoraire(l, c) - etat.prixHoraire(l, etat.creneau[l]);
        if (etat.calendrier != null) return cout;
        if (avant != apres) cout += (etat.seances(l, apres) - etat.seances(l, avant) + 1L) * d.poids[1];
        for (int groupe : d.lecons[l].ressources) {
            if (groupe >= d.groupes) break;
            Journee source = etat.journee(groupe, avant);
            int delta = -source.trous(g.rangs);
            if (avant == apres) {
                delta += source.trousApres(g, ancien, nouveau);
            } else {
                delta += source.trousApres(g, ancien, -1);
                Journee cible = etat.journee(groupe, apres);
                if (cible != null) delta += cible.trousApres(g, -1, nouveau) - cible.trous(g.rangs);
            }
            cout += delta * (long)d.poids[3];
        }
        return cout;
    }
}
