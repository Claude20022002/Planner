// Rôle : vérifier le seuil, l'interrupteur et les bornes du diagnostic final.
package ma.hestim.solver.rest;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.rest.RecherchePlacements.Diagnostic;
import tools.jackson.databind.json.JsonMapper;

class RecherchePlacementsTest {
    private static final SolutionManager<EmploiDuTemps, HardMediumSoftScore> SOLUTIONS = SolutionManager.create(
            SolverFactory.create(new SolverConfig().withSolutionClass(EmploiDuTemps.class)
                    .withEntityClasses(Lecon.class).withConstraintProviderClass(ContraintesEmploiDuTemps.class)));
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final String RESTANTS = "diagnosticPlacementsRestants";

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"oui", "Non", "autre"})
    void troisCentsLeconsSontDiagnostiqueesParDefaut(String interrupteur) {
        var probleme = jeu(300);
        // Sans salle compatible, les 300 leçons sont examinées sans lancer d'essai.
        probleme.getLecons().forEach(l -> l.setDistanciel(false));
        var reponse = new LinkedHashMap<String, Object>();
        RecherchePlacements.ajouter(SOLUTIONS, probleme, reponse, interrupteur);
        assertThat(diagnostics(reponse)).hasSize(300).allMatch(d -> d.examines() == 0);
        assertThat(reponse).doesNotContainKey(RESTANTS);
    }

    @Test
    void auDelaDuSeuilLeDiagnosticNestPasLance() {
        var reponse = new LinkedHashMap<String, Object>();
        RecherchePlacements.ajouter(null, jeu(301), reponse, "oui");
        assertThat(reponse).isEqualTo(Map.of(RESTANTS, "non_lance"));
    }

    @Test
    void seuleLaValeurNonCoupeLeDiagnostic() {
        var reponse = new LinkedHashMap<String, Object>();
        RecherchePlacements.ajouter(null, jeu(1), reponse, "non");
        assertThat(reponse).isEqualTo(Map.of(RESTANTS, "non_lance"));
    }

    @Test
    void lesEssaisSontComptesPourToutLeResultat() {
        var probleme = jeu(3);
        var diagnostics = diagnostics(RecherchePlacements.verifier(SOLUTIONS, probleme, 2, 393_216, () -> false));
        assertThat(diagnostics).extracting(Diagnostic::examines).containsExactly(1, 1, 0);
        assertThat(diagnostics.getLast().diagnostic()).isEqualTo("borne");
        assertThat(probleme.getLecons()).allMatch(l -> l.getCreneau() == null && l.getSalle() == null);
        assertThat(probleme.getScore()).isEqualTo(HardMediumSoftScore.ZERO);
    }

    @Test
    void uneAnalyseAcheveeApresLecheanceNeDonnePasDePiste() {
        var horloge = new AtomicInteger();
        var diagnostics = diagnostics(RecherchePlacements.verifier(SOLUTIONS, jeu(2), 200, 393_216,
                () -> horloge.incrementAndGet() >= 3));
        assertThat(diagnostics).extracting(Diagnostic::examines).containsExactly(1, 0);
        assertThat(diagnostics).allMatch(d -> "borne".equals(d.diagnostic()) && d.candidats().isEmpty());
    }

    @Test
    void leVolumeCompteLeJsonUtf8EtConserveLesDiagnosticsQuiTiennent() {
        var probleme = jeu(3);
        probleme.getLecons().get(1).setId("é\\\"".repeat(100_000));
        var initiale = ReponseCalcul.former(probleme, probleme.getScore());
        int avant = JSON.writeValueAsBytes(initiale).length;
        var ajout = RecherchePlacements.verifier(SOLUTIONS, probleme, 200, 393_216, () -> false);
        assertThat(ajout.get(RESTANTS)).isEqualTo("volume");
        assertThat(diagnostics(ajout)).extracting(Diagnostic::leconId).containsExactly("lecon-0");
        initiale.putAll(ajout);
        assertThat(JSON.writeValueAsBytes(initiale).length - avant).isBetween(1, 393_216);
    }

    @SuppressWarnings("unchecked")
    private static List<Diagnostic> diagnostics(Map<String, Object> reponse) {
        return (List<Diagnostic>) reponse.get("diagnosticsPlacements");
    }

    private static EmploiDuTemps jeu(int nombre) {
        var probleme = new EmploiDuTemps();
        var creneau = new Creneau(1L, 1, 480, 540, 1, "initiale", null, null);
        probleme.setCreneaux(List.of(creneau));
        probleme.setLecons(IntStream.range(0, nombre).mapToObj(i -> {
            var lecon = new Lecon();
            lecon.setId("lecon-" + i);
            lecon.setEnseignementId((long) i + 1);
            lecon.setCoursId((long) i + 1);
            lecon.setDistanciel(true);
            lecon.setLongueur(1);
            lecon.setType("TD");
            return lecon;
        }).toList());
        ProblemeRecu.relier(probleme);
        probleme.setScore(HardMediumSoftScore.ZERO);
        return probleme;
    }
}
