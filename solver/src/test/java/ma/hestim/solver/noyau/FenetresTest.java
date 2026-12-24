// Vérifie les fenêtres de la LNS (MOT-14, P3) : contenu exact de F2 et F4, troncature par pénalité, aucune épinglée.
package ma.hestim.solver.noyau;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.util.stream.IntStream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Problème écrit à la main ({@code lns-fenetres.n1}) : créneaux 0 et 1 le matin du jour 0, 2 et 3 l'après-midi,
 * 4 à 7 le jour 1 ; salles 0 et 1 (30 places, type 0) forment une classe, la 2 (60 places) et la 3 (type 1) une
 * chacune. Cours : CM 0 et 7 (enseignement 0) liés aux TD 1 et 2 (enseignement 1) ; enseignement 2 = leçons 3 et
 * 4, la 4 épinglée au créneau 1 en salle 0 ; enseignement 3 = leçons 5 (à distance) et 6.
 */
class FenetresTest {
    private Donnees d;
    private Fenetres fenetres;

    @BeforeEach
    void lire() throws IOException {
        d = Donnees.lire(FenetresTest.class.getResourceAsStream("/n1/lns-fenetres.n1"));
        fenetres = new Fenetres(d);
    }

    /** l0 (c0, s0), l1 (c1, s1), l2 (c2, s0, après-midi), l3 (c0, s1), l4 épinglée (c1, s0), l5 à distance (c4),
     *  l6 (c1, s2), l7 (c3, s3). Les collisions ne comptent pas ici : seules les positions servent. */
    private Etat placer() {
        Etat etat = new Etat(d);
        int[][] p = {{0, 0}, {1, 1}, {2, 0}, {0, 1}, {1, 0}, {4, -1}, {1, 2}, {3, 3}};
        for (int l = 0; l < p.length; l++) etat.poser(l, p[l][0], p[l][1]);
        return etat;
    }

    @Test
    void lesDemiJourneesSeCoupentATreizeHeures() {
        assertThat(IntStream.range(0, 8).map(c -> Fenetres.demiJournee(d.grille, c)).toArray())
                .containsExactly(0, 0, 1, 1, 2, 2, 3, 3);
    }

    @Test
    void lesClassesDeSallesSuiventLeTypeEtLaCapacite() {
        assertThat(fenetres.classe(0)).isEqualTo(fenetres.classe(1));
        assertThat(fenetres.classe(2)).isNotEqualTo(fenetres.classe(0));
        assertThat(fenetres.classe(3)).isNotIn(fenetres.classe(0), fenetres.classe(2));
    }

    @Test
    void f2PrendLeCoursEntierAvecSesCmEtTd() {
        Etat etat = placer();
        assertThat(fenetres.naturelle(Fenetres.F2, etat, 1)).containsExactly(0, 1, 2, 7);
        assertThat(fenetres.naturelle(Fenetres.F2, etat, 0)).containsExactly(0, 1, 2, 7);
        assertThat(fenetres.naturelle(Fenetres.F2, etat, 7)).containsExactly(0, 1, 2, 7);
    }

    @Test
    void f2EcarteLEpinglee() {
        assertThat(fenetres.naturelle(Fenetres.F2, placer(), 3)).containsExactly(3);
    }

    @Test
    void f4PrendLaClasseDeSallesALaDemiJournee() {
        Etat etat = placer();
        // Matin du jour 0, salles 0 et 1 : l0, l1, l3 ; l4 est épinglée, l2 est l'après-midi, l6 en salle 2.
        assertThat(fenetres.naturelle(Fenetres.F4, etat, 0)).containsExactly(0, 1, 3);
        assertThat(fenetres.naturelle(Fenetres.F4, etat, 2)).containsExactly(2);
        assertThat(fenetres.naturelle(Fenetres.F4, etat, 7)).containsExactly(7);
    }

    @Test
    void f4SansSalleDevientF2() {
        assertThat(fenetres.naturelle(Fenetres.F4, placer(), 5)).containsExactly(5, 6);
    }

    @Test
    void laTroncatureGardeLesPlusPenalisees() {
        Etat etat = new Etat(d);
        // l2 et l7 (10 élèves) en salle de 60 : pénalité de taille ; l0 et l1 (30 élèves) en salle de 30.
        etat.poser(0, 0, 0);
        etat.poser(1, 1, 1);
        etat.poser(2, 4, 2);
        etat.poser(7, 5, 2);
        long p0 = Voisinages.penalite(etat, 0), p1 = Voisinages.penalite(etat, 1);
        assertThat(Voisinages.penalite(etat, 2)).isGreaterThan(Math.max(p0, p1));
        assertThat(Voisinages.penalite(etat, 7)).isGreaterThan(Math.max(p0, p1));
        // Par ordre d'entrée, on garderait 0 et 1.
        assertThat(Fenetres.tronquer(etat, new int[]{0, 1, 2, 7}, 2)).containsExactly(2, 7);
        assertThat(Fenetres.tronquer(etat, new int[]{0, 1, 2, 7}, 4)).containsExactly(0, 1, 2, 7);
    }

    @Test
    void aEgaliteLaTroncatureGardeLesPlusPetitsIndices() {
        Etat etat = new Etat(d);
        etat.poser(0, 0, 0);
        etat.poser(1, 4, 1);
        assertThat(Voisinages.penalite(etat, 0)).isEqualTo(Voisinages.penalite(etat, 1));
        assertThat(Fenetres.tronquer(etat, new int[]{0, 1}, 1)).containsExactly(0);
    }

    @Test
    void laFenetreConstruiteNeLibereNiEpingleeNiPlusQueSaTaille() {
        Etat etat = placer();
        for (int type : new int[]{Fenetres.F2, Fenetres.F4}) {
            for (int depart = 0; depart < d.lecons.length; depart++) {
                if (d.lecons[depart].fixe) continue;
                Fenetre fenetre = fenetres.construire(type, etat, depart, 2);
                assertThat(fenetre.mobiles.length).isBetween(1, 2);
                assertThat(fenetre.libre(4)).isFalse();
                for (int l : fenetre.mobiles) assertThat(d.lecons[l].fixe).isFalse();
            }
        }
    }
}
