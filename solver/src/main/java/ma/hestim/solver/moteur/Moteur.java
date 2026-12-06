// Contrat des calculs en arrière-plan, commun aux deux moteurs du service.
package ma.hestim.solver.moteur;

import java.time.Duration;
import java.util.Map;

import ma.hestim.solver.domain.EmploiDuTemps;

public interface Moteur {
    String TIMEFOLD = "timefold";
    String NOYAU = "noyau";

    /** Lance un problème dont le contrôleur a vérifié les bornes. */
    Calcul lancer(String id, EmploiDuTemps probleme, Duree duree);

    interface Calcul {
        Etat etat();
        boolean actif();
        void arreter();
    }

    record Duree(Duration totale, Duration sansProgres) {
        public static Duree de(int secondes) {
            return new Duree(Duration.ofSeconds(secondes), Duration.ofSeconds(Math.max(5, Math.min(20, secondes / 3))));
        }
    }

    record Etat(String statut, Map<String, Object> donnees, String utilise, String raisonRelais) {
        public Etat(String statut, Map<String, Object> donnees, String utilise) {
            this(statut, donnees, utilise, null);
        }
    }
}
