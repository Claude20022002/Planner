// Rôle : vérifier les preuves à partir de véritables correspondances de Timefold.
package ma.hestim.solver.rest;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

import org.junit.jupiter.api.Test;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.ContrainteDeclaree;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Ressource;
import ma.hestim.solver.domain.Salle;

class ExplicationsCalculTest {
    private static final SolutionManager<EmploiDuTemps, HardMediumSoftScore> GESTION = SolutionManager.create(
            SolverFactory.create(new SolverConfig().withSolutionClass(EmploiDuTemps.class)
                    .withEntityClasses(Lecon.class).withConstraintProviderClass(ContraintesEmploiDuTemps.class)));
    private final Creneau matin = new Creneau(1L, 1, 480, 540, 1, "initiale", null, null);
    private final Creneau apresMidi = new Creneau(2L, 1, 780, 840, 2, "initiale", null, null);
    private final Salle salle = new Salle(7L, "Salle fictive", 40, "Salle", 1L);

    @Test
    void chaqueRegleDureConnuePossedeUneCorrespondance() {
        var analyse = GESTION.analyze(probleme(lecon("a", matin, true)));
        var couvertes = new TreeSet<>(ExplicationsCalcul.CODES.keySet());
        couvertes.add(ExplicationsCalcul.HEURES_MAXIMALES);
        var regles = analyse.constraintMap().values().stream().filter(c -> c.weight().hardScore() != 0)
                .map(c -> c.constraintName()).toList();
        assertThat(regles).containsExactlyInAnyOrderElementsOf(couvertes);
    }

    @Test
    void conserveDeuxOccurrencesDUnMemeConflitDeSalle() {
        EmploiDuTemps emploi = probleme(lecon("a", matin, true), lecon("b", matin, true),
                lecon("c", apresMidi, true), lecon("d", apresMidi, true));
        var preuves = ExplicationsCalcul.lignes(GESTION.analyze(emploi), emploi.getCreneaux());
        assertThat(preuves).hasSize(2);
        assertThat(preuves).allSatisfy(preuve -> {
            assertThat(preuve).containsEntry("code", "conflit_salle").containsEntry("partielle", false);
        });
        assertThat(preuves).extracting(p -> p.get("lecons")).containsExactlyInAnyOrder(List.of("a", "b"), List.of("c", "d"));
        assertThat(preuves).extracting(p -> p.get("faits")).containsExactlyInAnyOrder(
                Map.of("jour", 1, "debut", 480, "fin", 540, "ressource", Map.of("type", "salle", "id", 7L)),
                Map.of("jour", 1, "debut", 780, "fin", 840, "ressource", Map.of("type", "salle", "id", 7L)));
    }

    @Test
    void lePlafondAgregeAttesteLaRessourceEtLeJour() {
        EmploiDuTemps emploi = probleme(lecon("a", matin, true), lecon("b", apresMidi, true));
        emploi.setRessources(List.of(new Ressource(Ressource.Nature.ENSEIGNANT, 5L)));
        emploi.getLecons().forEach(l -> l.setEnseignants(Set.of(5L)));
        emploi.getParametres().setMaxMinutesJourEnseignant(60);
        var preuves = ExplicationsCalcul.lignes(GESTION.analyze(emploi), emploi.getCreneaux());
        assertThat(preuves).singleElement().satisfies(preuve -> assertThat(preuve)
                .containsEntry("code", "max_heures_enseignant").containsEntry("partielle", true)
                .containsEntry("lecons", List.of()).containsEntry("faits", Map.of(
                        "ressource", Map.of("type", "enseignant", "id", 5L), "jour", 1, "minutes", 120, "limiteMinutes", 60)));
    }

    @Test
    void reprendLIdentifiantDeLaContrainteDeclaree() {
        EmploiDuTemps emploi = probleme(lecon("a", matin, false));
        var plage = new ContrainteDeclaree();
        plage.setId(41L);
        plage.setFamille(ContrainteDeclaree.Famille.PLAGE);
        plage.setNiveau(ContrainteDeclaree.Niveau.DUR);
        plage.setLecons(List.of("a"));
        plage.setCreneaux(List.of(matin.getId()));
        emploi.setContraintesDeclarees(List.of(plage));
        emploi.construireVisees();
        var preuves = ExplicationsCalcul.lignes(GESTION.analyze(emploi), emploi.getCreneaux());
        assertThat(preuves).singleElement().satisfies(preuve -> assertThat(preuve)
                .containsEntry("code", "plage_interdite").containsEntry("lecons", List.of("a"))
                .containsEntry("faits", Map.of("contrainteId", 41L)));
    }

    @Test
    void laReferenceEpingleeEcarteLaLeconMobileEtRestaureSonPlacement() {
        Lecon mobile = lecon("m", matin, false);
        EmploiDuTemps emploi = probleme(lecon("a", matin, true), lecon("b", matin, true), mobile);
        var reference = ReponseCalcul.referenceEpinglees(GESTION, emploi);
        assertThat(reference.score().hardScore()).isEqualTo(-1);
        assertThat(mobile.getCreneau()).isSameAs(matin);
        assertThat(mobile.getSalle()).isSameAs(salle);
        var preuves = ExplicationsCalcul.lignes(reference, emploi.getCreneaux());
        assertThat(preuves).singleElement().satisfies(preuve -> assertThat(preuve).containsEntry("lecons", List.of("a", "b")));
    }

    @Test
    void laRessourceDuTrajetNeChangePasLaPenaliteHistorique() {
        Creneau proche = new Creneau(3L, 1, 545, 605, 2, "initiale", null, null);
        Salle autreCampus = new Salle(8L, "Salle B", 40, "Salle", 2L);
        Lecon a = lecon("a", matin, true);
        Lecon b = lecon("b", proche, true);
        a.setEnseignants(Set.of(5L));
        b.setEnseignants(Set.of(5L));
        EmploiDuTemps emploi = probleme(a, b);
        emploi.setCreneaux(List.of(matin, proche));
        emploi.setSalles(List.of(salle, autreCampus));
        b.setCreneau(proche);
        b.setSalle(autreCampus);
        b.setEpinglee(true);
        emploi.setRessources(List.of(new Ressource(Ressource.Nature.ENSEIGNANT, 5L)));
        emploi.getParametres().setTrajetDefautMinutes(30);
        ProblemeRecu.relier(emploi);
        var analyse = GESTION.analyze(emploi);
        var score = analyse.score();
        assertThat(score.hardScore()).isEqualTo(-1);
        assertThat(ExplicationsCalcul.lignes(analyse, emploi.getCreneaux())).singleElement().satisfies(p -> assertThat(p)
                .containsEntry("code", "trajet_campus").containsEntry("dur", -1).containsEntry("partielle", true)
                .containsEntry("faits", Map.of("jour", 1, "ressource", Map.of("type", "enseignant", "id", 5L))));
        assertThat(GESTION.analyze(emploi).score()).isEqualTo(score);
    }

    @Test
    void rendUnePistePuisRestaureLePlacementEtRespecteLesBornes() {
        Lecon mobile = lecon("m", null, false);
        mobile.setSalle(null);
        EmploiDuTemps emploi = probleme(lecon("a", matin, true), mobile);
        var initial = GESTION.update(emploi);
        var analyse = RecherchePlacements.verifier(GESTION, emploi, 2, Duration.ofSeconds(3));
        assertThat(analyse).singleElement().satisfies(d -> {
            assertThat(d.code()).isEqualTo("placement_a_verifier");
            assertThat(d.examines()).isEqualTo(2);
            assertThat(d.candidats()).singleElement().satisfies(c -> assertThat(c.creneauId()).isEqualTo(apresMidi.getId()));
        });
        assertThat(RecherchePlacements.verifier(GESTION, emploi, 1, Duration.ofSeconds(3))).singleElement().satisfies(d -> {
            assertThat(d.code()).isEqualTo("motif_non_etabli");
            assertThat(d.examines()).isEqualTo(1);
            assertThat(d.candidats()).isEmpty();
        });
        assertThat(RecherchePlacements.verifier(GESTION, emploi, 2, Duration.ZERO)).singleElement().satisfies(d -> {
            assertThat(d.code()).isEqualTo("motif_non_etabli");
            assertThat(d.examines()).isZero();
        });
        assertThat(mobile.getCreneau()).isNull();
        assertThat(mobile.getSalle()).isNull();
        assertThat(emploi.getScore()).isEqualTo(initial);
    }

    @Test
    void rendLaPorteeDeDeuxMotifsQuiCouvrentLesCandidats() {
        Lecon mobile = lecon("m", null, false);
        mobile.setSalle(null);
        EmploiDuTemps emploi = probleme(lecon("a", matin, true), mobile);
        var plage = new ContrainteDeclaree();
        plage.setId(41L);
        plage.setFamille(ContrainteDeclaree.Famille.PLAGE);
        plage.setNiveau(ContrainteDeclaree.Niveau.DUR);
        plage.setLecons(List.of("m"));
        plage.setCreneaux(List.of(apresMidi.getId()));
        emploi.setContraintesDeclarees(List.of(plage));
        emploi.construireVisees();
        assertThat(RecherchePlacements.verifier(GESTION, emploi, 2, Duration.ofSeconds(3))).singleElement().satisfies(d -> {
            assertThat(d.code()).isEqualTo("refuse");
            assertThat(d.candidats()).hasSize(2);
            assertThat(d.candidats().stream().flatMap(c -> c.preuves().stream()).map(p -> p.get("code")))
                    .containsExactly("conflit_salle", "plage_interdite");
        });
    }

    private EmploiDuTemps probleme(Lecon... lecons) {
        var emploi = new EmploiDuTemps();
        emploi.setCreneaux(List.of(matin, apresMidi));
        emploi.setSalles(List.of(salle));
        emploi.setLecons(List.of(lecons));
        ProblemeRecu.relier(emploi);
        return emploi;
    }

    private Lecon lecon(String id, Creneau creneau, boolean epinglee) {
        var lecon = new Lecon();
        lecon.setId(id);
        lecon.setEpinglee(epinglee);
        lecon.setRegime("initiale");
        lecon.setLongueur(1);
        lecon.setCreneau(creneau);
        lecon.setSalle(salle);
        return lecon;
    }
}
