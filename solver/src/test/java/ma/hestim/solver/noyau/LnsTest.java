// Vérifie la LNS (MOT-14, P3) : rien hors fenêtre ne bouge, deltas justes, réglage « non » inchangé, taille, acceptation.
package ma.hestim.solver.noyau;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import ma.hestim.solver.noyau.Calcul.Affectations;
import ma.hestim.solver.noyau.Calcul.Resultat;

class LnsTest {
    private static final double SANS = Double.POSITIVE_INFINITY;

    private static String texte(String nom) throws IOException {
        try (var flux = LnsTest.class.getResourceAsStream("/n1/" + nom + ".n1")) {
            return new String(flux.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static Donnees lire(String texte) throws IOException {
        return Donnees.lire(new ByteArrayInputStream(texte.getBytes(StandardCharsets.UTF_8)));
    }

    private static Resultat lancer(Donnees d, long coups, int recherches, boolean lns) {
        return Calcul.lancer(d, coups, SANS, SANS, System.nanoTime(), () -> false, a -> {}, recherches, lns);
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
    @ValueSource(strings = {"college-fictif", "pinned-room-clash", "marge-active", "lns-fenetres"})
    void sansLnsLeTemoinEstCeluiDAujourdhui(String nom) throws IOException {
        Donnees d = lire(texte(nom));
        var avant = Calcul.rechercher(d, 1, 50_000, SANS, SANS, System.nanoTime(), () -> false, (g, e, a) -> {});
        assertThat(placements(lancer(d, 50_000, 1, false).affectations()))
                .isEqualTo(placements(avant.resultat().affectations()));
    }

    @Test
    void avecUnCalendrierLaLnsEstIgnoree() throws IOException {
        String presences = "0 1\n".repeat(8);
        Donnees d = lire(texte("lns-fenetres").replace("VOEUX\n",
                "CALENDRIER_SEMAINES 1 1 1 1 1 1 1\n" + presences + "0 0 0\nVOEUX\n"));
        assertThat(d.calendrier).isNotNull();
        assertThat(placements(lancer(d, 100_000, 1, true).affectations()))
                .isEqualTo(placements(lancer(d, 100_000, 1, false).affectations()));
    }

    @ParameterizedTest
    @ValueSource(strings = {"college-fictif", "pinned-room-clash", "marge-active", "lns-fenetres"})
    void avecLnsLeTemoinPasseG1EtSeRejoue(String nom) throws IOException {
        Donnees d = lire(texte(nom));
        Resultat premier = lancer(d, 300_000, 1, true);
        assertThat(premier.dur()).isZero();
        assertThat(placements(lancer(d, 300_000, 1, true).affectations())).isEqualTo(placements(premier.affectations()));
        assertThat(placements(lancer(d, 300_000, 2, true).affectations())).hasSameSizeAs(placements(premier.affectations()));
    }

    @ParameterizedTest
    @ValueSource(strings = {"college-fictif", "lns-fenetres"})
    void lAlternanceLanceDesFenetresDansLeBudget(String nom) throws IOException {
        Etat etat = new Etat(lire(texte(nom)));
        Execution execution = new Execution(etat, 1, 300_000, 0, SANS, System.nanoTime(), false);
        assertThat(new Construction(execution).construire()).isTrue();
        execution.conserver();
        Lns lns = Lns.alterner(execution);
        assertThat(lns.fenetresEssayees).isPositive();
        assertThat(execution.coups).isEqualTo(300_000);
        assertThat(etat.dur()).isZero();
    }

    /** Contrôle complet à chaque coup (--check 1) : un delta faux avec des gelées lève une exception. */
    @ParameterizedTest
    @ValueSource(strings = {"college-fictif", "lns-fenetres", "marge-active"})
    void uneFenetreNeDeplaceNiEpingleeNiGelee(String nom) throws IOException {
        Donnees d = lire(texte(nom));
        Etat etat = new Etat(d);
        Execution execution = new Execution(etat, 7, Long.MAX_VALUE, 1, SANS, System.nanoTime(), false);
        assertThat(new Construction(execution).construire()).isTrue();
        execution.conserver();
        Lns lns = new Lns(execution);
        for (int i = 0; i < 60; i++) {
            int[] creneaux = etat.creneau.clone(), salles = etat.salle.clone();
            long moyen = etat.moyen(), cout = etat.cout();
            Fenetre fenetre = lns.fenetre(1_000);
            for (int l = 0; l < d.lecons.length; l++) {
                if (fenetre.libre(l)) continue;
                assertThat(etat.creneau[l]).as("leçon %d hors fenêtre", l).isEqualTo(creneaux[l]);
                assertThat(etat.salle[l]).as("salle %d hors fenêtre", l).isEqualTo(salles[l]);
            }
            for (int l = 0; l < d.lecons.length; l++) assertThat(d.lecons[l].fixe && fenetre.libre(l)).isFalse();
            assertThat(etat.dur()).isZero();
            assertThat(Lns.meilleur(moyen, cout, etat.moyen(), etat.cout())).as("jamais pire qu'au départ").isFalse();
            assertThat(lns.taille()).isBetween(Lns.TAILLE_MIN, Lns.TAILLE_MAX);
        }
        assertThat(lns.fenetresEssayees).isEqualTo(60);
    }

    @Test
    void laTailleMonteParPaliersSansDepasser64() {
        List<Integer> suite = new ArrayList<>();
        int taille = Lns.TAILLE_DEPART;
        for (int i = 0; i < 6; i++) suite.add(taille = Lns.apresEchecs(taille));
        assertThat(suite).containsExactly(24, 36, 54, 64, 64, 64);
    }

    @Test
    void laTailleDescendSansPasserSous8() {
        List<Integer> suite = new ArrayList<>();
        int taille = Lns.TAILLE_MAX;
        for (int i = 0; i < 6; i++) suite.add(taille = Lns.apresGain(taille));
        assertThat(suite).containsExactly(42, 28, 18, 12, 8, 8);
    }

    @Test
    void dixEchecsDeSuiteFontMonterLaTaille() throws IOException {
        Etat etat = new Etat(lire(texte("lns-fenetres")));
        Execution execution = new Execution(etat, 3, Long.MAX_VALUE, 0, SANS, System.nanoTime(), false);
        assertThat(new Construction(execution).construire()).isTrue();
        execution.conserver();
        Lns lns = new Lns(execution);
        for (int i = 0; i < 400; i++) {
            long gains = lns.gains;
            int avant = lns.taille();
            lns.fenetre(500);
            int apres = lns.taille();
            if (lns.gains > gains) assertThat(apres).isEqualTo(Lns.apresGain(avant));
            else assertThat(apres).isIn(avant, Lns.apresEchecs(avant));
        }
        assertThat(lns.taille()).isEqualTo(Lns.TAILLE_MAX);
    }

    @Test
    void lEgaliteAvecLeTemoinEstAcceptee() {
        assertThat(Lns.garderFinal(5, 100, 5, 100)).isTrue();
        assertThat(Lns.garderFinal(5, 100, 5, 99)).isTrue();
        assertThat(Lns.garderFinal(5, 100, 5, 101)).isFalse();
    }

    @Test
    void unNiveauMoyenPlusHautEstRefuseMemeMoinsCher() {
        assertThat(Lns.garderFinal(5, 100, 6, 0)).isFalse();
        assertThat(Lns.garderFinal(5, 100, 4, 500)).isTrue();
        assertThat(Lns.meilleur(5, 100, 5, 100)).isFalse();
        assertThat(Lns.meilleur(4, 500, 5, 100)).isTrue();
    }

    @Test
    void leBudgetDUneFenetreEstEnCoups() {
        assertThat(Lns.COUPS_MIN_FENETRE).isEqualTo(5_000);
        assertThat(Lns.budget(8, Lns.COUPS_MIN_FENETRE)).isEqualTo(5_000);
        assertThat(Lns.budget(64, Lns.COUPS_MIN_FENETRE)).isEqualTo(5_000);
        assertThat(Lns.budget(120, Lns.COUPS_MIN_FENETRE)).isEqualTo(6_000);
        assertThat(Lns.budget(64, 1_000)).isEqualTo(3_200);
    }

    /** Ablations du banc : un seul type tiré ; F4 autour d'une leçon sans salle retombe sur F2 (fiche, précision 2). */
    @Test
    void leReglageDuBancRestreintLesTypesEtLaTaille() throws IOException {
        Etat etat = new Etat(lire(texte("college-fictif")));
        Execution execution = new Execution(etat, 5, Long.MAX_VALUE, 0, SANS, System.nanoTime(), false);
        assertThat(new Construction(execution).construire()).isTrue();
        execution.conserver();
        var f2 = new Lns(execution, new Lns.Reglage(true, false, 8, 500));
        var f4 = new Lns(execution, new Lns.Reglage(false, true, 32, 500));
        assertThat(f2.taille()).isEqualTo(8);
        assertThat(f4.taille()).isEqualTo(32);
        for (int i = 0; i < 50; i++) {
            assertThat(f2.tirerType()).isEqualTo(Fenetres.F2);
            assertThat(f4.tirerType()).isEqualTo(Fenetres.F4);
        }
        assertThatThrownBy(() -> new Lns.Reglage(false, false, 16, 500)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new Lns.Reglage(true, true, 65, 500)).isInstanceOf(IllegalArgumentException.class);
    }
}
