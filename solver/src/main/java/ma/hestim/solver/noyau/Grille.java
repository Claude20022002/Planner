// Prépare les intervalles, leurs intersections et les rangs des créneaux.
package ma.hestim.solver.noyau;
import java.io.IOException;
import java.util.Arrays;
import java.util.Comparator;
import java.util.stream.IntStream;

final class Grille {
    record Creneau(int jour, int debut, int fin, int rang, int regime, int suivant, int finDouble) {}
    record Position(int jour, int debut, int fin, int rang, int dernier, int occupation) {
        int duree() {
            return fin - debut;
        }

        boolean chevauche(Position autre) {
            return jour == autre.jour && debut < autre.fin && autre.debut < fin;
        }
    }

    final Creneau[] creneaux;
    final Position[] positions;
    final int[][] chevauchements;
    final boolean[][] chevauche;
    final int[] temps, ordre, rangs, premierRang, dernierRang;

    Grille(Lecture entree, int nombre) throws IOException {
        creneaux = new Creneau[nombre];
        positions = new Position[nombre * 2];
        for (int i = 0; i < nombre; i++) {
            int[] c = entree.entiers(7);
            creneaux[i] = new Creneau(c[0], c[1], c[2], c[3], c[4], c[5], c[6]);
            positions[2 * i] = new Position(c[0], c[1], c[2], c[3], c[3], 1);
            int doubleRang = c[3] + (c[5] >= 0 ? 1 : 0);
            positions[2 * i + 1] = new Position(c[0], c[1], c[6], c[3], doubleRang, 1 + doubleRang - c[3]);
        }
        int n = positions.length;
        rangs = Arrays.stream(positions).flatMapToInt(p -> IntStream.of(p.rang, p.dernier)).distinct().sorted().toArray();
        premierRang = new int[n];
        dernierRang = new int[n];
        chevauchements = new int[n][];
        chevauche = new boolean[n][n];
        ordre = new int[n];
        temps = new int[n];
        Integer[] chronologie = IntStream.range(0, n).boxed().toArray(Integer[]::new);
        Arrays.sort(chronologie, Comparator.comparingInt((Integer p) -> positions[p].jour)
                .thenComparingInt(p -> positions[p].debut).thenComparingInt(p -> positions[p].fin));
        int classe = 0, instant = 0;
        for (int i = 0; i < n; i++) {
            int p = chronologie[i];
            Position courant = positions[p];
            if (i > 0) {
                Position precedent = positions[chronologie[i - 1]];
                if (courant.jour != precedent.jour || courant.debut != precedent.debut) instant++;
                if (courant.jour != precedent.jour || courant.debut != precedent.debut || courant.fin != precedent.fin) classe++;
            }
            ordre[p] = classe;
            temps[p] = instant;
            premierRang[p] = Arrays.binarySearch(rangs, courant.rang);
            dernierRang[p] = Arrays.binarySearch(rangs, courant.dernier);
            int[] voisins = new int[n];
            int total = 0;
            for (int autre = 0; autre < n; autre++) {
                if (courant.chevauche(positions[autre])) {
                    chevauche[p][autre] = true;
                    voisins[total++] = autre;
                }
            }
            chevauchements[p] = Arrays.copyOf(voisins, total);
        }
    }
}
