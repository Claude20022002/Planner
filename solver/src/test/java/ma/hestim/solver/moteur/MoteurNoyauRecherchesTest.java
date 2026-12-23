// Vérifie le réglage des recherches du noyau (MOT-14, P1) : 1 par défaut, repli à 1 quand un autre calcul tourne.
package ma.hestim.solver.moteur;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class MoteurNoyauRecherchesTest {
    @Test
    void parDefautUneSeuleRecherche() {
        var moteur = new MoteurNoyau(null, null, 1);
        try {
            assertThat(moteur.recherchesPour(1)).isEqualTo(1);
        } finally {
            moteur.fermer();
        }
    }

    @Test
    void unCalculSeulPrendLeReglageEtUnSecondUneRecherche() {
        var moteur = new MoteurNoyau(null, null, 2, 2);
        try {
            assertThat(moteur.recherchesPour(1)).isEqualTo(2);
            assertThat(moteur.recherchesPour(2)).isEqualTo(1);
            assertThat(moteur.recherchesPour(3)).isEqualTo(1);
        } finally {
            moteur.fermer();
        }
    }

    @Test
    void refuseMoinsDUneRecherche() {
        assertThatThrownBy(() -> new MoteurNoyau(null, null, 1, 0)).isInstanceOf(IllegalArgumentException.class);
    }
}
