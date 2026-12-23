// Assemble les lignes et les listes comptées du format N1 en mémoire.
package ma.hestim.solver.moteur;

import java.util.Collection;
import java.util.StringJoiner;

final class EcritureN1 {
    private final StringBuilder texte = new StringBuilder();
    private StringJoiner ligne = new StringJoiner(" ");

    void valeurs(Object... valeurs) {
        for (Object valeur : valeurs) ligne.add(valeur.toString());
    }

    void liste(Collection<Integer> nombres) {
        valeurs(nombres.size());
        for (int nombre : nombres) ligne.add(Integer.toString(nombre));
    }

    void ligne(Object... valeurs) {
        valeurs(valeurs);
        fin();
    }

    void fin() {
        texte.append(ligne).append('\n');
        ligne = new StringJoiner(" ");
    }

    @Override public String toString() {
        return texte.toString();
    }
}
