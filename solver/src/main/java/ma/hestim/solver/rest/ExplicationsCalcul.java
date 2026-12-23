// Rôle : conserver les faits de chaque correspondance dure dans le résultat du solveur.
package ma.hestim.solver.rest;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NavigableSet;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.stream.Stream;

import ai.timefold.solver.core.api.score.analysis.MatchAnalysis;
import ai.timefold.solver.core.api.score.analysis.ScoreAnalysis;
import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.score.stream.DefaultConstraintJustification;
import ma.hestim.solver.contraintes.ContraintesDeclarees;
import ma.hestim.solver.contraintes.ContraintesEmploiDuTemps.Journee;
import ma.hestim.solver.contraintes.ContraintesDeclarees.JustificationDeclaree;
import ma.hestim.solver.domain.ContrainteDeclaree.Famille;
import ma.hestim.solver.domain.ContrainteDeclaree.Niveau;
import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Occupation;
import ma.hestim.solver.domain.Parametres;
import ma.hestim.solver.domain.Ressource;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Voeu;

final class ExplicationsCalcul {
    static final String HEURES_MAXIMALES = "Heures maximales par jour";
    static final Map<String, String> CODES = Map.ofEntries(
            Map.entry("Salle déjà occupée", "conflit_salle"),
            Map.entry("Enseignant déjà pris", "conflit_enseignant"),
            Map.entry("Groupe déjà pris", "conflit_groupe"),
            Map.entry("Capacité de la salle", "capacite"),
            Map.entry("Type de salle", "type_salle"),
            Map.entry("Équipements de la salle", "equipements"),
            Map.entry("Salle requise en présentiel", "salle_requise"),
            Map.entry("Grille du régime", "grille_regime"),
            Map.entry("Deux créneaux consécutifs", "creneaux_consecutifs"),
            Map.entry("Enseignant indisponible", "enseignant_indisponible"),
            Map.entry("Temps de trajet entre campus", "trajet_campus"),
            Map.entry(ContraintesDeclarees.nom(Famille.PLAGE, Niveau.DUR), "plage_interdite"),
            Map.entry(ContraintesDeclarees.nom(Famille.PLAFOND, Niveau.DUR), "plafond_par_jour"),
            Map.entry(ContraintesDeclarees.nom(Famille.REPARTITION, Niveau.DUR), "repartition"),
            Map.entry(ContraintesDeclarees.nom(Famille.ENSEMBLE, Niveau.DUR), "ensemble_ou_separe"));

    private ExplicationsCalcul() {}

    static List<Map<String, Object>> lignes(ScoreAnalysis<HardMediumSoftScore> analyse, List<Creneau> creneaux) {
        if (analyse == null || analyse.score().hardScore() == 0) return List.of();
        TreeSet<Integer> bornes = new TreeSet<>();
        for (Creneau creneau : creneaux) {
            int jour = creneau.getJour() * 1440;
            bornes.add(jour + creneau.getDebut());
            bornes.add(jour + creneau.getFin());
            if (creneau.getFinAvecSuivant() != null) bornes.add(jour + creneau.getFinAvecSuivant());
        }
        List<Map<String, Object>> lignes = new ArrayList<>();
        for (var contrainte : analyse.constraintMap().values()) {
            if (contrainte.matches() == null || contrainte.score().hardScore() >= 0) continue;
            contrainte.matches().stream().filter(m -> m.score().hardScore() < 0)
                    .map(m -> ligne(m, bornes)).forEach(lignes::add);
        }
        // Les clés des lignes et les références de leçons sont ordonnées avant la mise en page.
        lignes.sort(Comparator.comparing(Map::toString));
        return lignes;
    }

    private static Map<String, Object> ligne(MatchAnalysis<HardMediumSoftScore> correspondance, NavigableSet<Integer> bornes) {
        String regle = correspondance.constraintRef().constraintName();
        Map<String, Object> ligne = new TreeMap<>();
        Map<String, Object> faits = new TreeMap<>();
        ligne.put("contrainte", regle);
        ligne.put("dur", correspondance.score().hardScore());
        ligne.put("faits", faits);
        String code = CODES.getOrDefault(regle, "motif_non_etabli");
        boolean partielle = true;
        List<String> ids = List.of();
        if (correspondance.justification() instanceof JustificationDeclaree declaree) {
            ids = declaree.lecons().stream().distinct().sorted().toList();
            if (declaree.contrainte() != null) faits.put("contrainteId", declaree.contrainte());
            partielle = !"plage_interdite".equals(code) || ids.size() != 1 || declaree.contrainte() == null;
        } else if (correspondance.justification() instanceof DefaultConstraintJustification justification) {
            List<Object> sources = justification.getFacts();
            List<Lecon> lecons = sources.stream()
                    .flatMap(f -> f instanceof Collection<?> liste ? liste.stream() : Stream.of(f))
                    .filter(Lecon.class::isInstance).map(Lecon.class::cast)
                    .sorted(Comparator.comparing(Lecon::getId)).distinct().toList();
            ids = lecons.stream().map(Lecon::getId).toList();
            if (sources.size() == 4 && sources.get(0) instanceof Ressource ressource
                    && sources.get(1) instanceof Integer jour && sources.get(2) instanceof Integer minutes
                    && sources.get(3) instanceof Parametres parametres && regle.equals(HEURES_MAXIMALES)) {
                boolean groupe = ressource.getNature() == Ressource.Nature.GROUPE;
                code = groupe ? "max_heures_groupe" : "max_heures_enseignant";
                faits.put("ressource", ressource(ressource));
                faits.put("jour", jour);
                faits.put("minutes", minutes);
                faits.put("limiteMinutes", groupe ? parametres.getMaxMinutesJourGroupe() : parametres.getMaxMinutesJourEnseignant());
            } else if ("trajet_campus".equals(code) && sources.getFirst() instanceof Journee journee
                    && journee.qui() instanceof Ressource ressource) {
                faits.put("ressource", ressource(ressource));
                faits.put("jour", journee.jour());
            } else {
                partielle = !faitsPlacement(code, sources, lecons, faits, bornes) || code.equals("motif_non_etabli");
            }
        }
        ligne.put("code", code);
        ligne.put("partielle", partielle);
        ligne.put("lecons", ids);
        return ligne;
    }

    private static boolean faitsPlacement(String code, List<Object> sources, List<Lecon> lecons,
            Map<String, Object> faits, NavigableSet<Integer> bornes) {
        if (sources.isEmpty()) return false;
        if (sources.getFirst() instanceof Occupation occupation) {
            if (occupation.qui() instanceof Ressource ressource) faits.put("ressource", ressource(ressource));
            if (occupation.qui() instanceof Salle salle) faits.put("ressource", ressource("salle", salle.getId()));
            int jour = occupation.atome() / 1440;
            int debut = occupation.atome() % 1440;
            faits.put("jour", jour);
            faits.put("debut", debut);
            Integer fin = bornes.higher(occupation.atome());
            if (fin != null && fin <= (jour + 1) * 1440) faits.put("fin", fin - jour * 1440);
            return lecons.size() == 2 && faits.containsKey("ressource") && faits.containsKey("fin");
        }
        if (sources.getFirst() instanceof Lecon lecon) {
            faits.put("jour", lecon.getJour());
            faits.put("debut", lecon.getDebut());
            faits.put("fin", lecon.getFin());
            Salle salle = lecon.getSalle();
            if (salle != null) faits.put("salleId", salle.getId());
            if ("capacite".equals(code) && salle != null) {
                faits.put("effectif", lecon.getEffectif());
                faits.put("limite", salle.getLimite());
            }
            if (sources.size() == 3 && sources.get(2) instanceof Voeu voeu) {
                faits.put("enseignantId", voeu.getEnseignantId());
                faits.put("creneauVoeuId", voeu.getCreneauId());
            }
            return true;
        }
        // Une règle agrégée peut fournir une journée de leçons sans désigner la paire pénalisée.
        if (!lecons.isEmpty() && lecons.stream().map(Lecon::getJour).distinct().count() == 1) {
            faits.put("jour", lecons.getFirst().getJour());
        }
        return false;
    }

    private static Map<String, Object> ressource(Ressource ressource) {
        return ressource(ressource.getNature().name().toLowerCase(Locale.ROOT), ressource.getId());
    }

    private static Map<String, Object> ressource(String type, Long id) {
        Map<String, Object> cible = new TreeMap<>();
        cible.put("type", type);
        cible.put("id", id);
        return cible;
    }
}
