// Remonte les affectations N1 et contrôle chaque solution lue à l'aide des contraintes Timefold.
package ma.hestim.solver.moteur;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import ai.timefold.solver.core.api.score.analysis.ScoreAnalysis;
import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.noyau.Calcul.Affectations;
import ma.hestim.solver.noyau.Calcul.Resultat;
import ma.hestim.solver.rest.ProblemeRecu;
import ma.hestim.solver.rest.RecherchePlacements;
import ma.hestim.solver.rest.ReponseCalcul;

final class ControleNoyau {
    private record Placement(Lecon lecon, Creneau creneau, Salle salle) {
        void restaurer() {
            lecon.setCreneau(creneau);
            lecon.setSalle(salle);
        }
    }

    private final SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions;
    private final EmploiDuTemps probleme;
    private final List<Lecon> lecons;
    private final List<Creneau> creneaux;
    private final List<Salle> salles;
    private final List<Placement> placementInitial;
    private final HardMediumSoftScore scoreInitial;
    private final ScoreAnalysis<HardMediumSoftScore> heritees;

    ControleNoyau(SolutionManager<EmploiDuTemps, HardMediumSoftScore> solutions, EmploiDuTemps probleme,
            Traduction.Resultat traduction) {
        this.solutions = solutions;
        this.probleme = probleme;
        scoreInitial = probleme.getScore();
        ProblemeRecu.relier(probleme);
        lecons = dansOrdre(traduction.lecons(), probleme.getLecons(), Lecon::getId);
        creneaux = dansOrdre(traduction.creneaux(), probleme.getCreneaux(), Creneau::getId);
        salles = dansOrdre(traduction.salles(), probleme.getSalles(), Salle::getId);
        placementInitial = probleme.getLecons().stream().filter(l -> !l.isEpinglee())
                .map(l -> new Placement(l, l.getCreneau(), l.getSalle())).toList();
        heritees = ReponseCalcul.referenceEpinglees(solutions, probleme);
    }

    Map<String, Object> verifier(Affectations affectations, Resultat resultat) {
        for (int i = 0; i < affectations.taille(); i++) {
            Lecon lecon = lecons.get(i);
            lecon.setCreneau(valeur(creneaux, affectations.creneau(i)));
            lecon.setSalle(valeur(salles, affectations.salle(i)));
        }
        var analyse = solutions.analyze(probleme);
        verifierDur(analyse);
        HardMediumSoftScore score = HardMediumSoftScore.of(0, analyse.score().mediumScore(), analyse.score().softScore());
        Map<String, Object> reponse = ReponseCalcul.former(probleme, score);
        ReponseCalcul.expliquer(analyse, reponse, false);
        List<String> nonPlacees = lecons.stream().filter(l -> l.getCreneau() == null).map(Lecon::getId).toList();
        reponse.put("partiel", !nonPlacees.isEmpty());
        reponse.put("nombreNonPlacees", nonPlacees.size());
        reponse.put("leconsNonPlacees", nonPlacees);
        reponse.put("valide", nonPlacees.isEmpty());
        reponse.put("fautesHeritees", bilanHeritees());
        if (resultat != null && (resultat.nonPlacees() != nonPlacees.size() || resultat.dur() != 0)) {
            throw new IllegalStateException("Le témoin du noyau ne correspond pas aux affectations.");
        }
        if (resultat != null) ReponseCalcul.ajouterPreuves(reponse, probleme, analyse, heritees);
        return reponse;
    }

    private void verifierDur(ScoreAnalysis<HardMediumSoftScore> analyse) {
        for (var contrainte : analyse.constraintMap().values()) {
            var heritee = heritees == null ? null : heritees.constraintMap().get(contrainte.constraintRef());
            int reference = heritee == null ? 0 : heritee.score().hardScore();
            if (contrainte.score().hardScore() < reference) {
                throw new IllegalStateException("Contrôle Timefold : faute dure nouvelle pour « "
                        + contrainte.constraintRef().constraintName() + " » ("
                        + contrainte.score().hardScore() + " contre " + reference + " sur les épinglées).");
            }
        }
    }

    private Map<String, Object> bilanHeritees() {
        if (heritees == null || heritees.score().hardScore() == 0) {
            return Map.of("dur", 0, "violations", List.of(), "leconsEnConflit", List.of());
        }
        Map<String, Object> bilan = new HashMap<>();
        bilan.put("dur", heritees.score().hardScore());
        ReponseCalcul.expliquer(heritees, bilan, true);
        return bilan;
    }

    boolean aucunPlacementNouveau() {
        return !placementInitial.isEmpty() && placementInitial.stream().noneMatch(p -> p.lecon().getCreneau() != null);
    }

    void ajouterDiagnostic(Map<String, Object> reponse) {
        RecherchePlacements.ajouter(solutions, probleme, reponse);
    }

    void restaurer() {
        placementInitial.forEach(Placement::restaurer);
        probleme.setScore(scoreInitial);
    }

    private static <T, I> List<T> dansOrdre(List<I> ids, List<T> valeurs, Function<T, I> id) {
        var index = valeurs.stream().collect(Collectors.toMap(id, Function.identity()));
        return ids.stream().map(index::get).toList();
    }

    private static <T> T valeur(List<T> liste, int indice) {
        return indice < 0 ? null : liste.get(indice);
    }
}
