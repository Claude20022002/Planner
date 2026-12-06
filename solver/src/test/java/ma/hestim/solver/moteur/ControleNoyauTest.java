// Compare les scores du moteur embarqué et du vérificateur indépendant sur des données fictives.
package ma.hestim.solver.moteur;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.Map;
import java.util.stream.IntStream;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Voeu;
import ma.hestim.solver.noyau.Calcul;
import ma.hestim.solver.rest.ProblemeRecu;

class ControleNoyauTest {
    private static final SolutionManager<EmploiDuTemps, HardMediumSoftScore> SOLUTIONS = SolutionManager.create(
            SolverFactory.create(new SolverConfig().withSolutionClass(EmploiDuTemps.class)
                    .withEntityClasses(Lecon.class).withConstraintProviderClass(ContraintesEmploiDuTemps.class)));

    @ParameterizedTest
    @ValueSource(strings = {"/college-fictif.json", "/n1/deux-regimes.json", "/n1/marge-active.json",
            "/n1/e3b-generation-01.json", "/n1/e3b-generation-03.json"})
    void leTemoinConcordeAvecLeScoreIndependant(String fichier) throws Exception {
        var probleme = lire(fichier);
        assertThat(ProblemeRecu.verifier(probleme)).isNull();
        var traduction = Traduction.traduire(probleme);
        var temoin = Calcul.lancer(traduction.donnees(), 5, 5, System.nanoTime(), () -> false, p -> {});
        var reponse = new ControleNoyau(SOLUTIONS, probleme, traduction).verifier(temoin.affectations(), temoin);
        assertThat(reponse.get("dur")).isEqualTo(0);
        assertThat(((Integer) reponse.get("moyen")).longValue()).isEqualTo(temoin.moyen());
        assertThat(reponse.get("nombreNonPlacees")).isEqualTo(temoin.nonPlacees());
        assertThat(temoin.nonPlacees()).isLessThan(probleme.getLecons().size());
    }

    @ParameterizedTest
    @CsvSource({"libre,0", "saine,0", "conflit,1", "indisponible,1", "salle-absente,1"})
    void uneFauteHeriteeNeBloquePasLesAutresPlacements(String cas, int heritees) throws Exception {
        var probleme = lire("/n1/pinned-room-clash.json");
        var epinglees = probleme.getLecons().stream().filter(Lecon::isEpinglee).toList();
        Lecon premiere = epinglees.get(0);
        if (!cas.equals("conflit")) probleme.getLecons().remove(epinglees.get(1));
        switch (cas) {
            case "libre" -> probleme.getLecons().remove(premiere);
            case "salle-absente" -> {
                Salle inconnue = new Salle();
                inconnue.setId(9_999L);
                premiere.setSalle(inconnue);
            }
            case "indisponible" -> {
                Voeu voeu = new Voeu();
                voeu.setType(Voeu.Type.INDISPONIBLE);
                voeu.setEnseignantId(premiere.getEnseignants().iterator().next());
                voeu.setCreneauId(premiere.getCreneau().getId());
                var voeux = new ArrayList<>(probleme.getVoeux());
                voeux.add(voeu);
                probleme.setVoeux(voeux);
            }
            default -> { }
        }
        assertThat(ProblemeRecu.verifier(probleme)).isNull();
        var traduction = Traduction.traduire(probleme);
        var complet = new java.util.concurrent.atomic.AtomicBoolean();
        var temoin = Calcul.lancer(traduction.donnees(), 5, 5, System.nanoTime(), complet::get,
                p -> complet.set(IntStream.range(0, p.taille()).allMatch(i -> p.creneau(i) >= 0)));
        var reponse = new ControleNoyau(SOLUTIONS, probleme, traduction).verifier(temoin.affectations(), temoin);
        assertThat(temoin.heritees()).isEqualTo(heritees);
        assertThat(reponse.get("dur")).isEqualTo(0);
        assertThat(reponse.get("nombreNonPlacees")).isEqualTo(0);
        assertThat(reponse.get("valide")).isEqualTo(true);
        assertThat(((Map<?, ?>) reponse.get("fautesHeritees")).get("dur")).isEqualTo(-heritees);
        if (!cas.equals("libre")) assertThat(premiere.getCreneau().getId()).isEqualTo(1L);
        if (cas.equals("salle-absente")) assertThat(premiere.getSalle()).isNull();
    }

    private EmploiDuTemps lire(String fichier) throws Exception {
        try (var flux = getClass().getResourceAsStream(fichier)) {
            return ProblemesN1.lire(flux);
        }
    }
}
