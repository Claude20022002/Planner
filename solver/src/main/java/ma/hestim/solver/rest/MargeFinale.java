package ma.hestim.solver.rest;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.solver.SolutionManager;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Salle;

/**
 * Passe finale de la marge de capacité : créneaux figés, une leçon en dépassement part dans une salle
 * suffisante, libre et du même campus, si les niveaux dur et intermédiaire n'empirent pas. Le score
 * souple peut baisser : c'est le choix de l'école. Chaque changement supprime un dépassement.
 */
final class MargeFinale {

    private MargeFinale() {
    }

    /** Modifie la solution et son score sur place. */
    static void retirerEvitables(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion, EmploiDuTemps solution) {
        boolean encore = solution.getScore() != null && solution.getLecons().stream().anyMatch(MargeFinale::depasse);
        // Le plus gros effectif d'abord : c'est lui qui a le moins de salles suffisantes
        List<Lecon> ordre = solution.getLecons().stream().sorted(Comparator.comparingInt(Lecon::getEffectif).reversed()).toList();
        while (encore) {
            encore = false;
            for (Lecon lecon : ordre) {
                if (depasse(lecon) && !lecon.isEpinglee()) {
                    encore |= deplacer(gestion, solution, lecon);
                }
            }
        }
    }

    private static boolean deplacer(SolutionManager<EmploiDuTemps, HardMediumSoftScore> gestion, EmploiDuTemps solution, Lecon lecon) {
        Salle ancienne = lecon.getSalle();
        HardMediumSoftScore reference = solution.getScore();
        Salle choisie = null;
        HardMediumSoftScore meilleur = null;
        for (Salle salle : lecon.getSallesPossibles()) {
            if (salle.getCapacite() < lecon.getEffectif() || !Objects.equals(salle.getCampusId(), ancienne.getCampusId())
                    || solution.getLecons().stream().anyMatch(l -> l != lecon && l.getSalle() == salle && l.chevauche(lecon))) {
                continue;
            }
            lecon.setSalle(salle);
            HardMediumSoftScore score = gestion.update(solution);
            if (score.hardScore() >= reference.hardScore() && score.mediumScore() >= reference.mediumScore()
                    && (meilleur == null || score.compareTo(meilleur) > 0)) {
                choisie = salle;
                meilleur = score;
            }
        }
        lecon.setSalle(choisie == null ? ancienne : choisie);
        gestion.update(solution);
        return choisie != null;
    }

    static boolean depasse(Lecon lecon) {
        return lecon.getCreneau() != null && lecon.getSalle() != null && lecon.getEffectif() > lecon.getSalle().getCapacite();
    }

    /** Les sur-occupations d'une solution, dans l'ordre des leçons. */
    static List<Map<String, Object>> liste(EmploiDuTemps solution) {
        List<Map<String, Object>> lignes = new ArrayList<>();
        for (Lecon lecon : solution.getLecons()) {
            if (!depasse(lecon)) {
                continue;
            }
            int capacite = lecon.getSalle().getCapacite();
            int exces = lecon.getEffectif() - capacite;
            Map<String, Object> ligne = new LinkedHashMap<>();
            ligne.put("leconId", lecon.getId());
            ligne.put("creneauId", lecon.getCreneau().getId());
            ligne.put("salleId", lecon.getSalle().getId());
            ligne.put("places", exces);
            ligne.put("pourcent", 100 * exces / Math.max(1, capacite));
            lignes.add(ligne);
        }
        return lignes;
    }
}
