// Calcule le delta d'un paquet à partir de ses jours, instants ou voisins.
package ma.hestim.solver.noyau;
final class PaquetActif {
    private final Declarations.Paquet paquet;
    private final Etat etat;
    private final Grille grille;
    private final int[] aJour = new int[6];
    private final int[] bJour = new int[6];
    private final Agenda[] agendas;
    private final int[][] presents;
    private final int[] sansPartenaire = new int[2];
    private final int[] absentes;
    long total;

    PaquetActif(Declarations.Paquet paquet, Etat etat) {
        this.paquet = paquet;
        this.etat = etat;
        grille = etat.d.grille;
        int type = paquet.regle().type();
        agendas = type == Declarations.SUITE ? new Agenda[6] : null;
        int instants = grille.positions.length;
        presents = type == Declarations.SIMULTANE ? new int[2][instants] : null;
        absentes = new int[]{paquet.a().length, paquet.b().length};
    }

    long modifier(int l, int p, int cotes, int sens) {
        Grille.Position h = grille.positions[p];
        int jour = h.jour();
        int seuil = paquet.seuil();
        return switch (paquet.regle().type()) {
            case Declarations.SEANCES -> plafond(jour, sens, seuil, 1);
            case Declarations.HEURES -> plafond(jour, h.duree() * sens, 60L * seuil, 60);
            case Declarations.SUITE -> suite(l, p, jour, sens);
            case Declarations.REPARTITION -> repartir(jour, sens);
            case Declarations.SIMULTANE -> simultane(grille.temps[p], cotes, sens);
            case Declarations.MEME_JOUR -> memeJour(jour, cotes, sens);
            case Declarations.SUCCESSION -> succession(l, h, cotes, sens);
            default -> throw new IllegalStateException("Type de paquet inconnu.");
        };
    }

    private long plafond(int jour, int variation, long seuil, int diviseur) {
        long avant = Math.max(0, (aJour[jour] - seuil + diviseur - 1) / diviseur);
        aJour[jour] += variation;
        return Math.max(0, (aJour[jour] - seuil + diviseur - 1) / diviseur) - avant;
    }

    private int suite(int l, int p, int jour, int sens) {
        Agenda agenda = agendas[jour];
        if (agenda == null) agendas[jour] = agenda = new Agenda();
        int n = etat.d.lecons.length;
        int cle = grille.ordre[p] * n + l;
        int index = agenda.chercher(cle);
        int avant = suites(agenda, n);
        if (sens > 0) agenda.ajouter(cle, -index - 1);
        else agenda.retirer(index);
        return suites(agenda, n) - avant;
    }

    private int suites(Agenda agenda, int n) {
        int compte = 0, longueur = 0, fin = 0;
        for (int i = 0; i < agenda.taille(); i++) {
            int l = agenda.apres(i) % n;
            Grille.Position h = grille.positions[etat.position[l]];
            longueur = i > 0 && h.debut() - fin <= 30 ? longueur + 1 : 1;
            if (longueur > paquet.seuil()) compte++;
            fin = h.fin();
        }
        return compte;
    }

    private int repartir(int jour, int sens) {
        if (sens < 0) aJour[jour]--;
        int nombre = 0;
        for (int j = 0; j < aJour.length; j++) {
            if (Math.abs(j - jour) < paquet.seuil()) nombre += aJour[j];
        }
        if (sens > 0) aJour[jour]++;
        return nombre * sens;
    }

    private int simultane(int instant, int cotes, int sens) {
        int a = presents[0][instant], b = presents[1][instant];
        int avant = seuls(a, b) + seuls(b, a);
        sansPartenaire[0] -= seuls(a, b) > 0 ? 1 : 0;
        sansPartenaire[1] -= seuls(b, a) > 0 ? 1 : 0;
        if ((cotes & 1) != 0) {
            presents[0][instant] = a += sens;
            absentes[0] -= sens;
        }
        if ((cotes & 2) != 0) {
            presents[1][instant] = b += sens;
            absentes[1] -= sens;
        }
        sansPartenaire[0] += seuls(a, b) > 0 ? 1 : 0;
        sansPartenaire[1] += seuls(b, a) > 0 ? 1 : 0;
        return seuls(a, b) + seuls(b, a) - avant;
    }

    private static int seuls(int cote, int oppose) {
        return oppose == 0 ? cote : 0;
    }

    // Un début isolé requiert au moins une leçon encore libre de l'autre côté.
    long excesAttentes() {
        return Math.max(0, sansPartenaire[0] - absentes[1])
                + Math.max(0, sansPartenaire[1] - absentes[0]);
    }

    private int memeJour(int jour, int cotes, int sens) {
        int a = cotes & 1, b = cotes >>> 1;
        if (sens < 0) {
            aJour[jour] -= a;
            bJour[jour] -= b;
        }
        int delta = a * bJour[jour] + b * aJour[jour];
        if (sens > 0) {
            aJour[jour] += a;
            bJour[jour] += b;
        }
        return delta * sens;
    }

    private int succession(int l, Grille.Position h, int cotes, int sens) {
        int total = 0;
        if ((cotes & 1) != 0) total += voisins(l, h, paquet.b());
        if ((cotes & 2) != 0) total += voisins(l, h, paquet.a());
        return total * sens;
    }

    private int voisins(int l, Grille.Position h, int[] membres) {
        int total = 0;
        for (int autre : membres) {
            if (autre == l || etat.position[autre] < 0) continue;
            Grille.Position q = grille.positions[etat.position[autre]];
            int pause = Math.max(h.debut() - q.fin(), q.debut() - h.fin());
            if (h.jour() == q.jour() && pause >= 0 && pause <= 30) total++;
        }
        return total;
    }
}
