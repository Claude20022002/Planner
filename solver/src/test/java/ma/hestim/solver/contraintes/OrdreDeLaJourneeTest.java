package ma.hestim.solver.contraintes;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;

import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Parametres;

/**
 * Non-régression de MOT-14 : le décompte d'une journée ne dépend pas de l'ordre de lecture de deux
 * leçons qui commencent ensemble. Sinon le score dépend de l'historique des coups, et Timefold
 * arrête le calcul (« Solver corruption was detected »).
 */
class OrdreDeLaJourneeTest extends GrilleDeTest {

    private final Set<Long> enseignant = Set.of(10L);
    private final Set<Long> groupe = Set.of(100L);

    @Test
    void lesTrajetsNeDependentPasDeLOrdreDeLecture() {
        Lecon premiere = lecon(lun1, g1, enseignant, groupe);
        Lecon memeCampus = lecon(lun2, g2, enseignant, groupe);
        Lecon autreCampus = lecon(lun2, st, enseignant, groupe);
        Parametres p = new Parametres();
        assertThat(ContraintesEmploiDuTemps.trajetsTropCourts(List.of(premiere, memeCampus, autreCampus), p))
                .isEqualTo(ContraintesEmploiDuTemps.trajetsTropCourts(List.of(autreCampus, memeCampus, premiere), p));
    }

    @Test
    void lesChangementsDeSalleNeDependentPasDeLOrdreDeLecture() {
        Lecon premiere = lecon(lun1, g1, enseignant, groupe);
        Lecon memeSalle = lecon(lun2, g1, enseignant, groupe);
        Lecon autreSalle = lecon(lun2, g2, enseignant, groupe);
        assertThat(UsageDesSalles.changementsDeSalle(List.of(premiere, memeSalle, autreSalle)))
                .isEqualTo(UsageDesSalles.changementsDeSalle(List.of(autreSalle, memeSalle, premiere)));
    }
}
