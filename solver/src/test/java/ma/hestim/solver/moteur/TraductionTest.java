// Compare le N1 produit en mémoire aux références de l'exporteur Python.
package ma.hestim.solver.moteur;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.stream.Stream;

import ma.hestim.solver.domain.EmploiDuTemps;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class TraductionTest {
    static Stream<Arguments> references() {
        return Stream.of(
                Arguments.of("/college-fictif.json", "college-fictif"),
                Arguments.of("/n1/concordance-declarees-e3.json", "concordance-declarees-e3"),
                Arguments.of("/n1/deux-regimes.json", "deux-regimes"),
                Arguments.of("/n1/pinned-room-clash.json", "pinned-room-clash"),
                Arguments.of("/n1/marge-active.json", "marge-active"),
                Arguments.of("/n1/e3b-generation-01.json", "e3b-generation-01"),
                Arguments.of("/n1/e3b-generation-03.json", "e3b-generation-03"));
    }

    @ParameterizedTest
    @MethodSource("references")
    void compareALaReferencePython(String json, String nom) throws IOException {
        try (InputStream probleme = ressource(json); InputStream n1 = ressource("/n1/" + nom + ".n1")) {
            var traduction = Traduction.traduire(ProblemesN1.lire(probleme));
            assertArrayEquals(n1.readAllBytes(), traduction.texte().getBytes(StandardCharsets.US_ASCII), nom);
            assertNotNull(traduction.donnees());
        }
    }

    @Test
    void refuseUnCalendrierDate() {
        var erreur = assertThrows(IllegalArgumentException.class, () -> Traduction.traduire(new ProblemeDate()));
        assertTrue(erreur.getMessage().contains("calendrier daté"));
    }

    public static class ProblemeDate extends EmploiDuTemps {
        public Object getCalendrier() { return new Object(); }
    }

    private InputStream ressource(String chemin) {
        var flux = getClass().getResourceAsStream(chemin);
        assertNotNull(flux, chemin);
        return flux;
    }
}
