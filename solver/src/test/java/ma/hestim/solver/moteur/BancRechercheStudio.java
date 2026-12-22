// Mesure les budgets de diagnostic sur les résultats finaux des deux moteurs avec le jeu du studio.
package ma.hestim.solver.moteur;

import java.io.IOException;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.api.solver.SolverManager;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.rest.ProblemeRecu;
import ma.hestim.solver.rest.RecherchePlacements;
import ma.hestim.solver.rest.ReponseCalcul;
import tools.jackson.databind.json.JsonMapper;

public final class BancRechercheStudio {
    private record Budget(String nom, int essais, long millisecondes) {}
    private record Mesure(long nanos, int essais, int indetermines, int refuses, int octets) {}

    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final List<Budget> BUDGETS = List.of(
            new Budget("actuel", 200, 3000), new Budget("prudent", 60, 500),
            new Budget("moyen", 200, 1500), new Budget("large", 600, 5000));

    private BancRechercheStudio() {}

    /** Arguments : fichier du problème, promotions, répétitions, puis éventuellement --raccorde. */
    public static void main(String[] args) throws Exception {
        Path chemin = Path.of(args[0]);
        int promotions = Integer.parseInt(args[1]);
        int repetitions = Integer.parseInt(args[2]);
        boolean raccorde = args.length == 4 && "--raccorde".equals(args[3]);
        if (repetitions < 1) throw new IllegalArgumentException("Il faut au moins une répétition.");
        var config = new SolverConfig().withSolutionClass(EmploiDuTemps.class)
                .withEntityClasses(Lecon.class).withConstraintProviderClass(ContraintesEmploiDuTemps.class)
                .withRandomSeed(2035L);
        var fabrique = SolverFactory.<EmploiDuTemps>create(config);
        var solutions = SolutionManager.<EmploiDuTemps, HardMediumSoftScore>create(fabrique);
        try (var gestion = SolverManager.<EmploiDuTemps, String>create(fabrique)) {
            var timefold = new MoteurTimefold(gestion, solutions);
            var noyau = new MoteurNoyau(solutions, timefold, 1);
            try {
                mesurer(Moteur.TIMEFOLD, timefold, solutions, chemin, promotions, repetitions, raccorde);
                mesurer(Moteur.NOYAU, noyau, solutions, chemin, promotions, repetitions, raccorde);
            } finally {
                noyau.fermer();
            }
        }
    }

    private static void mesurer(String nom, Moteur moteur, SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions,
            Path chemin, int promotions, int repetitions, boolean raccorde) throws IOException, InterruptedException {
        var probleme = lire(chemin);
        String refus = ProblemeRecu.verifier(probleme);
        if (refus != null || probleme.getLecons().size() != promotions * 21) {
            throw new IllegalArgumentException("Jeu invalide ou taille inattendue : " + refus);
        }
        int secondes = probleme.getDureeSecondes();
        long debut = System.nanoTime();
        var calcul = moteur.lancer(nom, probleme, Moteur.Duree.de(secondes));
        while (calcul.actif() && System.nanoTime() - debut < Duration.ofSeconds(secondes + 30L).toNanos()) {
            Thread.sleep(10);
        }
        var etat = calcul.etat();
        double calculMs = (System.nanoTime() - debut) / 1e6;
        if (!"NOT_SOLVING".equals(etat.statut()) || !nom.equals(etat.utilise())) {
            calcul.arreter();
            throw new IllegalStateException("Calcul " + nom + " : " + etat.statut() + " / " + etat.utilise()
                    + " / " + etat.raisonRelais() + " / " + etat.donnees().get("erreur"));
        }
        var solution = BancRecherchePlacements.restaurer(lire(chemin), etat.donnees());
        var placementInitial = ReponseCalcul.former(solution, solution.getScore());
        var reponse = new LinkedHashMap<>(etat.donnees());
        reponse.remove("diagnosticsPlacements");
        reponse.remove("diagnosticPlacementsRestants");
        if (raccorde) {
            mesurerRaccordement(nom, solutions, solution, reponse, repetitions);
            if (!placementInitial.equals(ReponseCalcul.former(solution, solution.getScore()))) {
                throw new AssertionError("Le diagnostic raccordé a modifié le résultat final.");
            }
            return;
        }
        int poidsInitial = JSON.writeValueAsBytes(reponse).length;
        var mesures = new LinkedHashMap<Budget, List<Mesure>>();
        for (Budget budget : BUDGETS) mesures.put(budget, new java.util.ArrayList<>());
        // Trois tours de chauffe, puis les budgets alternent sur un même état final.
        for (int tour = -3; tour < repetitions; tour++) {
            for (Budget budget : BUDGETS) {
                long depart = System.nanoTime();
                var diagnostics = RecherchePlacements.verifier(solutions, solution, budget.essais(), Duration.ofMillis(budget.millisecondes()));
                long nanos = System.nanoTime() - depart;
                if (tour < 0) continue;
                int essais = diagnostics.stream().mapToInt(RecherchePlacements.Diagnostic::examines).sum();
                int indetermines = compter(diagnostics, "motif_non_etabli");
                int refuses = compter(diagnostics, "refuse");
                reponse.put("diagnosticsPlacements", diagnostics);
                int octets = JSON.writeValueAsBytes(reponse).length;
                mesures.get(budget).add(new Mesure(nanos, essais, indetermines, refuses, octets));
            }
        }
        if (!placementInitial.equals(ReponseCalcul.former(solution, solution.getScore()))) {
            throw new AssertionError("Le diagnostic a modifié le résultat final.");
        }
        int nonPlacees = (int) solution.getLecons().stream().filter(l -> !l.isEpinglee()
                && (l.getCreneau() == null || (!l.isDistanciel() && l.getSalle() == null))).count();
        if (nonPlacees == 0 || mesures.get(BUDGETS.getFirst()).stream().noneMatch(m -> m.essais() > 0)) {
            throw new AssertionError("Aucun candidat vérifié sous la borne actuelle.");
        }
        System.out.printf(Locale.ROOT, "RESULTAT %s etudiants=%d lecons=%d creneaux=%d salles=%d non_placees=%d "
                        + "calcul_ms=%.2f score=%s repetitions=%d octets_avant=%d%n", nom, promotions * 120,
                solution.getLecons().size(), solution.getCreneaux().size(), solution.getSalles().size(), nonPlacees,
                calculMs, solution.getScore(), repetitions, poidsInitial);
        for (var entree : mesures.entrySet()) afficher(entree.getKey(), entree.getValue(), nonPlacees);
    }

    private static void mesurerRaccordement(String moteur, SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions,
            EmploiDuTemps solution, Map<String, Object> resultat, int repetitions) {
        int avant = JSON.writeValueAsBytes(resultat).length;
        long[] durees = new long[repetitions];
        int minOctets = Integer.MAX_VALUE;
        int maxOctets = 0;
        int examens = 0;
        int indetermines = 0;
        int total = 0;
        for (int tour = -3; tour < repetitions; tour++) {
            var copie = new LinkedHashMap<>(resultat);
            long debut = System.nanoTime();
            RecherchePlacements.ajouter(solutions, solution, copie);
            if (tour < 0) continue;
            durees[tour] = System.nanoTime() - debut;
            int octets = JSON.writeValueAsBytes(copie).length - avant;
            minOctets = Math.min(minOctets, octets);
            maxOctets = Math.max(maxOctets, octets);
            List<?> diagnostics = (List<?>) copie.getOrDefault("diagnosticsPlacements", List.of());
            int inachevees = (int) solution.getLecons().stream().filter(l -> !l.isEpinglee()
                    && (l.getCreneau() == null || (!l.isDistanciel() && l.getSalle() == null))).count();
            total += inachevees;
            indetermines += inachevees - diagnostics.size();
            for (Object ligne : diagnostics) {
                var diagnostic = (RecherchePlacements.Diagnostic) ligne;
                examens += diagnostic.examines();
                if ("motif_non_etabli".equals(diagnostic.code())) indetermines++;
            }
        }
        if (examens == 0) throw new AssertionError("Aucun candidat vérifié par le budget raccordé.");
        Arrays.sort(durees);
        System.out.printf(Locale.ROOT, "RACCORDE %s lecons=%d repetitions=%d mediane_ms=%.2f p95_ms=%.2f "
                        + "octets_ajoutes=%d..%d indetermines=%d/%d part_pct=%.2f%n", moteur,
                solution.getLecons().size(), repetitions, centile(durees, .5), centile(durees, .95),
                minOctets, maxOctets, indetermines, total, 100.0 * indetermines / total);
    }

    private static EmploiDuTemps lire(Path chemin) throws IOException {
        // readValue(File) traite aussi les fichiers émis avec un BOM sous Windows.
        return JSON.readValue(chemin.toFile(), EmploiDuTemps.class);
    }

    private static int compter(List<RecherchePlacements.Diagnostic> diagnostics, String code) {
        return (int) diagnostics.stream().filter(diagnostic -> code.equals(diagnostic.code())).count();
    }

    private static void afficher(Budget budget, List<Mesure> mesures, int nonPlacees) {
        long[] durees = mesures.stream().mapToLong(Mesure::nanos).toArray();
        Arrays.sort(durees);
        int taille = mesures.size();
        double indetermines = 100.0 * mesures.stream().mapToInt(Mesure::indetermines).sum() / (taille * nonPlacees);
        System.out.printf(Locale.ROOT, "BUDGET %s limite=%d temps_ms=%d mediane_ms=%.2f p95_ms=%.2f max_ms=%.2f "
                        + "essais=%d..%d indetermines=%d..%d part_pct=%.2f refuses=%d..%d octets_apres=%d..%d%n",
                budget.nom(), budget.essais(), budget.millisecondes(), centile(durees, .5), centile(durees, .95),
                durees[taille - 1] / 1e6,
                mesures.stream().mapToInt(Mesure::essais).min().orElseThrow(), mesures.stream().mapToInt(Mesure::essais).max().orElseThrow(),
                mesures.stream().mapToInt(Mesure::indetermines).min().orElseThrow(), mesures.stream().mapToInt(Mesure::indetermines).max().orElseThrow(),
                indetermines, mesures.stream().mapToInt(Mesure::refuses).min().orElseThrow(),
                mesures.stream().mapToInt(Mesure::refuses).max().orElseThrow(), mesures.stream().mapToInt(Mesure::octets).min().orElseThrow(),
                mesures.stream().mapToInt(Mesure::octets).max().orElseThrow());
    }

    private static double centile(long[] valeurs, double part) {
        return valeurs[(int) Math.ceil(valeurs.length * part) - 1] / 1e6;
    }
}
