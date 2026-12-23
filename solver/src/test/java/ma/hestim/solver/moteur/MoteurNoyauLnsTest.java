// Vérifie le réglage SOLVER_LNS du noyau (MOT-14, P3) : « non » par défaut, « oui » ou « non » seulement.
package ma.hestim.solver.moteur;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class MoteurNoyauLnsTest {
    @Test
    void parDefautLaLnsEstCoupee() {
        var moteur = new MoteurNoyau(null, null, 1, 1);
        try {
            assertThat(moteur.lns()).isFalse();
        } finally {
            moteur.fermer();
        }
    }

    @Test
    void ouiActiveLaLns() {
        var moteur = new MoteurNoyau(null, null, 1, 1, " Oui ");
        try {
            assertThat(moteur.lns()).isTrue();
        } finally {
            moteur.fermer();
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "true", "1", "peut-être"})
    void touteAutreValeurEstRefusee(String valeur) {
        assertThatThrownBy(() -> MoteurNoyau.lireLns(valeur))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("SOLVER_LNS");
    }

    @Test
    void nonEstLu() {
        assertThat(MoteurNoyau.lireLns("NON")).isFalse();
    }
}
