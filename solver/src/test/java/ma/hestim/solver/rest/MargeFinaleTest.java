package ma.hestim.solver.rest;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ai.timefold.solver.core.api.solver.SolverFactory;
import ai.timefold.solver.core.config.solver.SolverConfig;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Tolerance;

/** Passe finale de la marge de capacité et contrôle des champs reçus. */
class MargeFinaleTest {

    private final SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion = SolutionManager.create(
            SolverFactory.<EmploiDuTemps>create(new SolverConfig().withSolutionClass(EmploiDuTemps.class).withEntityClasses(Lecon.class)
                    .withConstraintProviderClass(ContraintesEmploiDuTemps.class)));

    private static Salle salle(long id, int capacite, long campus) {
        Salle s = new Salle(id, "S" + id, capacite, "cours", campus);
        s.setTolerance(new Tolerance(10, 5));
        return s;
    }

    private static EmploiDuTemps probleme(Salle... salles) {
        Creneau c = new Creneau();
        c.setId(1L);
        c.setJour(1);
        c.setDebut(480);
        c.setFin(540);
        c.setRang(1);
        c.setRegime("initiale");
        EmploiDuTemps p = new EmploiDuTemps();
        p.setCreneaux(List.of(c));
        p.setSalles(List.of(salles));
        p.setVoeux(new ArrayList<>());
        p.setRessources(new ArrayList<>());
        p.setLecons(new ArrayList<>());
        return p;
    }

    private static Lecon lecon(EmploiDuTemps p, long n, int effectif, Salle salle) {
        Lecon l = new Lecon();
        l.setId("l" + n);
        l.setEnseignementId(n);
        l.setCoursId(n);
        l.setType("TD");
        l.setRegime("initiale");
        l.setLongueur(1);
        l.setEnseignants(Set.of(n));
        l.setGroupes(Set.of(n));
        l.setGroupesDirects(Set.of(n));
        l.setFeuilles(Set.of(n));
        l.setEffectif(effectif);
        l.setCreneau(p.getCreneaux().get(0));
        l.setSalle(salle);
        p.getLecons().add(l);
        return l;
    }

    private void passer(EmploiDuTemps p) {
        p.preparerValeursPossibles();
        gestion.update(p);
        MargeFinale.retirerEvitables(gestion, p);
    }

    @Test
    void uneSalleSuffisanteLibreLEmporteMemeSiLeScoreSoupleBaisse() {
        Salle petite = salle(1, 18, 1);
        Salle enorme = salle(2, 400, 1);
        EmploiDuTemps p = probleme(petite, enorme);
        Lecon l = lecon(p, 1, 19, petite);
        passer(p);
        assertThat(l.getSalle()).isSameAs(enorme);
        assertThat(p.getScore()).isEqualTo(gestion.update(p, ai.timefold.solver.core.api.solver.SolutionUpdatePolicy.UPDATE_SCORE_ONLY));
        assertThat(MargeFinale.liste(p)).isEmpty();
    }

    @Test
    void occupeeOuSurUnAutreCampusElleNeConvientPas() {
        Salle petite = salle(1, 18, 1);
        Salle autre = salle(2, 20, 2);
        Salle prise = salle(3, 20, 1);
        EmploiDuTemps p = probleme(petite, autre, prise);
        Lecon l = lecon(p, 1, 19, petite);
        lecon(p, 2, 19, prise);
        passer(p);
        assertThat(l.getSalle()).isSameAs(petite);
        assertThat(MargeFinale.liste(p)).containsExactly(Map.of("leconId", "l1", "creneauId", 1L, "salleId", 1L, "places", 1, "pourcent", 5));
    }

    @Test
    void unDeplacementEnPermetUnAutre() {
        // l1 (19) quitte la salle de 18 pour celle de 20 ; l2 (18) n'est pas en dépassement et ne bouge pas
        Salle a = salle(1, 18, 1);
        Salle b = salle(2, 20, 1);
        Salle c = salle(3, 22, 1);
        EmploiDuTemps p = probleme(a, b, c);
        Lecon l1 = lecon(p, 1, 19, a);
        Lecon l2 = lecon(p, 2, 22, b);
        passer(p);
        assertThat(l2.getSalle()).isSameAs(c);
        assertThat(l1.getSalle()).isSameAs(b);
    }

    @Test
    void uneLeconEpingleeResteEnPlace() {
        Salle petite = salle(1, 18, 1);
        EmploiDuTemps p = probleme(petite, salle(2, 20, 1));
        Lecon l = lecon(p, 1, 19, petite);
        l.setEpinglee(true);
        passer(p);
        assertThat(l.getSalle()).isSameAs(petite);
    }

    @Test
    void lesChampsHorsBornesSontRefuses() {
        Salle s = salle(1, 18, 1);
        EmploiDuTemps p = probleme(s);
        assertThat(ProblemeRecu.verifier(p)).isNull();
        for (Tolerance t : List.of(new Tolerance(101, null), new Tolerance(-1, null), new Tolerance(null, -1))) {
            s.setTolerance(t);
            assertThat(ProblemeRecu.verifier(p)).contains("Salle invalide");
        }
        s.setTolerance(null);
        s.setPlafondDur(-1);
        assertThat(ProblemeRecu.verifier(p)).contains("Salle invalide");
    }
}
