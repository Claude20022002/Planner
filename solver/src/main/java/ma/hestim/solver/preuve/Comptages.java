package ma.hestim.solver.preuve;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

import ma.hestim.solver.domain.Creneau;

/**
 * Preuves par comptage, sans recherche : les minutes demandées à une ressource dépassent celles qu'elle
 * offre. Instantané, et l'explication est sûre (une raison, ou une ressource et ses indisponibilités).
 */
final class Comptages {

    /** Minutes demandées et intervalles utilisables, pour une ressource et sa capacité. */
    private static final class Compte {
        long demande;
        final Set<Integer> atomes = new HashSet<>();
    }

    private Comptages() {
    }

    /** La première preuve trouvée, ou une liste vide. */
    static List<Raison> chercher(Relaxation r) {
        Map<Integer, Integer> minutes = minutes(r.creneaux());
        for (Raison raison : r.raisons()) {
            if (raison.nature() == Raison.Nature.INDISPONIBILITES) {
                continue;
            }
            if (depasse(r, raison, false, minutes)) {
                return List.of(raison);
            }
        }
        for (Raison absence : r.raisons()) {
            if (absence.nature() == Raison.Nature.INDISPONIBILITES) {
                Raison personne = r.raisons().stream().filter(x -> x.nature() == Raison.Nature.ENSEIGNANT && x.cle() == absence.cle()).findFirst().orElse(null);
                if (personne != null && depasse(r, personne, true, minutes)) {
                    return List.of(personne, absence);
                }
            }
        }
        return List.of();
    }

    private static boolean depasse(Relaxation r, Raison raison, boolean absences, Map<Integer, Integer> minutes) {
        Compte compte = new Compte();
        for (Relaxation.Demande d : r.demandes(raison, absences)) {
            compte.demande += d.minutes();
            compte.atomes.addAll(d.atomes());
        }
        long offre = compte.atomes.stream().mapToLong(minutes::get).sum() * r.capacite(raison);
        return compte.demande > offre;
    }

    /** Longueur de chaque intervalle élémentaire (identifiant : jour × 1440 + début). */
    private static Map<Integer, Integer> minutes(List<Creneau> creneaux) {
        Map<Integer, TreeMap<Integer, Boolean>> bornes = new HashMap<>();
        for (Creneau c : creneaux) {
            TreeMap<Integer, Boolean> jour = bornes.computeIfAbsent(c.getJour(), j -> new TreeMap<>());
            jour.put(c.getDebut(), true);
            jour.put(c.getFin(), true);
            if (c.getFinAvecSuivant() != null) {
                jour.put(c.getFinAvecSuivant(), true);
            }
        }
        Map<Integer, Integer> resultat = new HashMap<>();
        bornes.forEach((jour, b) -> {
            List<Integer> ordre = new ArrayList<>(b.keySet());
            for (int i = 0; i + 1 < ordre.size(); i++) {
                resultat.put(jour * 1440 + ordre.get(i), ordre.get(i + 1) - ordre.get(i));
            }
        });
        return resultat;
    }
}
