// Rôle : vérifier les placements candidats sur le résultat final des deux moteurs, avec des bornes fournies par la recette.
package ma.hestim.solver.rest;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;

public final class RecherchePlacements {
    public record Candidat(Long creneauId, Long salleId, List<Map<String, Object>> preuves) {}
    public record Diagnostic(String leconId, String code, long total, int examines, List<Candidat> candidats) {}

    private static final String INDETERMINE = "motif_non_etabli";

    private RecherchePlacements() {}

    /** Réservé à la recette jusqu'au visa du budget. La solution doit être finale et détenue par l'appelant. */
    public static List<Diagnostic> verifier(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion,
            EmploiDuTemps solution, int limiteEssais, Duration duree) {
        long debut = System.nanoTime();
        long budget = duree.toNanos();
        var score = solution.getScore();
        try {
            List<Diagnostic> diagnostics = new ArrayList<>();
            int restants = limiteEssais;
            for (Lecon lecon : solution.getLecons()) {
                if (lecon.isEpinglee() || (lecon.getCreneau() != null && (lecon.isDistanciel() || lecon.getSalle() != null))) continue;
                Diagnostic diagnostic = verifierLecon(gestion, solution, lecon, restants, debut, budget);
                restants -= diagnostic.examines();
                diagnostics.add(diagnostic);
            }
            return diagnostics;
        } finally {
            solution.setScore(score);
        }
    }

    private static Diagnostic verifierLecon(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion, EmploiDuTemps solution,
            Lecon lecon, int restants, long debut, long budget) {
        // La même grille et la même admissibilité que le solveur (marge, type, équipements et distanciel).
        List<Creneau> creneaux = lecon.getCreneauxPossibles();
        List<Salle> salles = lecon.isDistanciel() ? Collections.singletonList(null) : lecon.getSallesPossibles();
        long total = (long) creneaux.size() * salles.size();
        if (total == 0 || restants <= 0 || horsBudget(debut, budget)) return indetermine(lecon, total, 0);
        Creneau creneauInitial = lecon.getCreneau();
        Salle salleInitiale = lecon.getSalle();
        int examines = 0;
        try {
            lecon.setCreneau(null);
            lecon.setSalle(null);
            var reference = ExplicationsCalcul.lignes(gestion.analyze(solution), solution.getCreneaux());
            List<Candidat> refus = new ArrayList<>();
            for (Creneau creneau : creneaux) {
                for (Salle salle : salles) {
                    if (examines == restants || horsBudget(debut, budget) || Thread.currentThread().isInterrupted()) {
                        return indetermine(lecon, total, examines);
                    }
                    lecon.setCreneau(creneau);
                    lecon.setSalle(salle);
                    var analyse = gestion.analyze(solution);
                    examines++;
                    if (horsBudget(debut, budget)) return indetermine(lecon, total, examines);
                    var preuves = ExplicationsCalcul.lignes(analyse, solution.getCreneaux());
                    var nouvelles = differences(preuves, reference);
                    Long salleId = salle == null ? null : salle.getId();
                    if (nouvelles.isEmpty() && preuves.stream().noneMatch(RecherchePlacements::partielle)) {
                        return new Diagnostic(lecon.getId(), "placement_a_verifier", total, examines,
                                List.of(new Candidat(creneau.getId(), salleId, List.of())));
                    }
                    var verifiees = nouvelles.stream().filter(p -> !partielle(p)
                            && ((List<?>) p.get("lecons")).contains(lecon.getId())).toList();
                    if (!verifiees.isEmpty()) refus.add(new Candidat(creneau.getId(), salleId, verifiees));
                }
            }
            return refus.size() != total || horsBudget(debut, budget) ? indetermine(lecon, total, examines)
                    : new Diagnostic(lecon.getId(), "refuse", total, examines, refus);
        } finally {
            lecon.setCreneau(creneauInitial);
            lecon.setSalle(salleInitiale);
        }
    }

    private static boolean partielle(Map<String, Object> preuve) {
        return Boolean.TRUE.equals(preuve.get("partielle"));
    }

    private static List<Map<String, Object>> differences(List<Map<String, Object>> apres, List<Map<String, Object>> avant) {
        Map<Map<String, Object>, Integer> comptes = new LinkedHashMap<>();
        for (var preuve : avant) comptes.merge(preuve, 1, Integer::sum);
        return apres.stream().filter(p -> comptes.merge(p, -1, Integer::sum) < 0).toList();
    }

    private static boolean horsBudget(long debut, long budget) {
        return System.nanoTime() - debut >= budget;
    }

    private static Diagnostic indetermine(Lecon lecon, long total, int examines) {
        return new Diagnostic(lecon.getId(), INDETERMINE, total, examines, List.of());
    }
}
