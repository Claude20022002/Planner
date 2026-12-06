// Retire les paquets synchrones incomplets et conserve le meilleur partiel valide.
package ma.hestim.solver.noyau;
import java.math.BigInteger;
import java.util.Arrays;
import java.util.BitSet;

final class MeilleurPartiel {
    private final Donnees d;
    private final Declarations.Paquet[] synchrones;
    private int[] minutes;
    private final long[] totalParFeuille, placesParFeuille;
    private long total;
    private Part part;
    int[] creneaux, salles;
    long cout;

    private record Part(long pirePlace, long pireTotal, long place, long cout) {}

    MeilleurPartiel(Donnees d) {
        this.d = d;
        synchrones = Arrays.stream(d.declarations.paquets)
                .filter(p -> p.regle().type() == Declarations.SIMULTANE && p.regle().niveau() == 0)
                .toArray(Declarations.Paquet[]::new);
        totalParFeuille = new long[d.groupes];
        placesParFeuille = new long[d.groupes];
    }

    private void mesurerDurees() {
        minutes = new int[d.lecons.length];
        long somme = 0;
        for (int l = 0; l < minutes.length; l++) {
            Donnees.Lecon lecon = d.lecons[l];
            minutes[l] = dureeNominale(lecon);
            somme += minutes[l];
            for (int u : lecon.ressources) {
                if (u >= d.groupes) break;
                totalParFeuille[u] += minutes[l];
            }
        }
        total = somme;
    }

    boolean aDesPaquets() {
        return synchrones.length > 0;
    }

    long coutPlace() {
        return part.cout();
    }

    private int dureeNominale(Donnees.Lecon lecon) {
        int meilleure = Integer.MAX_VALUE, simple = Integer.MAX_VALUE;
        for (Grille.Creneau c : d.grille.creneaux) {
            simple = Math.min(simple, c.fin() - c.debut());
            if (lecon.horaireValide(c)) {
                int fin = lecon.longueur == 0 ? c.fin() : c.finDouble();
                meilleure = Math.min(meilleure, fin - c.debut());
            }
        }
        if (meilleure != Integer.MAX_VALUE) return meilleure;
        return simple == Integer.MAX_VALUE ? 0 : (1 + lecon.longueur) * simple;
    }

    boolean conserver(Etat courant) {
        Etat candidat = sansMoities(courant);
        if (candidat.dur() != 0 || candidat.score[Score.ABSENTE] == 0) return false;
        if (minutes == null) mesurerDurees();
        Part suivante = calculer(candidat);
        if (part != null && comparer(suivante, part) <= 0) return false;
        part = suivante;
        creneaux = candidat.creneau.clone();
        salles = candidat.salle.clone();
        cout = candidat.cout();
        return true;
    }

    private Etat sansMoities(Etat courant) {
        if (!aDesPaquets()) return courant;
        BitSet retraits = new BitSet(d.lecons.length);
        int avant;
        do {
            avant = retraits.cardinality();
            for (Declarations.Paquet paquet : synchrones) {
                int etat = presence(courant, paquet.a(), retraits) | presence(courant, paquet.b(), retraits);
                if (etat != 3) continue;
                retirer(paquet.a(), retraits);
                retirer(paquet.b(), retraits);
            }
        } while (retraits.cardinality() > avant);
        if (retraits.isEmpty()) return courant;
        // Rejouer les placements restants recalcule notamment les nouvelles voisines de h12.
        Etat candidat = new Etat(d);
        for (int l = 0; l < d.lecons.length; l++) {
            if (courant.creneau[l] >= 0 && !retraits.get(l)) candidat.poser(l, courant.creneau[l], courant.salle[l]);
        }
        return candidat;
    }

    private int presence(Etat courant, int[] cote, BitSet retraits) {
        int etat = 0;
        for (int l : cote) {
            if (!d.lecons[l].fixe) etat |= courant.creneau[l] < 0 || retraits.get(l) ? 1 : 2;
        }
        return etat;
    }

    private void retirer(int[] cote, BitSet retraits) {
        for (int l : cote) if (!d.lecons[l].fixe) retraits.set(l);
    }

    private Part calculer(Etat candidat) {
        Arrays.fill(placesParFeuille, 0);
        long place = 0, preferences = 0;
        for (int l = 0; l < minutes.length; l++) {
            if (candidat.creneau[l] < 0) continue;
            Donnees.Lecon lecon = d.lecons[l];
            place += minutes[l];
            preferences += lecon.meilleurSouhait;
            for (int u : lecon.ressources) {
                if (u >= d.groupes) break;
                placesParFeuille[u] += minutes[l];
            }
        }
        long pirePlace = 0, pireTotal = 0;
        for (int u = 0; u < d.groupes; u++) {
            if (totalParFeuille[u] != 0
                    && (pireTotal == 0 || comparerFractions(placesParFeuille[u], totalParFeuille[u], pirePlace, pireTotal) < 0)) {
                pirePlace = placesParFeuille[u];
                pireTotal = totalParFeuille[u];
            }
        }
        long coutPlace = candidat.cout() - (d.preferences - preferences) * d.poids[Score.PREFERE - Score.CAMPUS];
        return pireTotal == 0 ? new Part(place, total, place, coutPlace) : new Part(pirePlace, pireTotal, place, coutPlace);
    }

    private static int comparer(Part a, Part b) {
        int d4 = comparerFractions(a.pirePlace, a.pireTotal, b.pirePlace, b.pireTotal);
        if (d4 != 0) return d4;
        int d3 = Long.compare(a.place, b.place);  // Le dénominateur est commun à tous les essais.
        return d3 != 0 ? d3 : Long.compare(b.cout, a.cout);
    }

    private static int comparerFractions(long a, long b, long c, long d) {
        if ((a | b | c | d) <= Integer.MAX_VALUE) return Long.compare(a * d, b * c);
        return BigInteger.valueOf(a).multiply(BigInteger.valueOf(d))
                .compareTo(BigInteger.valueOf(b).multiply(BigInteger.valueOf(c)));
    }
}
