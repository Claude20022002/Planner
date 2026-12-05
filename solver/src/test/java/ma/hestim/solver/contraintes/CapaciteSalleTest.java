package ma.hestim.solver.contraintes;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Tolerance;

/** Règles dures de la salle : capacité, type, équipements, et une salle en présentiel. */
class CapaciteSalleTest extends GrilleDeTest {

    @Test
    void capaciteDepasseePenaliseeParTranchesDeDix() {
        // 1 point dès le premier étudiant en trop, puis 1 par tranche de 10 : le solveur préfère
        // déplacer le cours le plus à l'étroit
        Lecon cours = lecon(lun1, petite, Set.of(10L), Set.of(100L));
        cours.setEffectif(10);
        verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(0);
        cours.setEffectif(11);
        verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(1);
        cours.setEffectif(25);
        verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(2);

        // Sans salle, la capacité ne s'applique pas (la règle « salle requise » prend le relais)
        cours.setSalle(null);
        verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(0);
    }

    @Test
    void margeDeCapaciteBorneeEtPlafondDur() {
        // 30 places, 10 % : marge de 3, coûts 2, 8, 26 ; à 34, la règle dure reprend, mesurée sur la limite
        Salle salle = new Salle(50L, "S30", 30, "cours", 1L);
        Lecon cours = lecon(lun1, salle, Set.of(10L), Set.of(100L));
        int[][] cas = {{30, 0, 0}, {31, 0, 2}, {32, 0, 8}, {33, 0, 26}, {34, 1, 0}, {43, 2, 0}};
        salle.setTolerance(new Tolerance(10, 5));
        for (int[] c : cas) {
            cours.setEffectif(c[0]);
            verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(c[1]);
            verifier.verifyThat((c2, f) -> PreferencesEmploiDuTemps.placesEnTrop(f)).given(cours).penalizesBy(c[2]);
        }
        // Le plafond dur borne la marge, et peut abaisser la capacité ; les places bornent le pourcentage
        salle.setPlafondDur(31);
        cours.setEffectif(32);
        verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(1);
        salle.setPlafondDur(25);
        cours.setEffectif(26);
        verifier.verifyThat(ContraintesEmploiDuTemps::capaciteSalle).given(cours).penalizesBy(1);
        salle.setPlafondDur(null);
        salle.setTolerance(new Tolerance(50, 4));
        assertThat(salle.getLimite()).isEqualTo(34);
        salle.setTolerance(new Tolerance(null, 4));
        assertThat(salle.getLimite()).isEqualTo(34);
        salle.setTolerance(new Tolerance(7, null));
        assertThat(salle.getLimite()).isEqualTo(32);
        salle.setTolerance(null);
        assertThat(salle.getLimite()).isEqualTo(30);
        // Grande marge : tiers arrondis au-dessus (10 places : 4, puis 3, puis 3)
        Salle amphi = new Salle(51L, "A", 100, "amphi", 1L);
        amphi.setTolerance(new Tolerance(10, null));
        assertThat(amphi.coutDepassement(105)).isEqualTo(14);
        assertThat(amphi.coutDepassement(110)).isEqualTo(80);
        assertThat(amphi.coutDepassement(111)).isZero();
    }

    @Test
    void typeDeSalle() {
        Lecon tp = lecon(lun1, g1, Set.of(10L), Set.of(100L));
        tp.setTypeSalleRequis("Labo informatique");
        verifier.verifyThat(ContraintesEmploiDuTemps::typeSalle).given(tp).penalizesBy(1);
        tp.setSalle(labo);
        verifier.verifyThat(ContraintesEmploiDuTemps::typeSalle).given(tp).penalizesBy(0);
        // Aucun type demandé : toute salle convient
        Lecon cm = lecon(lun1, labo, Set.of(11L), Set.of(101L));
        verifier.verifyThat(ContraintesEmploiDuTemps::typeSalle).given(cm).penalizesBy(0);
    }

    @Test
    void equipementsDeLaSalle() {
        Lecon tp = lecon(lun1, g1, Set.of(10L), Set.of(100L));
        tp.setEquipementsRequis(Set.of("Vidéoprojecteur", "Postes informatiques"));
        // La salle n'a aucun des équipements demandés, puis un seul des deux : refusée dans les deux cas
        verifier.verifyThat(ContraintesEmploiDuTemps::equipementsSalle).given(tp).penalizesBy(1);
        g1.setEquipements(Set.of("Vidéoprojecteur"));
        verifier.verifyThat(ContraintesEmploiDuTemps::equipementsSalle).given(tp).penalizesBy(1);
        // Tout ce qui est demandé s'y trouve ; un équipement en plus ne gêne pas
        labo.setEquipements(Set.of("Vidéoprojecteur", "Postes informatiques", "Tableau interactif"));
        tp.setSalle(labo);
        verifier.verifyThat(ContraintesEmploiDuTemps::equipementsSalle).given(tp).penalizesBy(0);

        // Rien de demandé, ou pas de salle : la règle ne s'applique pas
        Lecon sansBesoin = lecon(lun1, g2, Set.of(11L), Set.of(101L));
        Lecon sansSalle = lecon(lun1, null, Set.of(12L), Set.of(102L));
        sansSalle.setEquipementsRequis(Set.of("Vidéoprojecteur"));
        verifier.verifyThat(ContraintesEmploiDuTemps::equipementsSalle).given(sansBesoin, sansSalle).penalizesBy(0);
    }

    @Test
    void salleRequiseEnPresentiel() {
        Lecon sansSalle = lecon(lun1, null, Set.of(10L), Set.of(100L));
        verifier.verifyThat(ContraintesEmploiDuTemps::salleRequise).given(sansSalle).penalizesBy(1);
        sansSalle.setDistanciel(true);
        verifier.verifyThat(ContraintesEmploiDuTemps::salleRequise).given(sansSalle).penalizesBy(0);
        // Une leçon pas encore placée n'a pas besoin de salle
        Lecon nonPlacee = lecon(null, null, Set.of(11L), Set.of(101L));
        verifier.verifyThat(ContraintesEmploiDuTemps::salleRequise).given(nonPlacee).penalizesBy(0);
    }
}
