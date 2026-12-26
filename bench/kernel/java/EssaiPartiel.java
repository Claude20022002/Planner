// Présente au sélectionneur des instantanés successifs pour les épreuves de construction.
package ma.hestim.solver.noyau;
import java.io.IOException;
import java.nio.file.Path;

public final class EssaiPartiel {
    private EssaiPartiel() {}

    public static void main(String[] args) throws IOException {
        Donnees d = Donnees.lire(Path.of(args[0]));
        MeilleurPartiel meilleur = new MeilleurPartiel(d);
        try (Lecture entree = new Lecture(Path.of(args[1]))) {
            int nombre = entree.entier();
            for (int i = 0; i < nombre; i++) {
                Etat etat = new Etat(d);
                for (int l = 0; l < d.lecons.length; l++) {
                    int c = entree.entier(), s = entree.entier();
                    if (c >= 0) etat.poser(l, c, s);
                }
                meilleur.conserver(etat);
            }
        }
        if (meilleur.creneaux == null) return;
        System.out.println(meilleur.coutPlace());
        for (int l = 0; l < d.lecons.length; l++) {
            System.out.printf("%d %d %d%n", l, meilleur.creneaux[l], meilleur.salles[l]);
        }
    }
}
