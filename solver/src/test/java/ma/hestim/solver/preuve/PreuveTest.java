package ma.hestim.solver.preuve;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.Test;

import com.google.ortools.sat.CpSolverStatus;

import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Voeu;

/** Preuve d'infaisabilité et explication minimale (essai OR-Tools de MOT-14). */
class PreuveTest {

    /** Créneaux de 90 minutes collés, deux par jour. */
    private static EmploiDuTemps probleme(int creneaux) {
        EmploiDuTemps p = new EmploiDuTemps();
        List<Creneau> grille = new ArrayList<>();
        for (int i = 0; i < creneaux; i++) {
            Creneau c = new Creneau();
            c.setId((long) i + 1);
            c.setJour(1 + i / 2);
            c.setDebut(480 + 90 * (i % 2));
            c.setFin(570 + 90 * (i % 2));
            c.setRang(1 + i % 2);
            c.setRegime("initiale");
            grille.add(c);
        }
        p.setCreneaux(grille);
        p.setSalles(new ArrayList<>(List.of(salle(1, "cours", 1), salle(2, "cours", 1), salle(3, "labo", 2))));
        p.setVoeux(new ArrayList<>());
        p.setLecons(new ArrayList<>());
        return p;
    }

    private static Salle salle(long id, String type, long campus) {
        Salle s = new Salle();
        s.setId(id);
        s.setNom("S" + id);
        s.setCapacite(30);
        s.setType(type);
        s.setCampusId(campus);
        return s;
    }

    private static Lecon lecon(EmploiDuTemps p, String type, long enseignant, long groupe) {
        Lecon l = new Lecon();
        l.setId("l" + p.getLecons().size());
        l.setLongueur(1);
        l.setRegime("initiale");
        l.setEnseignants(Set.of(enseignant));
        l.setGroupes(Set.of(groupe));
        l.setGroupesDirects(Set.of(groupe));
        l.setFeuilles(Set.of(groupe));
        l.setEffectif(20);
        l.setTypeSalleRequis(type);
        p.getLecons().add(l);
        return l;
    }

    private static Relaxation relaxation(EmploiDuTemps p) {
        p.preparerValeursPossibles();
        return new Relaxation(p);
    }

    private static CpSolverStatus statut(Relaxation r) {
        return r.resoudre(r.raisons(), 5);
    }

    private static List<Raison> explication(Relaxation r) {
        return new Explication(r, System.nanoTime() + 20_000_000_000L).chercher();
    }

    @Test
    void uneSeanceDeTropPourUnEnseignantLeDesigneSeul() {
        EmploiDuTemps p = probleme(4);
        for (int i = 0; i < 5; i++) {
            lecon(p, "cours", 7, 100 + i);
        }
        lecon(p, "cours", 8, 200);
        Relaxation r = relaxation(p);
        assertThat(statut(r)).isEqualTo(CpSolverStatus.INFEASIBLE);
        assertThat(explication(r)).extracting(Raison::nature, Raison::cle).containsExactly(org.assertj.core.groups.Tuple.tuple(Raison.Nature.ENSEIGNANT, 7L));
    }

    @Test
    void lesIndisponibilitesEntrentDansLExplicationSeulementSiElleComptent() {
        EmploiDuTemps p = probleme(4);
        p.getVoeux().add(new Voeu(7L, 1L, Voeu.Type.INDISPONIBLE));
        p.getVoeux().add(new Voeu(8L, 1L, Voeu.Type.INDISPONIBLE));
        for (int i = 0; i < 4; i++) {
            lecon(p, "cours", 7, 100 + i);
        }
        lecon(p, "cours", 8, 200);
        Relaxation r = relaxation(p);
        assertThat(explication(r)).extracting(Raison::nature, Raison::cle).containsExactlyInAnyOrder(
                org.assertj.core.groups.Tuple.tuple(Raison.Nature.ENSEIGNANT, 7L),
                org.assertj.core.groups.Tuple.tuple(Raison.Nature.INDISPONIBILITES, 7L));
    }

    @Test
    void tropDeSeancesPourUneFamilleDeSalles() {
        EmploiDuTemps p = probleme(2);
        for (int i = 0; i < 3; i++) {
            lecon(p, "labo", 10 + i, 100 + i);
        }
        Relaxation r = relaxation(p);
        assertThat(statut(r)).isEqualTo(CpSolverStatus.INFEASIBLE);
        assertThat(explication(r)).extracting(Raison::nature).containsExactly(Raison.Nature.SALLES);
    }

    @Test
    void lesComptagesDisentLesTroisCasSansRecherche() {
        EmploiDuTemps p = probleme(4);
        p.getVoeux().add(new Voeu(7L, 1L, Voeu.Type.INDISPONIBLE));
        for (int i = 0; i < 4; i++) {
            lecon(p, "cours", 7, 100 + i);
        }
        assertThat(Comptages.chercher(relaxation(p))).extracting(Raison::nature)
                .containsExactly(Raison.Nature.ENSEIGNANT, Raison.Nature.INDISPONIBILITES);
        lecon(p, "cours", 7, 200);
        assertThat(Comptages.chercher(relaxation(p))).extracting(Raison::nature).containsExactly(Raison.Nature.ENSEIGNANT);
        EmploiDuTemps q = probleme(2);
        for (int i = 0; i < 2; i++) {
            lecon(q, "labo", 10 + i, 100 + i);
        }
        assertThat(Comptages.chercher(relaxation(q))).isEmpty();
        lecon(q, "labo", 12, 102);
        assertThat(Comptages.chercher(relaxation(q))).extracting(Raison::nature).containsExactly(Raison.Nature.SALLES);
    }

    @Test
    void leTrajetEntreCampusCompte() {
        EmploiDuTemps p = probleme(2);
        lecon(p, "labo", 7, 100);
        lecon(p, "cours", 8, 100);
        p.getParametres().setTrajetDefautMinutes(30);
        assertThat(statut(relaxation(p))).isEqualTo(CpSolverStatus.INFEASIBLE);
        p.getParametres().setTrajets(Map.of("1-2", 0));
        assertThat(statut(relaxation(p))).isNotEqualTo(CpSolverStatus.INFEASIBLE);
    }

    @Test
    void lePlafondDeLaJourneeCompte() {
        EmploiDuTemps p = probleme(2);
        lecon(p, "cours", 7, 100);
        lecon(p, "cours", 8, 100);
        p.getParametres().setMaxMinutesJourGroupe(90);
        assertThat(statut(relaxation(p))).isEqualTo(CpSolverStatus.INFEASIBLE);
        p.getParametres().setMaxMinutesJourGroupe(180);
        assertThat(statut(relaxation(p))).isNotEqualTo(CpSolverStatus.INFEASIBLE);
    }

    @Test
    void uneSeanceSansSalleOuSansCreneauSeDitSansCalcul() {
        EmploiDuTemps p = probleme(2);
        lecon(p, "amphi", 7, 100);
        lecon(p, "cours", 8, 101).setRegime("continue");
        assertThat(relaxation(p).immediates()).hasSize(2);
    }

    @Test
    void unProblemeFaisableNAPasDePreuve() {
        EmploiDuTemps p = probleme(4);
        for (int i = 0; i < 4; i++) {
            lecon(p, "cours", 7, 100);
        }
        Relaxation r = relaxation(p);
        assertThat(r.immediates()).isEmpty();
        assertThat(statut(r)).isIn(CpSolverStatus.OPTIMAL, CpSolverStatus.FEASIBLE);
    }
}
