// Lance Timefold avec les durées de la requête et expose sa meilleure solution.
package ma.hestim.solver.moteur;

import java.util.Map;
import java.util.concurrent.ExecutionException;

import org.springframework.stereotype.Component;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverConfigOverride;
import ai.timefold.solver.core.api.solver.SolverJob;
import ai.timefold.solver.core.api.solver.SolverManager;
import ai.timefold.solver.core.api.solver.SolverStatus;
import ai.timefold.solver.core.config.solver.termination.TerminationConfig;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.rest.ProblemeRecu;
import ma.hestim.solver.rest.ReponseCalcul;

@Component
public class MoteurTimefold implements Moteur {
    private final SolverManager<EmploiDuTemps, String> solveurs;
    private final SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions;

    public MoteurTimefold(SolverManager<EmploiDuTemps, String> solveurs,
            SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions) {
        this.solveurs = solveurs;
        this.solutions = solutions;
    }

    @Override
    public Calcul lancer(String id, EmploiDuTemps probleme, Duree duree) {
        ProblemeRecu.relier(probleme);
        Travail travail = new Travail(probleme);
        TerminationConfig arret = new TerminationConfig()
                .withSpentLimit(duree.totale())
                .withUnimprovedSpentLimit(duree.sansProgres());
        travail.tache = solveurs.solveBuilder()
                .withProblemId(id)
                .withProblem(probleme)
                .withBestSolutionEventConsumer(e -> travail.meilleure = e.solution())
                .withExceptionHandler((cle, erreur) -> travail.erreur = erreur.getMessage() == null
                        ? erreur.getClass().getSimpleName() : erreur.getMessage())
                .withConfigOverride(new SolverConfigOverride<EmploiDuTemps>().withTerminationConfig(arret))
                .run();
        return travail;
    }

    private final class Travail implements Calcul {
        private SolverJob<EmploiDuTemps, String> tache;
        private volatile EmploiDuTemps meilleure;
        private volatile String erreur;
        private Map<String, Object> finalisee;

        private Travail(EmploiDuTemps probleme) {
            meilleure = probleme;
        }

        @Override
        public synchronized Etat etat() {
            SolverStatus statut = tache.getSolverStatus();
            if (erreur != null) return echec(erreur);
            if (statut != SolverStatus.NOT_SOLVING) {
                EmploiDuTemps solution = meilleure;
                return new Etat(statut.name(), ReponseCalcul.former(solution, solution.getScore()), TIMEFOLD);
            }
            // Le signal de fin peut précéder la livraison du dernier événement d'amélioration.
            if (finalisee == null) {
                try {
                    finalisee = ReponseCalcul.timefoldFinal(solutions, tache.getFinalBestSolution());
                } catch (InterruptedException interruption) {
                    Thread.currentThread().interrupt();
                    return echec("Lecture du calcul interrompue.");
                } catch (ExecutionException exception) {
                    Throwable cause = exception.getCause();
                    return echec(cause.getMessage() == null ? cause.getClass().getSimpleName() : cause.getMessage());
                }
            }
            return new Etat(statut.name(), finalisee, TIMEFOLD);
        }

        private Etat echec(String message) {
            EmploiDuTemps solution = meilleure;
            var donnees = ReponseCalcul.former(solution, solution.getScore());
            donnees.put("erreur", message);
            return new Etat("ECHEC", donnees, TIMEFOLD);
        }

        @Override
        public boolean actif() {
            return tache.getSolverStatus() != SolverStatus.NOT_SOLVING;
        }

        @Override
        public void arreter() {
            tache.terminateEarly();
        }
    }
}
