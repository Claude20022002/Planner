// Forme commune de la solution HTTP et compte rendu des règles du solveur.
package ma.hestim.solver.rest;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import ai.timefold.solver.core.api.score.analysis.ScoreAnalysis;
import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;

public final class ReponseCalcul {
    private ReponseCalcul() {}

    private record Placement(Lecon lecon, Creneau creneau, Salle salle) {
        void remettre() {
            lecon.setCreneau(creneau);
            lecon.setSalle(salle);
        }
    }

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
        if (solution.getScore() != null) {
            var analyse = gestion.analyze(solution);
            AnalyseDesRegles.analyser(analyse, reponse, score -> true);
            ajouterPreuves(reponse, solution, analyse, referenceEpinglees(gestion, solution));
            RecherchePlacements.ajouter(gestion, solution, reponse);
        }
        return reponse;
    }

    /** Calcule la même référence pour les deux moteurs, en conservant les placements du problème reçu. */
    public static ScoreAnalysis<HardMediumSoftScore> referenceEpinglees(
            SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion, EmploiDuTemps solution) {
        List<Lecon> lecons = solution.getLecons();
        if (lecons.stream().noneMatch(Lecon::isEpinglee)) return null;
        var placements = lecons.stream().filter(l -> !l.isEpinglee() && (l.getCreneau() != null || l.getSalle() != null))
                .map(l -> new Placement(l, l.getCreneau(), l.getSalle())).toList();
        var score = solution.getScore();
        try {
            for (Placement placement : placements) {
                placement.lecon().setCreneau(null);
                placement.lecon().setSalle(null);
            }
            return gestion.analyze(solution);
        } finally {
            placements.forEach(Placement::remettre);
            solution.setScore(score);
        }
    }

    /** Ajoute les correspondances du résultat final et celles de la référence épinglée. */
    public static void ajouterPreuves(Map<String, Object> reponse, EmploiDuTemps solution,
            ScoreAnalysis<HardMediumSoftScore> analyse, ScoreAnalysis<HardMediumSoftScore> epinglees) {
        reponse.put("preuvesCalcul", ExplicationsCalcul.lignes(analyse, solution.getCreneaux()));
        reponse.put("preuvesHeritees", ExplicationsCalcul.lignes(epinglees, solution.getCreneaux()));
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
