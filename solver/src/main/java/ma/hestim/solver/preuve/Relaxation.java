package ma.hestim.solver.preuve;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;

import com.google.ortools.Loader;
import com.google.ortools.sat.CpSolver;
import com.google.ortools.sat.CpSolverStatus;

import ma.hestim.solver.domain.Creneau;
import ma.hestim.solver.domain.EmploiDuTemps;
import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Ressource;
import ma.hestim.solver.domain.Salle;
import ma.hestim.solver.domain.Voeu;

/**
 * Le problème sans les salles exactes (MOT-14, essai OR-Tools) : une variable par leçon, créneau et
 * campus. Chaque règle posée est nécessaire à un planning valide : si ce modèle n'a pas de solution,
 * le problème n'en a pas. L'inverse est faux. Les contraintes déclarées sont ignorées.
 */
final class Relaxation {

    static {
        Loader.loadNativeLibraries();
    }

    /** Une valeur possible : le créneau, le campus (null sans salle), les intervalles et les minutes occupés. */
    record Valeur(Creneau creneau, Long campus, List<Integer> atomes, List<Long> creneaux, int minutes) {
    }

    /** Deux leçons d'une ressource ne peuvent pas finir et commencer à ces instants sur deux campus. */
    record Trop(int fin, int debut, Long avant, Long apres) {
    }

    final EmploiDuTemps probleme;
    final Map<Lecon, List<Valeur>> valeurs = new LinkedHashMap<>();
    final Map<Lecon, Map<Long, Set<Salle>>> sallesParCampus = new HashMap<>();
    private final Map<Long, Set<Long>> indisponibles = new HashMap<>();
    final List<Set<Salle>> familles = new ArrayList<>();
    final List<Trop> trajets = new ArrayList<>();
    private final List<Raison> raisons = new ArrayList<>();
    private final List<String> immediates = new ArrayList<>();

    Relaxation(EmploiDuTemps probleme) {
        this.probleme = probleme;
        probleme.getVoeux().stream().filter(v -> v.getType() == Voeu.Type.INDISPONIBLE)
                .forEach(v -> indisponibles.computeIfAbsent(v.getEnseignantId(), e -> new HashSet<>()).add(v.getCreneauId()));
        probleme.getLecons().forEach(this::preparer);
        preparerFamilles();
        preparerTrajets();
        preparerRaisons();
    }

    /** Leçons qu'aucun créneau ou aucune salle ne peut recevoir : impossible sans même calculer. */
    List<String> immediates() {
        return immediates;
    }

    List<Raison> raisons() {
        return raisons;
    }

    List<Creneau> creneaux() {
        return probleme.getCreneaux();
    }

    /** Ce qu'une leçon demande à une ressource : ses minutes, au mieux, et les intervalles où elle peut tomber. */
    record Demande(int minutes, Set<Integer> atomes) {
    }

    /** Les demandes faites à une raison ; {@code absences} : sans les créneaux où l'enseignant est indisponible. */
    List<Demande> demandes(Raison raison, boolean absences) {
        List<Demande> resultat = new ArrayList<>();
        valeurs.forEach((l, possibles) -> {
            if (!concerne(raison, l)) {
                return;
            }
            Set<Integer> atomes = new HashSet<>();
            int minutes = Integer.MAX_VALUE;
            for (Valeur v : possibles) {
                if (absences && !l.isEpinglee() && bloque(raison.cle(), v)) {
                    continue;
                }
                atomes.addAll(v.atomes());
                minutes = Math.min(minutes, v.minutes());
            }
            resultat.add(new Demande(atomes.isEmpty() ? 0 : minutes, atomes));
        });
        return resultat;
    }

    int capacite(Raison raison) {
        return raison.nature() == Raison.Nature.SALLES ? familles.get((int) raison.cle()).size() : 1;
    }

    private boolean concerne(Raison raison, Lecon l) {
        return switch (raison.nature()) {
            case ENSEIGNANT, INDISPONIBILITES -> l.getEnseignants().contains(raison.cle());
            case GROUPE -> l.getFeuillesEffectives().contains(raison.cle());
            case SALLES -> {
                Map<Long, Set<Salle>> campus = sallesParCampus.get(l);
                yield campus.values().stream().noneMatch(Set::isEmpty)
                        && campus.values().stream().allMatch(familles.get((int) raison.cle())::containsAll);
            }
        };
    }

    private void preparer(Lecon l) {
        Map<Long, Set<Salle>> campus = new LinkedHashMap<>();
        l.getSallesPossibles().forEach(s -> campus.computeIfAbsent(s.getCampusId(), c -> new LinkedHashSet<>()).add(s));
        if (campus.isEmpty()) {
            if (!l.isDistanciel() && !l.isEpinglee()) {
                immediates.add("Séance " + l.getId() + " : aucune salle du bon type, assez grande et équipée");
            }
            campus.put(null, Set.of());
        }
        sallesParCampus.put(l, campus);
        List<Valeur> possibles = new ArrayList<>();
        for (Creneau c : l.getCreneauxPossibles()) {
            boolean recevable = (l.getRegime() == null || l.getRegime().equals(c.getRegime()))
                    && (l.getLongueur() == 1 || c.getSuivantId() != null);
            if (!recevable && !l.isEpinglee()) {
                continue;
            }
            boolean double2 = l.getLongueur() == 2 && c.getFinAvecSuivant() != null;
            List<Long> occupes = l.getLongueur() == 2 && c.getSuivantId() != null ? List.of(c.getId(), c.getSuivantId()) : List.of(c.getId());
            for (Long site : campus.keySet()) {
                possibles.add(new Valeur(c, site, double2 ? c.getAtomesAvecSuivant() : c.getAtomes(), occupes,
                        (double2 ? c.getFinAvecSuivant() : c.getFin()) - c.getDebut()));
            }
        }
        if (possibles.isEmpty()) {
            immediates.add("Séance " + l.getId() + " : aucun créneau de son régime ne peut la recevoir");
        } else if (!l.isEpinglee() && possibles.stream().allMatch(v -> bloquee(l, v))) {
            immediates.add("Séance " + l.getId() + " : ses enseignants ne sont disponibles ensemble sur aucun créneau possible");
        }
        valeurs.put(l, possibles);
    }

    private boolean bloquee(Lecon l, Valeur v) {
        return l.getEnseignants().stream().anyMatch(e -> bloque(e, v));
    }

    boolean bloque(Long enseignant, Valeur v) {
        Set<Long> non = indisponibles.get(enseignant);
        return non != null && v.creneaux().stream().anyMatch(non::contains);
    }

    /** Condition de Hall : les ensembles de salles réellement demandés, et leurs unions deux à deux quand ils se croisent. */
    private void preparerFamilles() {
        Set<Set<Salle>> demandees = new LinkedHashSet<>();
        sallesParCampus.values().forEach(m -> demandees.addAll(m.values()));
        demandees.remove(Set.of());
        Set<Set<Salle>> toutes = new LinkedHashSet<>(demandees);
        for (Set<Salle> a : demandees) {
            for (Set<Salle> b : demandees) {
                if (a != b && a.stream().anyMatch(b::contains)) {
                    Set<Salle> union = new HashSet<>(a);
                    union.addAll(b);
                    toutes.add(union);
                }
            }
        }
        familles.addAll(toutes);
    }

    /** Trajets trop longs pour deux séances voisines ; sans effet si un trajet dépasse un créneau (la règle ne vise que les voisines). */
    private void preparerTrajets() {
        Set<Long> sites = new TreeSet<>();
        probleme.getSalles().stream().map(Salle::getCampusId).filter(Objects::nonNull).forEach(sites::add);
        int long1 = 0;
        for (Long a : sites) {
            for (Long b : sites) {
                long1 = Math.max(long1, probleme.getParametres().trajet(a, b));
            }
        }
        int court = probleme.getCreneaux().stream().mapToInt(c -> c.getFin() - c.getDebut()).min().orElse(0);
        if (long1 == 0 || long1 >= court) {
            return;
        }
        Set<Trop> vus = new LinkedHashSet<>();
        for (Creneau x : probleme.getCreneaux()) {
            for (Creneau y : probleme.getCreneaux()) {
                int pause = y.getDebut() - x.getFin();
                if (x.getJour() != y.getJour() || pause < 0 || pause >= long1) {
                    continue;
                }
                for (Long a : sites) {
                    for (Long b : sites) {
                        if (!a.equals(b) && pause < probleme.getParametres().trajet(a, b)) {
                            vus.add(new Trop(x.getJour() * 1440 + x.getFin(), y.getJour() * 1440 + y.getDebut(), a, b));
                        }
                    }
                }
            }
        }
        trajets.addAll(vus);
    }

    private void preparerRaisons() {
        for (int i = 0; i < familles.size(); i++) {
            Set<String> types = new TreeSet<>();
            familles.get(i).forEach(s -> types.add(String.valueOf(s.getType())));
            raisons.add(new Raison(Raison.Nature.SALLES, i, familles.get(i).size() + " salle(s) : " + String.join(", ", types)));
        }
        Map<Ressource, Integer> nombre = new LinkedHashMap<>();
        probleme.getLecons().forEach(l -> l.getRessources().forEach(r -> nombre.merge(r, 1, Integer::sum)));
        nombre.forEach((r, n) -> {
            boolean groupe = r.getNature() == Ressource.Nature.GROUPE;
            raisons.add(new Raison(groupe ? Raison.Nature.GROUPE : Raison.Nature.ENSEIGNANT, r.getId(),
                    (groupe ? "Groupe " : "Enseignant ") + r.getId() + " : " + n + " séance(s)"));
            if (!groupe && indisponibles.containsKey(r.getId())) {
                raisons.add(new Raison(Raison.Nature.INDISPONIBILITES, r.getId(),
                        "Indisponibilités de l'enseignant " + r.getId() + " : " + indisponibles.get(r.getId()).size() + " créneau(x)"));
            }
        });
        raisons.sort(Comparator.comparing(Raison::nature).thenComparingLong(Raison::cle));
    }

    /** Résout avec les seuls groupes de contraintes donnés. */
    CpSolverStatus resoudre(Collection<Raison> actives, double secondes) {
        Modele m = new Modele(this, new HashSet<>(actives));
        CpSolver solveur = new CpSolver();
        solveur.getParameters().setNumWorkers(1).setMaxTimeInSeconds(Math.max(0.05, secondes));
        return solveur.solve(m.modele);
    }
}
