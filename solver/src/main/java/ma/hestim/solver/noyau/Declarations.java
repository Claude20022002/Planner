// Indexe les règles déclarées par leçon et les plages par salle.
package ma.hestim.solver.noyau;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.BitSet;

final class Declarations {
    static final int PLAGE = 0, SEANCES = 1, HEURES = 2, SUITE = 3, REPARTITION = 4,
            SIMULTANE = 5, MEME_JOUR = 6, SUCCESSION = 7;

    record Regle(int type, int niveau, long poids) {
        int compteur() {
            int famille = switch (type) {
                case PLAGE -> 0;
                case SEANCES, HEURES, SUITE -> 1;
                case REPARTITION -> 2;
                default -> 3;
            };
            return Score.DECLARE + 4 * niveau + famille;
        }

        void ajouter(long[] score, long delta) {
            score[compteur()] += delta;
            if (niveau == 2) score[Score.DECLARE_PONDERE] += delta * poids;
        }
    }

    record Plage(Regle regle, BitSet creneaux, boolean parSalle, int[] salles, int[] lecons) {
        int touches(Grille grille, int c, int longueur) {
            int suivant = grille.creneaux[c].suivant();
            return (creneaux.get(c) ? 1 : 0)
                    + (longueur == 1 && suivant >= 0 && suivant != c && creneaux.get(suivant) ? 1 : 0);
        }
    }

    record Paquet(Regle regle, int seuil, int[] a, int[] b) {}
    record Membre(int paquet, int cotes) {}

    final Plage[] plages;
    final Paquet[] paquets;
    final Membre[][] lecons;
    final Plage[][] plagesLecons, plagesSalles;

    Declarations(Lecture source, Donnees d) throws IOException {
        source.section("DECLAREES");
        int nombre = source.entier();
        ArrayList<Plage>[] fixees = listes(d.lecons.length);
        ArrayList<Plage>[] salles = listes(d.salles.length);
        ArrayList<Membre>[] membres = listes(d.lecons.length);
        var toutesPlages = new ArrayList<Plage>();
        var tousPaquets = new ArrayList<Paquet>();
        for (int i = 0; i < nombre; i++) {
            Regle regle = new Regle(source.entier(), source.entier(), source.entier());
            if (regle.type == PLAGE) {
                boolean parSalle = source.entier() != 0;
                BitSet creneaux = new BitSet();
                for (int c : source.liste()) creneaux.set(c);
                Plage plage = new Plage(regle, creneaux, parSalle, source.liste(), source.liste());
                if (creneaux.isEmpty()) continue;
                toutesPlages.add(plage);
                for (int k : parSalle ? plage.salles : plage.lecons) (parSalle ? salles : fixees)[k].add(plage);
                continue;
            }
            int seuil = source.entier(), taille = source.entier();
            for (int p = 0; p < taille; p++) {
                int[] a = source.liste(), b = source.liste();
                int id = tousPaquets.size();
                tousPaquets.add(new Paquet(regle, seuil, a, b));
                for (int l : a) membres[l].add(new Membre(id, Arrays.binarySearch(b, l) >= 0 ? 3 : 1));
                for (int l : b) if (Arrays.binarySearch(a, l) < 0) membres[l].add(new Membre(id, 2));
            }
        }
        plages = toutesPlages.toArray(Plage[]::new);
        paquets = tousPaquets.toArray(Paquet[]::new);
        lecons = Arrays.stream(membres).map(x -> x.toArray(Membre[]::new)).toArray(Membre[][]::new);
        plagesLecons = Arrays.stream(fixees).map(x -> x.toArray(Plage[]::new)).toArray(Plage[][]::new);
        plagesSalles = Arrays.stream(salles).map(x -> x.toArray(Plage[]::new)).toArray(Plage[][]::new);
    }

    @SuppressWarnings("unchecked")
    private static <T> ArrayList<T>[] listes(int n) {
        var resultat = (ArrayList<T>[])new ArrayList<?>[n];
        Arrays.setAll(resultat, i -> new ArrayList<>());
        return resultat;
    }
}
