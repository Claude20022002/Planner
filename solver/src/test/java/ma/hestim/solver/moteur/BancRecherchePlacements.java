// Rôle : mesurer le diagnostic sur les résultats des deux moteurs pour un cas fictif du supérieur.
package ma.hestim.solver.moteur;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.api.solver.SolverManager;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Ressource;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Voeu;
import ma.hestim.solver.rest.ProblemeRecu;
import ma.hestim.solver.rest.RecherchePlacements;
import tools.jackson.databind.json.JsonMapper;

/** Lancer main avec le classpath du solveur et de ses tests. */
public final class BancRecherchePlacements {
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final int REPETITIONS = 41;
    private static final int LIMITE_ESSAIS_RECETTE = 200;
    private static final Duration DUREE_RECETTE = Duration.ofSeconds(3);

    private BancRecherchePlacements() {}

    public static void main(String[] args) throws InterruptedException {
        var config = new SolverConfig().withSolutionClass(EmploiDuTemps.class)
                .withEntityClasses(Lecon.class).withConstraintProviderClass(ContraintesEmploiDuTemps.class);
        var fabrique = SolverFactory.<EmploiDuTemps>create(config);
        var solutions = SolutionManager.<EmploiDuTemps, HardMediumSoftScore>create(fabrique);
        try (var gestion = SolverManager.<EmploiDuTemps, String>create(fabrique)) {
            var timefold = new MoteurTimefold(gestion, solutions);
            var noyau = new MoteurNoyau(solutions, timefold, 1);
            try {
                mesurer(Moteur.TIMEFOLD, timefold, solutions);
                mesurer(Moteur.NOYAU, noyau, solutions);
            } finally {
                noyau.fermer();
            }
        }
    }

    private static void mesurer(String nom, Moteur moteur, SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions)
            throws InterruptedException {
        long debutCalcul = System.nanoTime();
        var calcul = moteur.lancer(nom, jeu(), Moteur.Duree.de(2));
        while (calcul.actif() && System.nanoTime() - debutCalcul < Duration.ofSeconds(15).toNanos()) Thread.sleep(10);
        var etat = calcul.etat();
        double dureeCalcul = (System.nanoTime() - debutCalcul) / 1e6;
        if (!"NOT_SOLVING".equals(etat.statut()) || !nom.equals(etat.utilise())) throw new AssertionError(etat);
        var solution = restaurer(etat.donnees());
        var mesure = new LinkedHashMap<>(etat.donnees());
        for (int i = 0; i < 15; i++) RecherchePlacements.verifier(solutions, solution, LIMITE_ESSAIS_RECETTE, DUREE_RECETTE);
        long[] durees = new long[REPETITIONS];
        List<RecherchePlacements.Diagnostic> diagnostics = List.of();
        for (int i = 0; i < REPETITIONS; i++) {
            long debut = System.nanoTime();
            diagnostics = RecherchePlacements.verifier(solutions, solution, LIMITE_ESSAIS_RECETTE, DUREE_RECETTE);
            durees[i] = System.nanoTime() - debut;
        }
        int essais = diagnostics.stream().mapToInt(RecherchePlacements.Diagnostic::examines).sum();
        if (essais == 0) throw new AssertionError("Aucun véritable candidat pour " + nom);
        mesure.put("diagnosticsPlacements", diagnostics);
        Arrays.sort(durees);
        System.out.printf(Locale.ROOT, "%s lecons=%d creneaux=%d salles=%d diagnostics=%d essais=%d calcul_ms=%.2f "
                        + "recherche_mediane_ms=%.2f recherche_p95_ms=%.2f octets_avant=%d octets_apres=%d etats=%s%n",
                nom, solution.getLecons().size(), solution.getCreneaux().size(), solution.getSalles().size(), diagnostics.size(), essais, dureeCalcul,
                durees[REPETITIONS / 2] / 1e6, durees[(int) Math.ceil(REPETITIONS * .95) - 1] / 1e6,
                JSON.writeValueAsBytes(etat.donnees()).length, JSON.writeValueAsBytes(mesure).length,
                diagnostics.stream().map(RecherchePlacements.Diagnostic::code).toList());
    }

    private static EmploiDuTemps restaurer(Map<String, Object> etat) {
        var solution = jeu();
        Map<String, Lecon> lecons = solution.getLecons().stream().collect(Collectors.toMap(Lecon::getId, Function.identity()));
        Map<Long, Creneau> creneaux = solution.getCreneaux().stream().collect(Collectors.toMap(Creneau::getId, Function.identity()));
        Map<Long, Salle> salles = solution.getSalles().stream().collect(Collectors.toMap(Salle::getId, Function.identity()));
        for (Object element : (List<?>) etat.get("lecons")) {
            Map<?, ?> placement = (Map<?, ?>) element;
            Lecon lecon = lecons.get(placement.get("id"));
            lecon.setCreneau(creneaux.get(placement.get("creneauId")));
            lecon.setSalle(salles.get(placement.get("salleId")));
        }
        solution.setScore(HardMediumSoftScore.parseScore((String) etat.get("score")));
        ProblemeRecu.relier(solution);
        return solution;
    }

    private static EmploiDuTemps jeu() {
        var emploi = new EmploiDuTemps();
        Salle labo = new Salle(1L, "Labo", 24, "Labo", 1L);
        emploi.setSalles(List.of(labo, new Salle(2L, "Salle A", 60, "Cours", 1L), new Salle(3L, "Salle B", 60, "Cours", 2L)));
        List<Creneau> creneaux = new ArrayList<>();
        List<Lecon> lecons = new ArrayList<>();
        List<Ressource> ressources = new ArrayList<>();
        List<Voeu> voeux = new ArrayList<>();
        for (long i = 0; i < 8; i++) {
            int debut = 480 + (int) (i % 4) * 90;
            var creneau = new Creneau(i + 1, (int) (i / 4) + 1, debut, debut + 60, (int) (i % 4) + 1, "initiale", null, null);
            creneaux.add(creneau);
            voeux.add(new Voeu(2L, creneau.getId(), Voeu.Type.INDISPONIBLE));
            for (String suffixe : List.of("a", "b")) {
                var epinglee = lecon("labo-" + i + suffixe, "TP", "Labo");
                epinglee.setEnseignementId(-1L - lecons.size());
                epinglee.setCoursId(100L + lecons.size());
                epinglee.setEpinglee(true);
                epinglee.setCreneau(creneau);
                epinglee.setSalle(labo);
                lecons.add(epinglee);
            }
            var cours = lecon("cours-" + i, i % 2 == 0 ? "CM" : "TD", "Cours");
            cours.setEnseignementId(10L + i);
            cours.setCoursId(10L + i);
            cours.setEnseignants(Set.of(10L + i));
            cours.setGroupes(Set.of(10L + i));
            cours.setGroupesDirects(cours.getGroupes());
            cours.setFeuilles(cours.getGroupes());
            ressources.add(new Ressource(Ressource.Nature.ENSEIGNANT, 10L + i));
            ressources.add(new Ressource(Ressource.Nature.GROUPE, 10L + i));
            lecons.add(cours);
        }
        var tp = lecon("tp-a-placer", "TP", "Labo");
        tp.setEnseignementId(1L);
        tp.setCoursId(1L);
        tp.setEnseignants(Set.of(1L, 2L));
        tp.setGroupesDirects(Set.of(2L));
        tp.setGroupes(Set.of(1L, 2L));
        tp.setFeuilles(Set.of(2L));
        lecons.add(tp);
        ressources.add(new Ressource(Ressource.Nature.ENSEIGNANT, 1L));
        ressources.add(new Ressource(Ressource.Nature.ENSEIGNANT, 2L));
        ressources.add(new Ressource(Ressource.Nature.GROUPE, 2L));
        emploi.setCreneaux(creneaux);
        emploi.setLecons(lecons);
        emploi.setRessources(ressources);
        emploi.setVoeux(voeux);
        return emploi;
    }

    private static Lecon lecon(String id, String type, String salle) {
        var lecon = new Lecon();
        lecon.setId(id);
        lecon.setRegime("initiale");
        lecon.setType(type);
        lecon.setLongueur(1);
        lecon.setEffectif(20);
        lecon.setTypeSalleRequis(salle);
        return lecon;
    }
}
