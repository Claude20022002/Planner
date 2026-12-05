// Sélectionne au plus une variante lors d'une campagne d'ablation.
package ma.hestim.solver.noyau;
enum Strategie {
    BASE, GUIDE, FILTRE, ETALONNAGE, DESCENTE, OSCILLE, KEMPE;

    boolean filtre() {
        return this == FILTRE || this == OSCILLE || this == KEMPE;
    }
}
