// Vérifie le portefeuille de graines (MOT-14, P1) : chemin d'avant à 1 recherche, choix, échecs, arrêt, progrès.
package ma.hestim.solver.noyau;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BooleanSupplier;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import ma.hestim.solver.noyau.Calcul.Affectations;
import ma.hestim.solver.noyau.Calcul.Recherche;
import ma.hestim.solver.noyau.Calcul.Resultat;

class PortefeuilleTest {
    private static final long COUPS = 20_000;
    private static final double SANS = Double.POSITIVE_INFINITY;

    private static Donnees lire(String nom) throws IOException {
        return Donnees.lire(PortefeuilleTest.class.getResourceAsStream("/n1/" + nom + ".n1"));
    }

    private static Recherche seule(Donnees d, long graine) {
        return seule(d, graine, COUPS);
    }

    private static Recherche seule(Donnees d, long graine, long coups) {
        return Calcul.rechercher(d, graine, coups, SANS, SANS, System.nanoTime(), () -> false, (g, e, a) -> {});
    }

    private static Resultat portefeuille(Donnees d, int k, BooleanSupplier arret) {
        return portefeuille(d, k, arret, COUPS);
    }

    private static Resultat portefeuille(Donnees d, int k, BooleanSupplier arret, long coups) {
        return Calcul.lancer(d, coups, SANS, SANS, System.nanoTime(), arret, a -> {}, k);
    }

    private static List<Integer> placements(Affectations a) {
        List<Integer> liste = new ArrayList<>();
        for (int l = 0; l < a.taille(); l++) {
            liste.add(a.creneau(l));
            liste.add(a.salle(l));
        }
        return liste;
    }

    @ParameterizedTest
    @ValueSource(strings = {"college-fictif", "pinned-room-clash", "marge-active"})
    void uneRechercheRendLeTemoinDeLaGraineUn(String nom) throws IOException {
        Donnees d = lire(nom);
        assertThat(placements(portefeuille(d, 1, () -> false).affectations()))
                .isEqualTo(placements(seule(d, 1).resultat().affectations()));
    }

    /** college-fictif : à 5 000 coups la graine 2 bat la 1 et la 3 bat les deux ; à 2 000, la 3 coûte le moins
     *  mais a un niveau moyen pire, donc la 1 l'emporte. */
    @ParameterizedTest
    @CsvSource({"5000, 2, 2", "5000, 3, 3", "2000, 3, 1", "20000, 2, 1"})
    void plusieursRecherchesRendentLeMeilleurTemoinSeul(long coups, int k, long attendue) throws IOException {
        Donnees d = lire("college-fictif");
        Recherche meilleure = null;
        for (long graine = 1; graine <= k; graine++) {
            Recherche r = seule(d, graine, coups);
            if (meilleure == null || Portefeuille.ORDRE.compare(r, meilleure) < 0) meilleure = r;
        }
        assertThat(meilleure.graine()).isEqualTo(attendue);
        // En parallèle, chaque recherche doit rendre le témoin de sa graine seule : rien n'est partagé en écriture.
        assertThat(placements(portefeuille(d, k, () -> false, coups).affectations()))
                .isEqualTo(placements(meilleure.resultat().affectations()));
    }

    @Test
    void lOrdreClasseLesNonPlaceesPuisLeMoyenPuisLeCoutPuisLaGraine() {
        Recherche partielle = recherche(1, 0, 0, 1), moyen = recherche(0, 2, 0, 1), cout = recherche(0, 1, 9, 2),
                meilleure = recherche(0, 1, 5, 3), egale = recherche(0, 1, 5, 2);
        List<Recherche> liste = new ArrayList<>(List.of(partielle, moyen, cout, meilleure, egale));
        liste.sort(Portefeuille.ORDRE);
        assertThat(liste).containsExactly(egale, meilleure, cout, moyen, partielle);
    }

    private static Recherche recherche(int nonPlacees, long moyen, long cout, long graine) {
        return new Recherche(new Resultat(null, nonPlacees, 0, -moyen, 0, 0), graine, moyen, cout);
    }

    @Test
    void uneRechercheEnEchecNEmpechePasLAutre() throws IOException {
        Donnees d = lire("college-fictif");
        BooleanSupplier panne = () -> {
            if (Thread.currentThread().getName().equals("solveur-noyau-recherche-2")) throw new IllegalStateException("panne");
            return false;
        };
        assertThat(placements(portefeuille(d, 2, panne).affectations()))
                .isEqualTo(placements(seule(d, 1).resultat().affectations()));
        assertThatThrownBy(() -> portefeuille(d, 2, () -> { throw new IllegalStateException("panne"); }))
                .isInstanceOf(IllegalStateException.class).hasMessage("panne");
    }

    @Test
    void unArretDemandeArreteToutesLesRecherches() throws IOException {
        Donnees d = lire("college-fictif");
        long debut = System.nanoTime();
        BooleanSupplier arret = () -> System.nanoTime() - debut > 300_000_000L;
        Calcul.lancer(d, Long.MAX_VALUE, SANS, SANS, debut, arret, a -> {}, 3);
        assertThat((System.nanoTime() - debut) / 1e9).isLessThan(20);
    }

    @Test
    void leProgresPublieNeReculeJamaisApresUnTemoinComplet() throws IOException {
        Donnees d = lire("college-fictif");
        List<Integer> publies = new ArrayList<>();
        var p = new Portefeuille(d, 2, COUPS, SANS, SANS, 0, () -> false, a -> publies.add(a.creneau(0)), false);
        p.publier(2, execution(d, null, 0, 0), affectation(d, 20));       // graine 2 sans témoin : ignoré
        p.publier(1, execution(d, null, 0, 0), affectation(d, 10));       // graine 1 sans témoin : montré
        p.publier(2, execution(d, 5, 10), affectation(d, 21));            // premier témoin complet
        p.publier(1, execution(d, null, 0, 0), affectation(d, 11));       // construction après un témoin : ignorée
        p.publier(1, execution(d, 5, 12), affectation(d, 12));            // plus cher : ignoré
        p.publier(1, execution(d, 5, 9), affectation(d, 13));             // moins cher : montré
        p.publier(2, execution(d, 5, 9), affectation(d, 22));             // égal, graine plus grande : ignoré
        p.publier(2, execution(d, 4, 50), affectation(d, 23));            // meilleur niveau moyen : montré
        assertThat(publies).containsExactly(10, 21, 13, 23);
    }

    private static Execution execution(Donnees d, long moyen, long cout) {
        return execution(d, new int[d.lecons.length], moyen, cout);
    }

    private static Execution execution(Donnees d, int[] temoin, long moyen, long cout) {
        Execution e = new Execution(new Etat(d), 1, 1, 0, SANS, 0, false);
        e.meilleursC = temoin;
        e.moyen = moyen;
        e.cout = cout;
        return e;
    }

    private static Affectations affectation(Donnees d, int marque) {
        int[] creneaux = new int[d.lecons.length];
        creneaux[0] = marque;
        return new Affectations(creneaux, new int[d.lecons.length]);
    }
}
