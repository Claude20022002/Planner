// Lit les problèmes du test et de la recette avec la désérialisation de l'API.
package ma.hestim.solver.moteur;

import java.io.InputStream;

import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.rest.ProblemeRecu;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

final class ProblemesN1 {
    private static final JsonMapper JSON = JsonMapper.builder()
            .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
            .disable(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES)
            .build();

    private ProblemesN1() {}

    static EmploiDuTemps lire(InputStream flux) {
        var probleme = JSON.readValue(flux, EmploiDuTemps.class);
        String refus = ProblemeRecu.verifier(probleme);
        if (refus != null) throw new IllegalArgumentException(refus);
        return probleme;
    }
}
