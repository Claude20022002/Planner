// Déduit le recuit d'un échantillon des écarts faisables observés en début de recherche.
package ma.hestim.solver.noyau;
import java.util.Arrays;

final class Etalonnage {
    final int echantillon;
    private final int lecons;
    private final long[] hausses;
    private int nombre;

    Etalonnage(int lecons) {
        this.lecons = lecons;
        echantillon = Math.max(500, 4 * lecons);
        hausses = new long[echantillon];
    }

    void observer(long ecart) {
        if (ecart > 0) hausses[nombre++] = ecart;
    }

    double temperature(double defaut) {
        if (nombre == 0) return defaut;
        Arrays.sort(hausses, 0, nombre);
        return hausses[nombre / 2] / Math.log(2);
    }

    long cycle(long defaut) {
        // Vise vingt propositions à la hausse par leçon, au rythme observé pendant l'échantillon.
        if (nombre == 0) return defaut;
        return Math.max(echantillon, 20L * lecons * echantillon / nombre);
    }
}
