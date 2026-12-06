package ma.hestim.solver.domain;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Marge de capacité d'une salle : en pourcentage, en places, ou les deux (la plus petite l'emporte).
 * Un champ absent ne borne rien ; les deux absents : aucune marge.
 */
public record Tolerance(@JsonProperty("relative_pct") Integer pourcent, @JsonProperty("places") Integer places) {

    /** Places admises au-delà de la capacité nominale. */
    int marge(int capacite) {
        if (pourcent == null) {
            return places == null ? 0 : places;
        }
        int relative = (int) ((long) capacite * pourcent / 100);
        return places == null ? relative : Math.min(relative, places);
    }

    /** Pourcentage de 0 à 100, places positives. */
    public boolean valide() {
        return (pourcent == null || pourcent >= 0 && pourcent <= 100) && (places == null || places >= 0);
    }
}
