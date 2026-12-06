// Forme commune de la solution HTTP et compte rendu des règles du solveur.
package ma.hestim.solver.rest;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

import ai.timefold.solver.core.api.score.analysis.ScoreAnalysis;
import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;

public final class ReponseCalcul {
    private ReponseCalcul() {}

    /** Sérialise la solution avec les noms de champs utilisés par Planner. */
    public static Map<String, Object> former(EmploiDuTemps solution, HardMediumSoftScore score) {
        Map<String, Object> reponse = new LinkedHashMap<>();
        if (score != null) {
            reponse.put("score", score.toString());
            reponse.put("dur", score.hardScore());
            reponse.put("moyen", score.mediumScore());
            reponse.put("souple", score.softScore());
        }
        reponse.put("lecons", solution.getLecons().stream().map(ReponseCalcul::ligne).toList());
        reponse.put("depassements", MargeFinale.liste(solution));
        return reponse;
    }

    /** Fait la passe finale de Timefold avant de préparer la réponse terminée. */
    public static Map<String, Object> timefoldFinal(
            SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion, EmploiDuTemps solution) {
        MargeFinale.retirerEvitables(gestion, solution);
        Map<String, Object> reponse = former(solution, solution.getScore());
        if (solution.getScore() != null) AnalyseDesRegles.analyser(gestion, solution, reponse);
        return reponse;
    }

    /** Ajoute l'analyse Timefold déjà calculée pour le contrôle du noyau. */
    public static void expliquer(ScoreAnalysis<HardMediumSoftScore> analyse, Map<String, Object> reponse, boolean dur) {
        AnalyseDesRegles.analyser(analyse, reponse, score -> dur == (score.hardScore() != 0));
    }

    private static Map<String, Object> ligne(Lecon lecon) {
        Map<String, Object> ligne = new HashMap<>();
        ligne.put("id", lecon.getId());
        ligne.put("creneauId", lecon.getCreneau() == null ? null : lecon.getCreneau().getId());
        ligne.put("salleId", lecon.getSalle() == null ? null : lecon.getSalle().getId());
        return ligne;
    }
}
