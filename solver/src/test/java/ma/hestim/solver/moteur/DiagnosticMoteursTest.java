// Rôle : vérifier que le diagnostic accompagne uniquement le résultat du moteur retenu.
package ma.hestim.solver.moteur;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.api.solver.SolverManager;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.rest.RecherchePlacements.Diagnostic;

class DiagnosticMoteursTest {
    @ParameterizedTest
    @CsvSource({"timefold,timefold,false", "noyau,noyau,false", "noyau,timefold,true"})
    void seulLeResultatConfirmeDuMoteurUtilisePorteLeDiagnostic(String demande, String utilise, boolean relais)
            throws InterruptedException {
        var fabrique = SolverFactory.<EmploiDuTemps>create(new SolverConfig().withSolutionClass(EmploiDuTemps.class)
                .withEntityClasses(Lecon.class).withConstraintProviderClass(ContraintesEmploiDuTemps.class));
        var solutions = SolutionManager.<EmploiDuTemps, HardMediumSoftScore>create(fabrique);
        try (var gestion = SolverManager.<EmploiDuTemps, String>create(fabrique)) {
            var timefold = new MoteurTimefold(gestion, solutions);
            var noyau = new MoteurNoyau(solutions, timefold, 1);
            try {
                var probleme = BancRecherchePlacements.jeu();
                // Sans les cours plaçables, le noyau déclenche le relais prévu pour un résultat vide.
                if (relais) probleme.getLecons().removeIf(l -> l.getId().startsWith("cours-"));
                Moteur moteur = Moteur.NOYAU.equals(demande) ? noyau : timefold;
                var travail = moteur.lancer(demande, probleme, Moteur.Duree.de(2));
                long depart = System.nanoTime();
                var etat = travail.etat();
                do {
                    if ("NOT_SOLVING".equals(etat.statut())) break;
                    assertThat(etat.statut()).startsWith("SOLVING_");
                    assertThat(etat.donnees()).doesNotContainKeys("diagnosticsPlacements", "diagnosticPlacementsRestants");
                    Thread.sleep(10);
                    etat = travail.etat();
                } while (System.nanoTime() - depart < Duration.ofSeconds(15).toNanos());
                assertThat(etat.statut()).isEqualTo("NOT_SOLVING");
                assertThat(etat.utilise()).isEqualTo(utilise);
                assertThat(etat.raisonRelais() != null).isEqualTo(relais);
                assertThat((List<?>) etat.donnees().get("diagnosticsPlacements")).singleElement()
                        .isInstanceOfSatisfying(Diagnostic.class, d -> {
                            assertThat(d.leconId()).isEqualTo("tp-a-placer");
                            assertThat(d.examines()).isPositive();
                        });
                assertThat(travail.etat().donnees()).isSameAs(etat.donnees());
            } finally {
                noyau.fermer();
            }
        }
    }
}
