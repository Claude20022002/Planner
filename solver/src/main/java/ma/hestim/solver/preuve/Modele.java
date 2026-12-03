package ma.hestim.solver.preuve;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

import com.google.ortools.sat.BoolVar;
import com.google.ortools.sat.CpModel;
import com.google.ortools.sat.LinearExpr;
import com.google.ortools.sat.Literal;

import ma.hestim.solver.domain.Lecon;
import ma.hestim.solver.domain.Ressource;
import ma.hestim.solver.domain.Salle;

/** Construction d'un modèle CP-SAT pour un ensemble de raisons actives (voir {@link Relaxation}). */
final class Modele {

    final CpModel modele = new CpModel();
    private final Relaxation relaxation;
    private final Set<Raison> actives;
    private final Set<Long> enseignants = new HashSet<>();
    private final Set<Long> groupes = new HashSet<>();
    private final Set<Long> absences = new HashSet<>();
    private final Map<Ressource, Map<Integer, List<Literal>>> occupation = new LinkedHashMap<>();
    private final Map<Ressource, Map<Integer, List<BoolVar>>> duJour = new LinkedHashMap<>();
    private final Map<Ressource, Map<Integer, List<Long>>> minutesDuJour = new HashMap<>();
    private final Map<Set<Salle>, Map<Integer, List<BoolVar>>> parFamille = new LinkedHashMap<>();
    private final Map<Ressource, Map<String, List<Literal>>> bornes = new HashMap<>();

    Modele(Relaxation relaxation, Set<Raison> actives) {
        this.relaxation = relaxation;
        this.actives = actives;
        for (Raison r : actives) {
            switch (r.nature()) {
                case ENSEIGNANT -> enseignants.add(r.cle());
                case GROUPE -> groupes.add(r.cle());
                case INDISPONIBILITES -> absences.add(r.cle());
                default -> { }
            }
        }
        relaxation.valeurs.forEach(this::variables);
        occupation.values().forEach(m -> m.values().forEach(x -> modele.addAtMostOne(x)));
        plafonds();
        salles();
        trajets();
    }

    private boolean active(Ressource r) {
        return (r.getNature() == Ressource.Nature.GROUPE ? groupes : enseignants).contains(r.getId());
    }

    private void variables(Lecon l, List<Relaxation.Valeur> possibles) {
        List<Literal> choix = new ArrayList<>();
        List<Ressource> ressources = l.getRessources().stream().filter(this::active).toList();
        for (Relaxation.Valeur v : possibles) {
            if (!l.isEpinglee() && l.getEnseignants().stream().anyMatch(e -> absences.contains(e) && relaxation.bloque(e, v))) {
                continue;
            }
            BoolVar x = modele.newBoolVar("");
            choix.add(x);
            int jour = v.creneau().getJour();
            for (Ressource r : ressources) {
                v.atomes().forEach(a -> occupation.computeIfAbsent(r, k -> new LinkedHashMap<>()).computeIfAbsent(a, k -> new ArrayList<>()).add(x));
                duJour.computeIfAbsent(r, k -> new LinkedHashMap<>()).computeIfAbsent(jour, k -> new ArrayList<>()).add(x);
                minutesDuJour.computeIfAbsent(r, k -> new HashMap<>()).computeIfAbsent(jour, k -> new ArrayList<>()).add((long) v.minutes());
                if (v.campus() != null && !relaxation.trajets.isEmpty()) {
                    int debut = jour * 1440 + v.creneau().getDebut();
                    Map<String, List<Literal>> b = bornes.computeIfAbsent(r, k -> new HashMap<>());
                    b.computeIfAbsent("d" + debut + "/" + v.campus(), k -> new ArrayList<>()).add(x);
                    b.computeIfAbsent("f" + (debut + v.minutes()) + "/" + v.campus(), k -> new ArrayList<>()).add(x);
                }
            }
            Set<Salle> famille = relaxation.sallesParCampus.get(l).get(v.campus());
            if (!famille.isEmpty()) {
                v.atomes().forEach(a -> parFamille.computeIfAbsent(famille, k -> new LinkedHashMap<>()).computeIfAbsent(a, k -> new ArrayList<>()).add(x));
            }
        }
        modele.addExactlyOne(choix);
    }

    private void plafonds() {
        duJour.forEach((r, jours) -> jours.forEach((jour, x) -> {
            long plafond = r.getNature() == Ressource.Nature.GROUPE ? relaxation.probleme.getParametres().getMaxMinutesJourGroupe()
                    : relaxation.probleme.getParametres().getMaxMinutesJourEnseignant();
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
            Set<Salle> union = relaxation.familles.get((int) r.cle());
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
            for (Relaxation.Trop t : relaxation.trajets) {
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
