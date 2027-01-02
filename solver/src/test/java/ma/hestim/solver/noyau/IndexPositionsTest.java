// Vérifie que l'index des séances par position (MOT-14, P2) propose exactement les mêmes coups qu'avant.
package ma.hestim.solver.noyau;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.BitSet;
import java.util.SplittableRandom;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class IndexPositionsTest {
    private static final int JOURS = 5, RANGS = 6, SALLES = 6, ENSEIGNANTS = 12, COUPS = 30_000;

    /** Même état, même graine : chaque proposition doit être identique à celle de la copie d'avant l'index. */
    @ParameterizedTest(name = "{0} leçons, {1} groupes, épinglées {2}, fenêtre {3}")
    @CsvSource({"70, 3, false, false, 11", "200, 8, true, false, 12", "200, 8, true, true, 13"})
    void proposeLesMemesCoupsQuAvant(int lecons, int groupes, boolean epinglees, boolean fenetre, long graine)
            throws IOException {
        Donnees d = probleme(lecons, groupes, epinglees, new SplittableRandom(graine));
        SplittableRandom tirage = new SplittableRandom(graine + 100);
        Etat etat = new Etat(d);
        for (int l = 0; l < lecons; l++) {  // Placement complet, comme au départ du recuit ; fautes permises.
            Donnees.Lecon lecon = d.lecons[l];
            etat.poser(l, lecon.choixC[tirage.nextInt(lecon.choixC.length)], lecon.choixS[tirage.nextInt(lecon.choixS.length)]);
        }
        BitSet selection = new BitSet();
        for (int l = 0; fenetre && l < lecons; l++) if (tirage.nextInt(5) < 3) selection.set(l);
        Fenetre gelees = fenetre ? new Fenetre(d, selection) : null;
        var apres = new Voisinages(etat, new SplittableRandom(graine + 200), Strategie.FILTRE, gelees);
        var avant = new VoisinagesAvant(etat, new SplittableRandom(graine + 200), Strategie.FILTRE, gelees);
        int chaines = 0, doubles = 0;
        for (int k = 0; k < COUPS; k++) {
            int type = apres.proposer();
            assertThat(avant.proposer()).as("type du coup %d", k).isEqualTo(type);
            assertThat(texte(apres.coup)).as("coup %d", k).isEqualTo(texte(avant.coup));
            assertThat(apres.refusGeles).as("refus de gelées au coup %d", k).isEqualTo(avant.refusGeles);
            if (type == 3 && apres.coup.taille > 1) chaines++;
            if (type >= 2 && contientUneDouble(d, apres.coup)) doubles++;
            if (tirage.nextInt(4) == 0) appliquer(apres.coup);
            if (k % 500 == 0) verifierIndex(d, etat);
        }
        verifierIndex(d, etat);
        assertThat(chaines).as("chaînes de Kempe de plus d'une leçon").isPositive();
        assertThat(doubles).as("chaînes et réaffectations qui emmènent une séance double").isPositive();
    }

    private static String texte(Coup coup) {
        int n = coup.taille;
        return Arrays.toString(Arrays.copyOf(coup.lecons, n)) + Arrays.toString(Arrays.copyOf(coup.creneaux, n))
                + Arrays.toString(Arrays.copyOf(coup.salles, n));
    }

    private static boolean contientUneDouble(Donnees d, Coup coup) {
        for (int i = 1; i < coup.taille; i++) if (d.lecons[coup.lecons[i]].longueur == 1) return true;
        return false;
    }

    /** Applique le coup comme le recuit quand il l'accepte : tout retirer, puis tout poser. */
    private static void appliquer(Coup coup) {
        coup.vider();
        coup.poser();
    }

    private static void verifierIndex(Donnees d, Etat etat) {
        for (int c = 0; c < d.grille.creneaux.length; c++) {
            long[] attendu = new long[d.mots];
            for (int l = 0; l < d.lecons.length; l++) if (etat.creneau[l] == c) attendu[l >>> 6] |= 1L << l;
            for (int w = 0; w < d.mots; w++) {
                assertThat(etat.auCreneau(c, w)).as("index du créneau %d, mot %d", c, w).isEqualTo(attendu[w]);
            }
        }
    }

    /** Problème N1 fictif : 5 jours de 6 créneaux, des séances doubles (une sur trois), des indisponibilités. */
    private static Donnees probleme(int lecons, int groupes, boolean epinglees, SplittableRandom tirage)
            throws IOException {
        int creneaux = JOURS * RANGS, voeux = 10;
        StringBuilder n1 = new StringBuilder();
        n1.append("N1 ").append(lecons).append(' ').append(creneaux).append(' ').append(SALLES).append(' ')
                .append(groupes).append(' ').append(ENSEIGNANTS).append(' ').append(lecons / 2).append(" 1 ").append(voeux)
                .append("\nPOIDS 10 20 5 5 3 1 5 1 2\nLIMITES 480 480\nCRENEAUX\n");
        for (int c = 0; c < creneaux; c++) {
            int rang = c % RANGS, debut = 480 + 100 * rang, dernier = rang == RANGS - 1 ? 1 : 0;
            n1.append(c / RANGS).append(' ').append(debut).append(' ').append(debut + 90).append(' ').append(rang + 1)
                    .append(" 0 ").append(dernier == 1 ? -1 : c + 1).append(' ').append(debut + 90 + 100 * (1 - dernier))
                    .append('\n');
        }
        n1.append("SALLES\n");
        for (int capacite : new int[]{30, 40, 60, 80, 100, 150}) {
            n1.append(capacite).append(' ').append(capacite).append(" 0 0 0 0 0\n");
        }
        n1.append("TRAJETS\n0\nVOEUX\n");
        for (int i = 0; i < voeux; i++) {
            n1.append(tirage.nextInt(ENSEIGNANTS)).append(' ').append(tirage.nextInt(creneaux)).append(" 0 1\n");
        }
        n1.append("LECONS\n");
        for (int l = 0; l < lecons; l++) {
            int longueur = tirage.nextInt(3) == 0 ? 1 : 0;
            boolean fixe = epinglees && tirage.nextInt(20) == 0;
            int fixeC = fixe ? tirage.nextInt(JOURS) * RANGS + tirage.nextInt(RANGS - 1) : -1;
            n1.append(l / 2).append(" 0 -1 ").append(longueur).append(' ').append(10 + tirage.nextInt(20))
                    .append(" -1 0 ").append(fixe ? 1 : 0).append(' ').append(fixeC).append(' ')
                    .append(fixe ? 5 : -1).append(" -1 -1\n");
            n1.append("2 ").append(tirage.nextInt(groupes)).append(' ').append(groupes + tirage.nextInt(ENSEIGNANTS))
                    .append(" 0 0\n");
        }
        n1.append("DECLAREES 0\n");
        return Donnees.lire(new ByteArrayInputStream(n1.toString().getBytes(StandardCharsets.US_ASCII)));
    }
}
