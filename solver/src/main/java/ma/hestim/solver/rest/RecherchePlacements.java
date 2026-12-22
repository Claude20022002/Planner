// Rôle : vérifier les placements candidats et borner le diagnostic ajouté au résultat final.
package ma.hestim.solver.rest;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.BooleanSupplier;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;
import tools.jackson.databind.json.JsonMapper;

public final class RecherchePlacements {
    public record Candidat(Long creneauId, Long salleId, List<Map<String, Object>> preuves) {}
    public record Diagnostic(String leconId, String code, long total, int examines, List<Candidat> candidats, String diagnostic) {}
    private record Bilan(List<Diagnostic> diagnostics, boolean volumeAtteint) {}

    // Budget décidé par le chef les 21 et 22 décembre 2026.
    private static final int LIMITE_LECONS = 300;
    private static final int LIMITE_ESSAIS = 200;
    private static final Duration DUREE = Duration.ofMillis(1500);
    private static final int LIMITE_OCTETS = 393_216;
    private static final String DETAILS = "diagnosticsPlacements";
    private static final String RESTANTS = "diagnosticPlacementsRestants";
    private static final String VOLUME = "volume";
    private static final String INDETERMINE = "motif_non_etabli";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    // Dans le résultat non vide, deux accolades sont remplacées par une virgule.
    private static final int ENTETE_VOLUME = JSON.writeValueAsBytes(Map.of(DETAILS, List.of(), RESTANTS, VOLUME)).length - 1;
    private static final int ENTETE_DETAILS = JSON.writeValueAsBytes(Map.of(DETAILS, List.of())).length - 1;

    private RecherchePlacements() {}

    /** Ajoute le diagnostic au résultat final selon le budget décidé. */
    public static void ajouter(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion,
            EmploiDuTemps solution, Map<String, Object> reponse) {
        ajouter(gestion, solution, reponse, System.getenv("SOLVER_DIAGNOSTIC"));
    }

    static void ajouter(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion,
            EmploiDuTemps solution, Map<String, Object> reponse, String interrupteur) {
        if (solution.getLecons().stream().noneMatch(RecherchePlacements::incomplete)) return;
        if ("non".equals(interrupteur) || solution.getLecons().size() > LIMITE_LECONS) {
            reponse.put(RESTANTS, "non_lance");
            return;
        }
        reponse.putAll(verifier(gestion, solution, LIMITE_ESSAIS, LIMITE_OCTETS, echeance(DUREE)));
    }

    /** Rejoue le diagnostic avec un autre budget d'essais et de temps pour les bancs historiques. */
    public static List<Diagnostic> verifier(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion,
            EmploiDuTemps solution, int limiteEssais, Duration duree) {
        return rechercher(gestion, solution, limiteEssais, Integer.MAX_VALUE, echeance(duree)).diagnostics();
    }

    static Map<String, Object> verifier(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion,
            EmploiDuTemps solution, int limiteEssais, int limiteOctets, BooleanSupplier horsBudget) {
        var bilan = rechercher(gestion, solution, limiteEssais, limiteOctets, horsBudget);
        var diagnostics = bilan.diagnostics();
        if (!bilan.volumeAtteint()) return Map.of(DETAILS, diagnostics);
        return diagnostics.isEmpty() ? Map.of(RESTANTS, VOLUME) : Map.of(DETAILS, diagnostics, RESTANTS, VOLUME);
    }

    private static BooleanSupplier echeance(Duration duree) {
        long debut = System.nanoTime();
        long budget = duree.toNanos();
        return () -> System.nanoTime() - debut >= budget || Thread.currentThread().isInterrupted();
    }

    private static boolean incomplete(Lecon lecon) {
        return !lecon.isEpinglee() && (lecon.getCreneau() == null || (!lecon.isDistanciel() && lecon.getSalle() == null));
    }

    private static Bilan rechercher(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion,
            EmploiDuTemps solution, int limiteEssais, int limiteOctets, BooleanSupplier horsBudget) {
        var incompletes = solution.getLecons().stream().filter(RecherchePlacements::incomplete).toList();
        List<Diagnostic> diagnostics = new ArrayList<>();
        int poids = ENTETE_DETAILS;
        var score = solution.getScore();
        try {
            int restants = limiteEssais;
            for (Lecon lecon : incompletes) {
                Diagnostic diagnostic = verifierLecon(gestion, solution, lecon, restants, horsBudget);
                restants -= diagnostic.examines();
                if (limiteOctets != Integer.MAX_VALUE) {
                    int ajout = JSON.writeValueAsBytes(diagnostic).length + (diagnostics.isEmpty() ? 0 : 1);
                    // Réserve une indication commune pour les leçons restantes, avant de les examiner.
                    int reserve = diagnostics.size() + 1 < incompletes.size() ? ENTETE_VOLUME - ENTETE_DETAILS : 0;
                    if (ajout > limiteOctets - poids - reserve) return new Bilan(diagnostics, true);
                    poids += ajout;
                }
                diagnostics.add(diagnostic);
            }
            return new Bilan(diagnostics, false);
        } finally {
            solution.setScore(score);
        }
    }

    private static Diagnostic verifierLecon(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion, EmploiDuTemps solution,
            Lecon lecon, int restants, BooleanSupplier horsBudget) {
        // La même grille et la même admissibilité que le solveur (marge, type, équipements et distanciel).
        List<Creneau> creneaux = lecon.getCreneauxPossibles();
        List<Salle> salles = lecon.isDistanciel() ? Collections.singletonList(null) : lecon.getSallesPossibles();
        long total = (long) creneaux.size() * salles.size();
        if (restants <= 0 || horsBudget.getAsBoolean()) return indetermine(lecon, total, 0, "borne");
        if (total == 0) return indetermine(lecon, total, 0, INDETERMINE);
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
                    if (examines == restants || horsBudget.getAsBoolean()) {
                        return indetermine(lecon, total, examines, "borne");
                    }
                    lecon.setCreneau(creneau);
                    lecon.setSalle(salle);
                    var analyse = gestion.analyze(solution);
                    examines++;
                    if (horsBudget.getAsBoolean()) return indetermine(lecon, total, examines, "borne");
                    var preuves = ExplicationsCalcul.lignes(analyse, solution.getCreneaux());
                    var nouvelles = differences(preuves, reference);
                    if (horsBudget.getAsBoolean()) return indetermine(lecon, total, examines, "borne");
                    Long salleId = salle == null ? null : salle.getId();
                    if (nouvelles.isEmpty() && preuves.stream().noneMatch(RecherchePlacements::partielle)) {
                        return new Diagnostic(lecon.getId(), "placement_a_verifier", total, examines,
                                List.of(new Candidat(creneau.getId(), salleId, List.of())), null);
                    }
                    var verifiees = nouvelles.stream().filter(p -> !partielle(p)
                            && ((List<?>) p.get("lecons")).contains(lecon.getId())).toList();
                    if (!verifiees.isEmpty()) refus.add(new Candidat(creneau.getId(), salleId, verifiees));
                }
            }
            if (horsBudget.getAsBoolean()) return indetermine(lecon, total, examines, "borne");
            return refus.size() != total ? indetermine(lecon, total, examines, INDETERMINE)
                    : new Diagnostic(lecon.getId(), "refuse", total, examines, refus, null);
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

    private static Diagnostic indetermine(Lecon lecon, long total, int examines, String diagnostic) {
        return new Diagnostic(lecon.getId(), INDETERMINE, total, examines, List.of(), diagnostic);
    }
}
