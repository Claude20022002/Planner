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
import com.google.ortools.sat.BoolVar;
import com.google.ortools.sat.CpModel;
import com.google.ortools.sat.CpSolver;
import com.google.ortools.sat.CpSolverStatus;
import com.google.ortools.sat.LinearExpr;
import com.google.ortools.sat.Literal;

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
    private record Valeur(Creneau creneau, Long campus, List<Integer> atomes, List<Long> creneaux, int minutes) {
    }

    /** Deux leçons d'une ressource ne peuvent pas finir et commencer à ces instants sur deux campus. */
    private record Trop(int fin, int debut, Long avant, Long apres) {
    }

    private final EmploiDuTemps probleme;
    private final Map<Lecon, List<Valeur>> valeurs = new LinkedHashMap<>();
    private final Map<Lecon, Map<Long, Set<Salle>>> sallesParCampus = new HashMap<>();
    private final Map<Long, Set<Long>> indisponibles = new HashMap<>();
    private final List<Set<Salle>> familles = new ArrayList<>();
    private final List<Trop> trajets = new ArrayList<>();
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

    private boolean bloque(Long enseignant, Valeur v) {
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
        Modele m = new Modele(new HashSet<>(actives));
        CpSolver solveur = new CpSolver();
        solveur.getParameters().setNumWorkers(1).setMaxTimeInSeconds(Math.max(0.05, secondes));
        return solveur.solve(m.modele);
    }

    /** Construction d'un modèle CP-SAT pour un ensemble de raisons actives. */
    private final class Modele {

        final CpModel modele = new CpModel();
        private final Set<Raison> actives;
        private final Set<Long> enseignants = new HashSet<>();
        private final Set<Long> groupes = new HashSet<>();
        private final Set<Long> absences = new HashSet<>();
        private final Map<Ressource, Map<Integer, List<Literal>>> occupation = new LinkedHashMap<>();
        private final Map<Ressource, Map<Integer, List<BoolVar>>> duJour = new LinkedHashMap<>();
        private final Map<Ressource, Map<Integer, List<Long>>> minutesDuJour = new HashMap<>();
        private final Map<Set<Salle>, Map<Integer, List<BoolVar>>> parFamille = new LinkedHashMap<>();
        private final Map<Ressource, Map<String, List<Literal>>> bornes = new HashMap<>();

        Modele(Set<Raison> actives) {
            this.actives = actives;
            for (Raison r : actives) {
                switch (r.nature()) {
                    case ENSEIGNANT -> enseignants.add(r.cle());
                    case GROUPE -> groupes.add(r.cle());
                    case INDISPONIBILITES -> absences.add(r.cle());
                    default -> { }
                }
            }
            valeurs.forEach(this::variables);
            occupation.values().forEach(m -> m.values().forEach(x -> modele.addAtMostOne(x)));
            plafonds();
            salles();
            trajets();
        }

        private boolean active(Ressource r) {
            return (r.getNature() == Ressource.Nature.GROUPE ? groupes : enseignants).contains(r.getId());
        }

        private void variables(Lecon l, List<Valeur> possibles) {
            List<Literal> choix = new ArrayList<>();
            List<Ressource> ressources = l.getRessources().stream().filter(this::active).toList();
            for (Valeur v : possibles) {
                if (!l.isEpinglee() && l.getEnseignants().stream().anyMatch(e -> absences.contains(e) && bloque(e, v))) {
                    continue;
                }
                BoolVar x = modele.newBoolVar("");
                choix.add(x);
                int jour = v.creneau().getJour();
                for (Ressource r : ressources) {
                    v.atomes().forEach(a -> occupation.computeIfAbsent(r, k -> new LinkedHashMap<>()).computeIfAbsent(a, k -> new ArrayList<>()).add(x));
                    duJour.computeIfAbsent(r, k -> new LinkedHashMap<>()).computeIfAbsent(jour, k -> new ArrayList<>()).add(x);
                    minutesDuJour.computeIfAbsent(r, k -> new HashMap<>()).computeIfAbsent(jour, k -> new ArrayList<>()).add((long) v.minutes());
                    if (v.campus() != null && !trajets.isEmpty()) {
                        int debut = jour * 1440 + v.creneau().getDebut();
                        Map<String, List<Literal>> b = bornes.computeIfAbsent(r, k -> new HashMap<>());
                        b.computeIfAbsent("d" + debut + "/" + v.campus(), k -> new ArrayList<>()).add(x);
                        b.computeIfAbsent("f" + (debut + v.minutes()) + "/" + v.campus(), k -> new ArrayList<>()).add(x);
                    }
                }
                Set<Salle> famille = sallesParCampus.get(l).get(v.campus());
                if (!famille.isEmpty()) {
                    v.atomes().forEach(a -> parFamille.computeIfAbsent(famille, k -> new LinkedHashMap<>()).computeIfAbsent(a, k -> new ArrayList<>()).add(x));
                }
            }
            modele.addExactlyOne(choix);
        }

        private void plafonds() {
            duJour.forEach((r, jours) -> jours.forEach((jour, x) -> {
                long plafond = r.getNature() == Ressource.Nature.GROUPE ? probleme.getParametres().getMaxMinutesJourGroupe()
                        : probleme.getParametres().getMaxMinutesJourEnseignant();
                long[] poids = minutesDuJour.get(r).get(jour).stream().mapToLong(Long::longValue).toArray();
                modele.addLessOrEqual(LinearExpr.weightedSum(x.toArray(new BoolVar[0]), poids), plafond);
            }));
        }

        private void salles() {
            Set<Integer> atomes = new TreeSet<>();
            parFamille.values().forEach(m -> atomes.addAll(m.keySet()));
            for (Raison r : actives) {
                if (r.nature() != Raison.Nature.SALLES) {
                    continue;
                }
                Set<Salle> union = familles.get((int) r.cle());
                List<Map<Integer, List<BoolVar>>> dedans = parFamille.entrySet().stream().filter(e -> union.containsAll(e.getKey())).map(Map.Entry::getValue).toList();
                for (Integer a : atomes) {
                    List<BoolVar> x = new ArrayList<>();
                    dedans.forEach(m -> x.addAll(m.getOrDefault(a, List.of())));
                    if (x.size() > union.size()) {
                        modele.addLessOrEqual(LinearExpr.sum(x.toArray(new BoolVar[0])), union.size());
                    }
                }
            }
        }

        private void trajets() {
            bornes.forEach((r, b) -> {
                for (Trop t : trajets) {
                    List<Literal> avant = b.get("f" + t.fin() + "/" + t.avant());
                    List<Literal> apres = b.get("d" + t.debut() + "/" + t.apres());
                    if (avant != null && apres != null) {
                        List<Literal> x = new ArrayList<>(avant);
                        x.addAll(apres);
                        modele.addAtMostOne(x);
                    }
                }
            });
        }
    }
}
