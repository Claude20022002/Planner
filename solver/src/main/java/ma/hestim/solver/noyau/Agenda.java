// Indexe les leçons logées d'une ressource dans l'ordre départagé du vérificateur.
package ma.hestim.solver.noyau;
import java.util.Arrays;

final class Agenda {
    private int[] cles = new int[4];
    private int taille;

    int chercher(int cle) {
        return Arrays.binarySearch(cles, 0, taille, cle);
    }

    int avant(int index) {
        return index == 0 ? -1 : cles[index - 1];
    }

    int apres(int index) {
        return index == taille ? -1 : cles[index];
    }

    int taille() {
        return taille;
    }

    void ajouter(int cle, int index) {
        if (taille == cles.length) cles = Arrays.copyOf(cles, 2 * taille);
        System.arraycopy(cles, index, cles, index + 1, taille - index);
        cles[index] = cle;
        taille++;
    }

    void retirer(int index) {
        taille--;
        System.arraycopy(cles, index + 1, cles, index, taille - index);
    }
}
