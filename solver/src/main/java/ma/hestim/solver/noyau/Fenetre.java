// Sélectionne les leçons libres du recuit sans modifier leur épinglage.
package ma.hestim.solver.noyau;
import java.util.BitSet;
import java.util.stream.IntStream;

final class Fenetre {
    private final BitSet libres;
    final int[] mobiles;

    Fenetre(Donnees donnees, BitSet selection) {
        libres = new BitSet(donnees.lecons.length);
        mobiles = IntStream.range(0, donnees.lecons.length)
                .filter(l -> !donnees.lecons[l].fixe && (selection == null || selection.get(l)))
                .toArray();
        for (int l : mobiles) libres.set(l);
    }

    boolean libre(int lecon) {
        return libres.get(lecon);
    }
}
